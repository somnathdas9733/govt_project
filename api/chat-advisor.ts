import type { IncomingMessage, ServerResponse } from 'http';
import { getOpenRouterKey, generateWithModelFallback, generateAnalyticalChatResponse, GrievanceItem } from './_ai';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status: (statusCode: number) => VercelResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string | string[]) => this;
}

async function parseBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body) {
    if (typeof req.body === 'object') return req.body as Record<string, unknown>;
    if (typeof req.body === 'string') {
      try {
        return JSON.parse(req.body);
      } catch {
        return {};
      }
    }
  }

  if (req.readableEnded || req.readable === false) {
    return {};
  }

  return new Promise((resolve) => {
    let data = '';
    const timer = setTimeout(() => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        resolve({});
      }
    }, 1500);

    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => {
      clearTimeout(timer);
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => {
      clearTimeout(timer);
      resolve({});
    });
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
      grievancesContext?: GrievanceItem[];
    };

    if (!query || typeof query !== 'string' || !query.trim()) {
      return res.status(400).json({ error: 'Query is required.' });
    }

    const storedGrievances: GrievanceItem[] = Array.isArray(grievancesContext) ? grievancesContext : [];
    const apiKey = getOpenRouterKey();

    if (apiKey) {
      try {
        const prompt = `You are the AI Resource Planning Advisor for the Digital Public Infrastructure Prioritization Platform.
District grievance aggregates calculated from records:
${JSON.stringify(districtsContext || {}, null, 2)}

Live citizen grievances stored in database:
${JSON.stringify(storedGrievances, null, 2)}

User/Policy Official Question: "${query}"

Provide a concise, helpful, data-driven answer in 2 to 3 well-structured paragraphs with clear bullet points. Use the supplied grievance records and demand data. Highlight key district priorities, category shortages, and urgency levels.`;

        const { response, model } = await generateWithModelFallback(apiKey, prompt);

        if (response.text && response.text.trim()) {
          return res.status(200).json({
            success: true,
            answer: response.text,
            engine: model,
          });
        }
      } catch (err: unknown) {
        console.error('OpenRouter advisor chat error, switching to analytical engine:', (err as Error)?.message);
      }
    }

    // Heuristic analytical synthesis
    const analyticalAnswer = generateAnalyticalChatResponse(query, storedGrievances);

    return res.status(200).json({
      success: true,
      answer: analyticalAnswer,
      engine: 'analytical-intelligence-engine',
    });
  } catch (error: unknown) {
    console.error('Serverless chat handler error:', error);
    return res.status(500).json({
      error: 'Internal server error while processing chat query.',
    });
  }
}
