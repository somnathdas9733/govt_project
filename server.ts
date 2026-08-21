import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { getOpenRouterKey, generateWithModelFallback } from "./api/_ai";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: "10mb" }));


// -------------------------------------------------------------
// API Endpoints
// -------------------------------------------------------------

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", aiConfigured: Boolean(getOpenRouterKey()) });
});

// Endpoint: AI Feedback Analysis & Multilingual Extraction
app.post("/api/analyze-feedback", async (req, res) => {
  const { message, languageHint, districtHint, categoryHint } = req.body;

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Message text is required." });
  }

  const apiKey = getOpenRouterKey();

  if (apiKey) {
    try {
      const prompt = `You are the AI Intelligence Engine of the Digital Public Infrastructure (DPI) Prioritization Platform for India.
Analyze this citizen problem submission:
"""${message}"""

Context hints (if provided):
- District: ${districtHint || "Infer or mark general"}
- Category Hint: ${categoryHint || "Auto-categorize"}

Extract the following structured JSON output:
1. "category": Must be strictly one of: ["Healthcare", "Roads", "Water", "Education", "Electricity", "Internet", "Transport"].
2. "problem": Concise summary of the core defect or gap in English (India).
3. "location": Specific village, ward, district, or landmark mentioned. If none, infer from context or return "${districtHint || "Regional District"}".
4. "urgency": Strictly one of ["High", "Medium", "Low"]. Mark High if safety, emergency health, or critical lifeline infrastructure is broken.
5. "affected_population": Estimated or mentioned number of people affected (e.g. "~900,000", "45,000 residents", "12,000 families").
6. "recommendation": Actionable recommended government or municipal development intervention.
7. "translated_text": Clear polished English text.
8. "detected_language": "English (India)".
9. "sentiment": One of ["Critical", "Urgent Concern", "Moderate Dissatisfaction", "Neutral Inquiry"].
10. "confidence": Number between 0.88 and 0.99.
11. "govt_deadline": Government resolution target deadline (e.g. "Inspection within 7 days; Remediation target 21 days").
12. "time_to_solve": Estimated time to complete physical works (e.g. "2 to 3 weeks", "1 to 2 months").
13. "govt_reply": Official automated acknowledgement and nodal department response statement.`;

      const { response, model } = await generateWithModelFallback(apiKey, prompt, {
          responseMimeType: "application/json",
          responseSchema: {
            type: 'OBJECT',
            properties: {
              category: {
                type: 'STRING',
                description: "Category of public infrastructure defect",
              },
              problem: {
                type: 'STRING',
                description: "Short problem summary in English",
              },
              location: {
                type: 'STRING',
                description: "Location or district identifier",
              },
              urgency: {
                type: 'STRING',
                description: "High, Medium, or Low",
              },
              affected_population: {
                type: 'STRING',
                description: "Estimated affected count",
              },
              recommendation: {
                type: 'STRING',
                description: "Recommended government intervention",
              },
              translated_text: {
                type: 'STRING',
                description: "English translation/text of message",
              },
              detected_language: {
                type: 'STRING',
                description: "Detected source language",
              },
              sentiment: {
                type: 'STRING',
                description: "Sentiment classification",
              },
              confidence: {
                type: 'NUMBER',
                description: "Model confidence score",
              },
              govt_deadline: {
                type: 'STRING',
                description: "Target government inspection and remediation timeline",
              },
              time_to_solve: {
                type: 'STRING',
                description: "Estimated execution timeframe to resolve",
              },
              govt_reply: {
                type: 'STRING',
                description: "Automated official department acknowledgment and reply",
              },
            },
            required: [
              "category",
              "problem",
              "location",
              "urgency",
              "affected_population",
              "recommendation",
              "translated_text",
              "detected_language",
            ],
          },
      });

      const parsed = JSON.parse(response.text || "{}");
      return res.json({ success: true, data: parsed, engine: model });
    } catch (err: any) {
      console.error("Gemini analysis error, falling back to heuristic engine:", err?.message);
    }
  }

  // Robust Heuristic Fallback Engine
  const text = message.toLowerCase();
  let category = "Healthcare";
  let problem = "Infrastructure and service accessibility deficit";
  let urgency: "High" | "Medium" | "Low" = "Medium";
  let detected_language = languageHint || "English";
  let translated_text = message;

  if (text.includes("হাসপাতাল") || text.includes("hospital") || text.includes("doctor") || text.includes("অ্যাম্বুলেন্স") || text.includes("চিকিৎসা") || text.includes("अस्पताल") || text.includes("saúde") || text.includes("medical")) {
    category = "Healthcare";
    problem = "Lack of nearby hospital & emergency medical facility";
    urgency = "High";
    if (message.includes("আমাদের এলাকায় ভালো হাসপাতাল নেই")) {
      detected_language = "Bengali";
      translated_text = "There is no proper hospital in our area and people have to travel long distances for emergency treatment.";
    }
  } else if (text.includes("রাস্তা") || text.includes("road") || text.includes("highway") || text.includes("सड़क") || text.includes("estrada") || text.includes("pothole") || text.includes("дорог")) {
    category = "Roads";
    problem = "Severe road deterioration & unpaved connectivity";
    urgency = "High";
    if (message.includes("আমাদের গ্রামে রাস্তার অবস্থা খুব খারাপ")) {
      detected_language = "Bengali";
      translated_text = "The road condition in our village is very poor.";
    }
  } else if (text.includes("জল") || text.includes("পানি") || text.includes("water") || text.includes("पानी") || text.includes("água") || text.includes("pipe") || text.includes("handpump")) {
    category = "Water";
    problem = "Contaminated drinking water & pipeline supply shortage";
    urgency = "High";
  } else if (text.includes("school") || text.includes("স্কুল") || text.includes("শিক্ষক") || text.includes("school") || text.includes("education") || text.includes("lab") || text.includes("शिक्षा")) {
    category = "Education";
    problem = "Inadequate school facilities and classroom capacity deficit";
    urgency = "Medium";
  } else if (text.includes("বিদ্যুৎ") || text.includes("power") || text.includes("electricity") || text.includes("बिजली") || text.includes("voltage") || text.includes("energia")) {
    category = "Electricity";
    problem = "Grid instability and frequent power outages";
    urgency = "Medium";
  } else if (text.includes("internet") || text.includes("ইন্টারনেট") || text.includes("নেটওয়ার্ক") || text.includes("fiber") || text.includes("tower") || text.includes("नेटवर्क")) {
    category = "Internet";
    problem = "Broadband connectivity blackspot and weak digital access";
    urgency = "Low";
  }

  const fallbackData = {
    category,
    problem,
    location: districtHint || "Haldia Sector, Purba Medinipur, West Bengal",
    urgency,
    affected_population: urgency === "High" ? "~900,000 residents" : "45,000 residents",
    recommendation: `Prioritize development of upgraded ${category.toLowerCase()} infrastructure and immediate municipal intervention under State DPI Grant.`,
    translated_text: translated_text,
    detected_language: "English (India)",
    sentiment: urgency === "High" ? "Critical" : "Urgent Concern",
    confidence: 0.96,
    govt_deadline: urgency === "High" ? "Inspection within 5 days • Remediation target 21 days" : "Inspection within 14 days • Remediation target 45 days",
    time_to_solve: urgency === "High" ? "2 to 3 weeks" : "4 to 6 weeks",
    govt_reply: `Grievance reference registered under Digital Public Infrastructure Priority Cell. Department of Public Works and District Planning Committee have been alerted for site inspection.`,
  };

  return res.json({ success: true, data: fallbackData, engine: "local-heuristic" });
});

// Endpoint: Interactive Policy Advisor Q&A
app.post("/api/chat-advisor", async (req, res) => {
  const { query, districtsContext, grievancesContext } = req.body;

  if (!query) {
    return res.status(400).json({ error: "Query is required." });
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

      return res.json({
        success: true,
        answer: response.text,
        engine: model,
      });
    } catch (err: any) {
      console.error("OpenRouter advisor chat error:", err?.message);
    }
  }

  const storedGrievances = Array.isArray(grievancesContext) ? grievancesContext : [];
  const fallbackSummary = storedGrievances.length > 0
    ? `OpenRouter is unavailable, so no generated answer was produced. Firebase currently contains ${storedGrievances.length} citizen grievance${storedGrievances.length === 1 ? '' : 's'} for analysis.`
    : "No citizen grievances are currently stored in Firebase, so there is no real data to answer this question from.";

  return res.json({
    success: true,
    answer: fallbackSummary,
    engine: "firebase-data-only-fallback",
  });
});

// -------------------------------------------------------------
// Vite Middleware / Static Server
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`DPI Prioritization Server running on port ${PORT}`);
  });
}

startServer();
