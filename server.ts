import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { buildDoctorList } from "./facilities.ts";
import { GoogleGenAI, Type } from "@google/genai";
import type { GenerateContentConfig, GenerateContentResponse } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

// Models are configurable from .env. Fallback is used automatically when the
// primary model hits quota (429) or is overloaded (503).
const MODEL_PRIMARY = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const MODEL_FALLBACK = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite";

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }
  return new GoogleGenAI({
    apiKey,
  });
}

interface CitationSource {
  url: string;
  title?: string;
}

function extractUrlCitations(response: GenerateContentResponse): CitationSource[] {
  const seen = new Set<string>();
  const sources: CitationSource[] = [];
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  for (const chunk of chunks) {
    const url = chunk.web?.uri;
    if (url && !seen.has(url)) {
      seen.add(url);
      sources.push({ url, title: chunk.web?.title });
    }
  }
  return sources;
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function isRetryable(error: unknown): boolean {
  const e = error as { status?: number; message?: string };
  const msg = e?.message ?? "";
  return (
    e?.status === 503 ||
    e?.status === 500 ||
    /RESOURCE_EXHAUSTED|UNAVAILABLE|overloaded|quota/i.test(msg)
  );
}

// Calls Gemini with primary model; on quota/overload retries once, then falls back.
async function generate(
  ai: GoogleGenAI,
  contents: Parameters<GoogleGenAI["models"]["generateContent"]>[0]["contents"],
  config: GenerateContentConfig
): Promise<GenerateContentResponse> {
  const models = MODEL_FALLBACK && MODEL_FALLBACK !== MODEL_PRIMARY
    ? [MODEL_PRIMARY, MODEL_PRIMARY, MODEL_FALLBACK]
    : [MODEL_PRIMARY, MODEL_PRIMARY];
  let lastError: unknown;
  for (let i = 0; i < models.length; i++) {
    try {
      return await ai.models.generateContent({ model: models[i], contents, config });
    } catch (err) {
      lastError = err;
      if (!isRetryable(err)) throw err;
      console.warn(`[gemini] ${models[i]} failed (attempt ${i + 1}), retrying...`);
      await sleep(1200 * (i + 1));
    }
  }
  throw lastError;
}

function parseJsonFromModelText<T>(rawText: string): T {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as T;
  } catch {
    const firstBrace = candidate.indexOf("{");
    const lastBrace = candidate.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as T;
    }
    throw new Error("Model output did not contain valid JSON.");
  }
}

