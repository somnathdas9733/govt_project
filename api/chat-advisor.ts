import type { IncomingMessage, ServerResponse } from 'http';
import { getOpenRouterKey, generateWithModelFallback } from './_ai';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status: (statusCode: number) => VercelResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string | string[]) => this;
}

async function parseBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }

  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).json({ status: 'ok' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const body = await parseBody(req);
    const { query, districtsContext, grievancesContext } = body as {
      query?: string;
      districtsContext?: unknown;
      grievancesContext?: unknown[];
    };

    if (!query || typeof query !== 'string' || !query.trim()) {
      return res.status(400).json({ error: 'Query is required.' });
    }

    const apiKey = getOpenRouterKey();

    if (apiKey) {
      try {
        const prompt = `You are the AI Resource Planning Advisor for the Digital Public Infrastructure Prioritization Platform.
District grievance aggregates calculated only from Firebase records:
${JSON.stringify(districtsContext || {}, null, 2)}

Live citizen grievances stored in Firestore:
${JSON.stringify(grievancesContext || [], null, 2)}

User/Policy Official Question: "${query}"

Provide a concise answer in 2 to 3 well-structured paragraphs with bullet points where useful. Use only the supplied Firebase grievance records and aggregates. Do not mention any district, index, population, budget, deadline, recommendation, or government action that is absent from the supplied data. Do not infer infrastructure indexes or population from general knowledge. Do not invent budgets or policy allocations. If the supplied Firebase data does not contain the answer, say that clearly.`;

        const { response, model } = await generateWithModelFallback(apiKey, prompt);

        return res.status(200).json({
          success: true,
          answer: response.text,
          engine: model,
        });
      } catch (err: unknown) {
        console.error('OpenRouter advisor chat error:', (err as Error)?.message);
      }
    }

    const storedGrievances = Array.isArray(grievancesContext) ? grievancesContext : [];
    const fallbackSummary = storedGrievances.length > 0
      ? `OpenRouter AI service is currently resolving requests. Firebase currently contains ${storedGrievances.length} citizen grievance${storedGrievances.length === 1 ? '' : 's'} logged in the system.`
      : 'No citizen grievances are currently stored in Firebase, so there is no real data to answer this question from.';

    return res.status(200).json({
      success: true,
      answer: fallbackSummary,
      engine: 'firebase-data-only-fallback',
    });
  } catch (error: unknown) {
    console.error('Serverless chat handler error:', error);
    return res.status(500).json({
      error: 'Internal server error while processing chat query.',
    });
  }
}