function normalizeGeminiError(error: unknown): {
  status: number;
  message: string;
  details: Record<string, unknown>;
} {
  const errObj = error as {
    status?: number;
    message?: string;
    error?: unknown;
    body?: unknown;
    response?: { status?: number; data?: unknown };
  };
  const rawMessage = errObj?.message || "Unexpected server error.";
  const details: Record<string, unknown> = {
    name: error instanceof Error ? error.name : undefined,
    status: errObj?.status ?? errObj?.response?.status,
    message: rawMessage,
    error: errObj?.error,
    body: errObj?.body,
    responseData: errObj?.response?.data,
  };

  let status =
    typeof details.status === "number" && details.status >= 400
      ? (details.status as number)
      : 500;
  let message = rawMessage;

  if (rawMessage.includes("API_KEY_INVALID") || rawMessage.includes("PERMISSION_DENIED")) {
    status = 403;
    message =
      "Gemini API key is missing or invalid. Please verify GEMINI_API_KEY in your .env file.";
  } else if (rawMessage.includes("RESOURCE_EXHAUSTED") || status === 429) {
    status = 429;
    message = "AI service quota temporarily reached. Please wait a moment and try again.";
  }

  return { status, message, details };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "20mb" }));

  app.get("/api/health", (_req, res) =>
    res.json({ ok: true, model: MODEL_PRIMARY, fallback: MODEL_FALLBACK, keyConfigured: !!process.env.GEMINI_API_KEY })
  );

  // Reverse geocode browser coordinates into Pakistani city/area name
  app.post("/api/reverse-geocode", async (req, res) => {
    try {
      const { latitude, longitude } = req.body as {
        latitude?: number;
        longitude?: number;
      };

      if (
        typeof latitude !== "number" ||
        typeof longitude !== "number" ||
        Number.isNaN(latitude) ||
        Number.isNaN(longitude)
      ) {
        return res.status(400).json({ error: "Valid latitude and longitude are required." });
      }

      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        latitude
      )}&lon=${encodeURIComponent(longitude)}&accept-language=en`;

      const response = await fetch(url, {
        headers: {
          "User-Agent": "OralScanAI-Pakistan/1.0",
        },
      });

      if (!response.ok) {
        return res.status(502).json({ error: "Location lookup service unavailable." });
      }

      const data = (await response.json()) as {
        address?: {
          suburb?: string;
          neighbourhood?: string;
          town?: string;
          city?: string;
          county?: string;
          state_district?: string;
          state?: string;
          country?: string;
        };
        display_name?: string;
      };

      const addr = data.address ?? {};
      const area = addr.suburb || addr.neighbourhood || addr.town || "";
      const city = addr.city || addr.state_district || addr.county || addr.state || "";
      const formatted = [area, city].filter(Boolean).join(", ") || data.display_name || "";

      return res.json({
        city: formatted,
        area,
        mainCity: city,
        country: addr.country || "",
      });
    } catch (error) {
      const { status, message } = normalizeGeminiError(error);
      return res.status(status).json({ error: message });
    }
  });

  // Step 3: Multimodal Vision + Symptom Screening (JSON output, NO Google Search tool)
  app.post("/api/screen", async (req, res) => {
    try {
      const { imageBase64, mimeType, city, language, answers } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        city?: string;
        language?: "ur" | "en";
        answers?: {
          duration?: string;
          painOrDifficulty?: string;
          tobaccoUse?: string;
        };
      };

      if (!imageBase64 || typeof imageBase64 !== "string") {
        return res.status(400).json({ error: "Oral photo is required." });
      }

      const safeMime =
        typeof mimeType === "string" && mimeType.startsWith("image/") ? mimeType : "image/jpeg";
      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, "");
      const lang = language === "en" ? "en" : "ur";

      const ai = getAiClient();

      const systemInstruction = `You are OralScan AI, a compassionate, medically responsible early oral health and oral cancer (OPMD / OSCC) screening assistant designed for patients in Pakistan.
CRITICAL SAFETY RULES:
1. You provide preliminary educational screening and risk triage ONLY—never a definitive medical diagnosis.
2. Carefully inspect the uploaded oral/mouth photograph alongside the user's reported duration, pain/bleeding/trismus symptoms, and tobacco/paan/chalia/gutka/naswar/cigarette exposure.
3. Apply clinical oral potentially malignant disorder (OPMD) screening criteria (e.g., WHO/NIDCR red flags: non-healing ulcer > 2 weeks, leukoplakia white patches, erythroplakia red patches, oral submucous fibrosis / trismus associated with betel quid/gutka/chalia).
4. Classify riskLevel strictly as:
   - 1 = Low Risk (Normal mucosa or mild short-lived irritation < 1 week, no high-risk signs or habits)
   - 2 = Moderate Risk (Minor change, mild persistent lesion 1-2 weeks, or tobacco/paan/chalia habit needing routine dental checkup)
   - 3 = High Risk (Concerning features: ulcer/patch > 2 weeks, speckled/red/white lesions, bleeding, difficulty swallowing or opening mouth, or concerning lesion combined with gutka/paan/naswar/tobacco use)
5. If the photo does NOT clearly show the mouth/oral cavity, or is too blurry/dark to inspect properly, mention this kindly in "imageQualityWarning", still assess risk conservatively from the reported symptoms (especially >2 weeks or trismus/bleeding -> High/Moderate risk), and advise taking a clearer well-lit photo or seeing a dentist.
6. Never tell the user "you have cancer". Refer to findings as "warning signs" or "changes".
7. Output Language: ${
        lang === "ur"
          ? "Write ALL user-facing text fields ('explanation', 'suggestion', 'nextStepTimeline', 'observations', 'nextSteps', 'imageQualityWarning') in clear, empathetic, easy-to-understand Urdu script (اردو). You may keep standard medical terms in parentheses if helpful. Also populate 'speechTextHi' with the full spoken version (risk level, explanation, suggestion, and next step) rewritten in simple, natural spoken Hindi (Devanagari script, हिंदी) with the exact same meaning and NO brackets, NO parentheses, and NO English words."
          : "Write ALL user-facing text fields ('explanation', 'suggestion', 'nextStepTimeline', 'observations', 'nextSteps', 'imageQualityWarning') in clear, compassionate, plain English. Leave 'speechTextHi' as an empty string \"\"."
      }
8. Return ONLY valid JSON matching the requested schema.`;

      const userPrompt = `Analyze this oral photo and the patient's screening answers:
- Patient City/Area in Pakistan: ${city || "Pakistan"}
- Duration of sore/patch ("یہ زخم یا نشان کتنے عرصے سے ہے؟"): ${answers?.duration || "Not specified"}
- Pain, bleeding, or difficulty swallowing/opening mouth ("درد، خون آنا، یا نگلنے/منہ کھولنے میں مشکل"): ${answers?.painOrDifficulty || "Not specified"}
- Tobacco, paan, chalia, gutka, naswar, or cigarette use ("تمباکو، پان، چھالیہ، گٹکا، نسوار یا سگریٹ"): ${answers?.tobaccoUse || "Not specified"}
- Requested Output Language: ${lang === "ur" ? "Urdu (اردو)" : "English"}

Respond strictly in valid JSON.`;

      const response = await generate(
        ai,
        [
          {
            role: "user",
            parts: [
              { inlineData: { mimeType: safeMime, data: cleanBase64 } },
              { text: userPrompt },
            ],
          },
        ],
        {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskLevel: { type: Type.INTEGER, enum: ["1", "2", "3"] },
              explanation: { type: Type.STRING },
              suggestion: { type: Type.STRING },
              nextStepTimeline: { type: Type.STRING },
              observations: { type: Type.ARRAY, items: { type: Type.STRING } },
              nextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
              specialistRecommended: { type: Type.STRING },
              imageQualityWarning: { type: Type.STRING },
              speechTextHi: { type: Type.STRING },
            },
            required: [
              "riskLevel",
              "explanation",
              "suggestion",
              "nextStepTimeline",
              "observations",
              "nextSteps",
              "specialistRecommended",
              "imageQualityWarning",
              "speechTextHi",
            ],
          },
        }
      );

      const rawText = response.text ?? "";
      const parsed = parseJsonFromModelText<{
        riskLevel: 1 | 2 | 3;
        explanation: string;
        suggestion?: string;
        nextStepTimeline?: string;
        observations: string[];
        nextSteps: string[];
        specialistRecommended: string;
        imageQualityWarning?: string;
        speechTextHi?: string;
      }>(rawText);

      const safeRisk: 1 | 2 | 3 =
        parsed.riskLevel === 3 ? 3 : parsed.riskLevel === 2 ? 2 : 1;

      return res.json({
        riskLevel: safeRisk,
        explanation: parsed.explanation || "",
        suggestion:
          parsed.suggestion ||
          (Array.isArray(parsed.nextSteps) && parsed.nextSteps[0]) ||
          "",
        nextStepTimeline:
          parsed.nextStepTimeline ||
          (safeRisk === 3
            ? lang === "ur"
              ? "آئندہ ۷ دن کے اندر مستند اورل سرجن یا ای این ٹی اسپیشلسٹ سے معائنہ کروائیں۔"
              : "Visit an Oral Surgeon or ENT Specialist within 7 days."
            : safeRisk === 2
            ? lang === "ur"
              ? "آئندہ ۲ سے ۴ ہفتوں کے اندر قریبی ڈینٹسٹ سے معائنہ کروانا بہتر ہے۔"
              : "Schedule a dental checkup within 2–4 weeks."
            : lang === "ur"
            ? "معمول کی صفائی جاری رکھیں اور ۶ سے ۱۲ ماہ میں دانتوں کا معائنہ کروائیں۔"
            : "Consider a routine dental checkup in 6–12 months."),
        observations: Array.isArray(parsed.observations) ? parsed.observations : [],
        nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps : [],
        specialistRecommended: parsed.specialistRecommended || "Dentist / Oral Specialist",
        imageQualityWarning: parsed.imageQualityWarning || "",
        speechTextHi: typeof parsed.speechTextHi === "string" ? parsed.speechTextHi.trim() : "",
        sources: [],
      });
    } catch (error) {
      const { status, message, details } = normalizeGeminiError(error);
      console.error("[/api/screen] Full Gemini API error:", JSON.stringify(details, null, 2), error);
      return res.status(status).json({ error: message, apiError: details });
    }
  });

  // Step 4: Nearby doctors/hospitals from a curated list (no AI quota needed)
  app.post("/api/doctors", (req, res) => {
    const { city, riskLevel, language } = req.body as {
      city?: string;
      riskLevel?: 1 | 2 | 3;
      language?: "ur" | "en";
    };
    const lang = language === "en" ? "en" : "ur";
    const risk: 1 | 2 | 3 = riskLevel === 3 ? 3 : riskLevel === 2 ? 2 : 1;
    const { doctors } = buildDoctorList(city || "", risk, lang);
    return res.json({ doctorsText: "", doctors, sources: [] });
  });

  // Step 5: Interactive Follow-Up Chat
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, newMessage, screeningContext, language } = req.body as {
        messages?: Array<{ role: "user" | "assistant"; text: string }>;
        newMessage?: string;
        screeningContext?: {
          city?: string;
          riskLevel?: 1 | 2 | 3;
          explanation?: string;
          answers?: {
            duration?: string;
            painOrDifficulty?: string;
            tobaccoUse?: string;
          };
        };
        language?: "ur" | "en";
      };

      if (!newMessage || !newMessage.trim()) {
        return res.status(400).json({ error: "Message is required." });
      }

      const lang = language === "en" ? "en" : "ur";
      const ai = getAiClient();

      const systemInstruction = `You are OralScan AI's follow-up assistant for patients in Pakistan.
Patient screening context:
- City/Area: ${screeningContext?.city || "Not specified"}
- Screening Risk Level: ${
        screeningContext?.riskLevel
          ? `Level ${screeningContext.riskLevel}`
          : "Not yet screened"
      }
- Reported duration: ${screeningContext?.answers?.duration || "N/A"}
- Pain/bleeding/difficulty: ${screeningContext?.answers?.painOrDifficulty || "N/A"}
- Tobacco/paan/gutka/naswar use: ${screeningContext?.answers?.tobaccoUse || "N/A"}
- Prior screening summary: ${screeningContext?.explanation || "None"}

Guidelines:
- Answer in ${
        lang === "ur"
          ? "clear, respectful, compassionate Urdu script (اردو)"
          : "clear, respectful, compassionate English"
      }.
- Keep answers concise (2–4 short paragraphs or bullet points) so they are comfortable to read and listen to via voice playback.
- Remember: never give a final medical diagnosis; always remind patients to consult a qualified dentist, oral surgeon, or doctor for physical examination/biopsy when appropriate.
- You have Google Search grounding available if the user asks about clinics, hospitals, or oral health facts in Pakistan.${
        lang === "ur"
          ? `\n- IMPORTANT FOR VOICE PLAYBACK: After your complete Urdu reply, add a new line containing exactly "---SPEECH_HI---" followed by the full reply rewritten in simple, natural spoken Hindi (Devanagari script, हिंदी) with the exact same meaning, NO brackets, NO parentheses, and NO English words in parentheses.`
          : ""
      }`;

      const conversationHistory = (messages ?? []).slice(-10).map((msg) => ({
        role: msg.role === "user" ? ("user" as const) : ("model" as const),
        parts: [{ text: msg.text }],
      }));

      const chatContents = [
        ...conversationHistory,
        { role: "user" as const, parts: [{ text: newMessage.trim() }] },
      ];
      let response: GenerateContentResponse;
      try {
        response = await generate(ai, chatContents, {
          systemInstruction,
          tools: [{ googleSearch: {} }],
        });
      } catch (searchErr) {
        // Google Search grounding often has no free-tier quota: answer without it.
        console.warn("[/api/chat] Search grounding failed, answering without search.");
        response = await generate(ai, chatContents, { systemInstruction });
      }

      const rawOutput = response.text?.trim() || "";
      let reply = rawOutput;
      let speechTextHi = "";
      const markerMatch = rawOutput.match(/\n?\s*---+\s*SPEECH_HI\s*---+\s*/i);
      if (markerMatch && markerMatch.index !== undefined) {
        reply = rawOutput.slice(0, markerMatch.index).trim();
        speechTextHi = rawOutput.slice(markerMatch.index + markerMatch[0].length).trim();
      }
      const sources = extractUrlCitations(response);

      return res.json({ reply, speechTextHi, sources });
    } catch (error) {
      const { status, message } = normalizeGeminiError(error);
      return res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`OralScan AI server running on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
