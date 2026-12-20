// app.ts
import "dotenv/config";
import express from "express";

// facilities.ts
var CITY_DATA = [
  {
    city: "Karachi",
    aliases: ["karachi", "clifton", "gulshan-e-iqbal", "gulistan-e-jauhar", "korangi", "north nazimabad", "saddar", "defence, karachi"],
    facilities: [
      { name: "Dr. Ishrat-ul-Ebad Khan Institute of Oral Health Sciences (Dow)", kind: "oral" },
      { name: "Altamash Institute of Dental Medicine", kind: "oral" },
      { name: "Dow University Hospital (Ojha Campus)", kind: "tertiary" },
      { name: "Jinnah Postgraduate Medical Centre (JPMC)", kind: "tertiary" },
      { name: "Aga Khan University Hospital", kind: "tertiary" },
      { name: "Liaquat National Hospital", kind: "tertiary" },
      { name: "Civil Hospital Karachi", kind: "tertiary" },
      { name: "Indus Hospital", kind: "tertiary" },
      { name: "KIRAN Hospital (Karachi Institute of Radiotherapy and Nuclear Medicine)", kind: "cancer" }
    ]
  },
  {
    city: "Hyderabad",
    aliases: ["hyderabad", "qasimabad", "latifabad", "jamshoro"],
    facilities: [
      { name: "LUMHS Dental Hospital, Jamshoro", kind: "oral" },
      { name: "Liaquat University Hospital Hyderabad", kind: "tertiary" },
      { name: "Liaquat University of Medical & Health Sciences (LUMHS), Jamshoro", kind: "tertiary" },
      { name: "Isra University Hospital, Hyderabad", kind: "tertiary" },
      { name: "NIMRA Cancer Hospital, Jamshoro", kind: "cancer" }
    ]
  },
  {
    city: "Lahore",
    aliases: ["lahore", "gulberg", "johar town", "model town", "dha lahore"],
    facilities: [
      { name: "Punjab Dental Hospital (de'Montmorency College of Dentistry)", kind: "oral" },
      { name: "Mayo Hospital Lahore", kind: "tertiary" },
      { name: "Jinnah Hospital Lahore", kind: "tertiary" },
      { name: "Lahore General Hospital", kind: "tertiary" },
      { name: "Services Hospital Lahore", kind: "tertiary" },
      { name: "Sheikh Zayed Hospital Lahore", kind: "tertiary" },
      { name: "Shaukat Khanum Memorial Cancer Hospital", kind: "cancer" },
      { name: "INMOL Cancer Hospital (Institute of Nuclear Medicine & Oncology)", kind: "cancer" }
    ]
  },
  {
    city: "Islamabad / Rawalpindi",
    aliases: ["islamabad", "rawalpindi", "pindi", "f-10", "g-9", "bahria town"],
    facilities: [
      { name: "Islamic International Dental Hospital, Islamabad", kind: "oral" },
      { name: "Armed Forces Institute of Dentistry (AFID), Rawalpindi", kind: "oral" },
      { name: "Pakistan Institute of Medical Sciences (PIMS), Islamabad", kind: "tertiary" },
      { name: "Shifa International Hospital, Islamabad", kind: "tertiary" },
      { name: "Holy Family Hospital, Rawalpindi", kind: "tertiary" },
      { name: "Benazir Bhutto Hospital, Rawalpindi", kind: "tertiary" },
      { name: "NORI Hospital (Nuclear Medicine, Oncology & Radiotherapy Institute), Islamabad", kind: "cancer" }
    ]
  },
  {
    city: "Peshawar",
    aliases: ["peshawar", "hayatabad", "kpk", "khyber pakhtunkhwa"],
    facilities: [
      { name: "Khyber College of Dentistry / Khyber Teaching Hospital", kind: "oral" },
      { name: "Lady Reading Hospital, Peshawar", kind: "tertiary" },
      { name: "Hayatabad Medical Complex, Peshawar", kind: "tertiary" },
      { name: "Rehman Medical Institute, Peshawar", kind: "tertiary" },
      { name: "IRNUM Cancer Hospital (Institute of Radiotherapy & Nuclear Medicine), Peshawar", kind: "cancer" }
    ]
  },
  {
    city: "Quetta",
    aliases: ["quetta", "balochistan"],
    facilities: [
      { name: "Bolan Medical Complex Hospital (BMCH), Quetta", kind: "tertiary" },
      { name: "Sandeman Provincial Hospital, Quetta", kind: "tertiary" },
      { name: "CMH Quetta", kind: "tertiary" },
      { name: "BINO Cancer Hospital (Balochistan Institute of Nuclear Medicine & Oncology), Quetta", kind: "cancer" }
    ]
  },
  {
    city: "Multan",
    aliases: ["multan"],
    facilities: [
      { name: "Nishtar Institute of Dentistry, Multan", kind: "oral" },
      { name: "Nishtar Hospital, Multan", kind: "tertiary" },
      { name: "MINAR Cancer Hospital (Multan Institute of Nuclear Medicine & Radiotherapy)", kind: "cancer" }
    ]
  },
  {
    city: "Faisalabad",
    aliases: ["faisalabad", "lyallpur"],
    facilities: [
      { name: "Allied Hospital, Faisalabad", kind: "tertiary" },
      { name: "District Headquarter (DHQ) Hospital, Faisalabad", kind: "tertiary" },
      { name: "Madinah Teaching Hospital, Faisalabad", kind: "tertiary" }
    ]
  },
  {
    city: "Bahawalpur",
    aliases: ["bahawalpur"],
    facilities: [
      { name: "Bahawal Victoria Hospital, Bahawalpur", kind: "tertiary" }
    ]
  },
  {
    city: "Abbottabad",
    aliases: ["abbottabad"],
    facilities: [
      { name: "Ayub Teaching Hospital, Abbottabad", kind: "tertiary" },
      { name: "INOR Cancer Hospital (Institute of Nuclear Medicine & Oncology), Abbottabad", kind: "cancer" }
    ]
  },
  {
    city: "Sukkur",
    aliases: ["sukkur"],
    facilities: [
      { name: "Ghulam Muhammad Mahar Medical College Teaching Hospital, Sukkur", kind: "tertiary" }
    ]
  },
  {
    city: "Larkana",
    aliases: ["larkana"],
    facilities: [
      { name: "Chandka Medical College Hospital, Larkana", kind: "tertiary" }
    ]
  },
  {
    city: "Nawabshah",
    aliases: ["nawabshah", "shaheed benazirabad"],
    facilities: [
      { name: "Peoples University of Medical & Health Sciences Hospital, Nawabshah", kind: "tertiary" }
    ]
  }
];
function findCity(input) {
  const q = input.toLowerCase();
  for (const entry of CITY_DATA) {
    if (entry.aliases.some((a) => q.includes(a))) return entry;
  }
  return null;
}
var COPY = {
  en: {
    type: { oral: "Dental / Oral & Maxillofacial", tertiary: "Teaching hospital (ENT, Oral Surgery OPD)", cancer: "Cancer & oncology centre" },
    reason: {
      oral: "Dental institute for oral lesions, persistent sores and routine oral examination.",
      tertiary: "Large hospital with ENT and oral/maxillofacial surgery departments for detailed examination.",
      cancer: "Specialised cancer centre for biopsy, diagnosis and treatment if needed."
    },
    addr: (city) => `${city}, Pakistan \u2014 please verify OPD days and timings before visiting`
  },
  ur: {
    type: { oral: "\u0688\u06CC\u0646\u0679\u0644 / \u0627\u0648\u0631\u0644 \u0627\u06CC\u0646\u0688 \u0645\u06CC\u06AF\u0632\u06CC\u0644\u0648 \u0641\u06CC\u0634\u0644", tertiary: "\u0679\u06CC\u0686\u0646\u06AF \u06C1\u0633\u067E\u062A\u0627\u0644 (\u0627\u06CC \u0627\u06CC\u0646 \u0679\u06CC\u060C \u0627\u0648\u0631\u0644 \u0633\u0631\u062C\u0631\u06CC \u0627\u0648 \u067E\u06CC \u0688\u06CC)", cancer: "\u06A9\u06CC\u0646\u0633\u0631 \u0627\u0648\u0631 \u0622\u0646\u06A9\u0648\u0644\u0648\u062C\u06CC \u0633\u06CC\u0646\u0679\u0631" },
    reason: {
      oral: "\u0645\u0646\u06C1 \u06A9\u06D2 \u0632\u062E\u0645\u0648\u06BA\u060C \u0645\u0633\u0644\u0633\u0644 \u0631\u06C1\u0646\u06D2 \u0648\u0627\u0644\u06D2 \u0646\u0634\u0627\u0646\u0627\u062A \u0627\u0648\u0631 \u0645\u0639\u0645\u0648\u0644 \u06A9\u06D2 \u0645\u0639\u0627\u0626\u0646\u06D2 \u06A9\u06D2 \u0644\u06CC\u06D2 \u0688\u06CC\u0646\u0679\u0644 \u0627\u062F\u0627\u0631\u06C1\u06D4",
      tertiary: "\u0627\u06CC \u0627\u06CC\u0646 \u0679\u06CC \u0627\u0648\u0631 \u0627\u0648\u0631\u0644 \u0633\u0631\u062C\u0631\u06CC \u06A9\u06D2 \u0634\u0639\u0628\u0648\u06BA \u06A9\u06D2 \u0633\u0627\u062A\u06BE \u0628\u0691\u0627 \u06C1\u0633\u067E\u062A\u0627\u0644\u060C \u062A\u0641\u0635\u06CC\u0644\u06CC \u0645\u0639\u0627\u0626\u0646\u06D2 \u06A9\u06D2 \u0644\u06CC\u06D2\u06D4",
      cancer: "\u0636\u0631\u0648\u0631\u062A \u067E\u0691\u0646\u06D2 \u067E\u0631 \u0628\u0627\u0626\u06CC\u0648\u067E\u0633\u06CC\u060C \u062A\u0634\u062E\u06CC\u0635 \u0627\u0648\u0631 \u0639\u0644\u0627\u062C \u06A9\u06D2 \u0644\u06CC\u06D2 \u062E\u0635\u0648\u0635\u06CC \u06A9\u06CC\u0646\u0633\u0631 \u0633\u06CC\u0646\u0679\u0631\u06D4"
    },
    addr: (city) => `${city}\u060C \u067E\u0627\u06A9\u0633\u062A\u0627\u0646 \u2014 \u062C\u0627\u0646\u06D2 \u0633\u06D2 \u067E\u06C1\u0644\u06D2 \u0627\u0648 \u067E\u06CC \u0688\u06CC \u06A9\u06D2 \u062F\u0646 \u0627\u0648\u0631 \u0627\u0648\u0642\u0627\u062A \u06A9\u06CC \u062A\u0635\u062F\u06CC\u0642 \u06A9\u0631 \u0644\u06CC\u06BA`
  }
};
function buildDoctorList(city, risk, lang) {
  const entry = findCity(city);
  if (!entry) return { doctors: [], matchedCity: "" };
  const order = risk === 3 ? ["cancer", "tertiary", "oral"] : risk === 2 ? ["oral", "tertiary", "cancer"] : ["oral", "tertiary"];
  const max = risk === 3 ? 6 : risk === 2 ? 5 : 4;
  const c = COPY[lang];
  const picked = [];
  for (const kind of order) {
    for (const f of entry.facilities) if (f.kind === kind) picked.push(f);
  }
  const doctors = picked.slice(0, max).map((f) => ({
    name: f.name,
    specialistType: c.type[f.kind],
    address: c.addr(entry.city),
    area: entry.city,
    reason: c.reason[f.kind],
    mapQuery: `${f.name} ${entry.city} Pakistan`
  }));
  return { doctors, matchedCity: entry.city };
}

// app.ts
import { GoogleGenAI, Type } from "@google/genai";
var MODEL_PRIMARY = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
var MODEL_FALLBACK = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite";
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }
  return new GoogleGenAI({
    apiKey
  });
}
function extractUrlCitations(response) {
  const seen = /* @__PURE__ */ new Set();
  const sources = [];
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
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
function isRetryable(error) {
  const e = error;
  const msg = e?.message ?? "";
  return e?.status === 503 || e?.status === 500 || /RESOURCE_EXHAUSTED|UNAVAILABLE|overloaded|quota/i.test(msg);
}
async function generate(ai, contents, config) {
  const models = MODEL_FALLBACK && MODEL_FALLBACK !== MODEL_PRIMARY ? [MODEL_PRIMARY, MODEL_PRIMARY, MODEL_FALLBACK] : [MODEL_PRIMARY, MODEL_PRIMARY];
  let lastError;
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
function parseJsonFromModelText(rawText) {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const firstBrace = candidate.indexOf("{");
    const lastBrace = candidate.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
    }
    throw new Error("Model output did not contain valid JSON.");
  }
}
function normalizeGeminiError(error) {
  const errObj = error;
  const rawMessage = errObj?.message || "Unexpected server error.";
  const details = {
    name: error instanceof Error ? error.name : void 0,
    status: errObj?.status ?? errObj?.response?.status,
    message: rawMessage,
    error: errObj?.error,
    body: errObj?.body,
    responseData: errObj?.response?.data
  };
  let status = typeof details.status === "number" && details.status >= 400 ? details.status : 500;
  let message = rawMessage;
  if (rawMessage.includes("API_KEY_INVALID") || rawMessage.includes("PERMISSION_DENIED")) {
    status = 403;
    message = "Gemini API key is missing or invalid. Please verify GEMINI_API_KEY in your .env file.";
  } else if (rawMessage.includes("RESOURCE_EXHAUSTED") || status === 429) {
    status = 429;
    message = "AI service quota temporarily reached. Please wait a moment and try again.";
  }
  return { status, message, details };
}
function createApp() {
  const app = express();
  app.use(express.json({ limit: "20mb" }));
  app.get(
    "/api/health",
    (_req, res) => res.json({ ok: true, model: MODEL_PRIMARY, fallback: MODEL_FALLBACK, keyConfigured: !!process.env.GEMINI_API_KEY })
  );
  app.post("/api/reverse-geocode", async (req, res) => {
    try {
      const { latitude, longitude } = req.body;
      if (typeof latitude !== "number" || typeof longitude !== "number" || Number.isNaN(latitude) || Number.isNaN(longitude)) {
        return res.status(400).json({ error: "Valid latitude and longitude are required." });
      }
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        latitude
      )}&lon=${encodeURIComponent(longitude)}&accept-language=en`;
      const response = await fetch(url, {
        headers: {
          "User-Agent": "OralScanAI-Pakistan/1.0"
        }
      });
      if (!response.ok) {
        return res.status(502).json({ error: "Location lookup service unavailable." });
      }
      const data = await response.json();
      const addr = data.address ?? {};
      const area = addr.suburb || addr.neighbourhood || addr.town || "";
      const city = addr.city || addr.state_district || addr.county || addr.state || "";
      const formatted = [area, city].filter(Boolean).join(", ") || data.display_name || "";
      return res.json({
        city: formatted,
        area,
        mainCity: city,
        country: addr.country || ""
      });
    } catch (error) {
      const { status, message } = normalizeGeminiError(error);
      return res.status(status).json({ error: message });
    }
  });
  app.post("/api/screen", async (req, res) => {
    try {
      const { imageBase64, mimeType, city, language, answers } = req.body;
      if (!imageBase64 || typeof imageBase64 !== "string") {
        return res.status(400).json({ error: "Oral photo is required." });
      }
      const safeMime = typeof mimeType === "string" && mimeType.startsWith("image/") ? mimeType : "image/jpeg";
      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, "");
      const lang = language === "en" ? "en" : "ur";
      const ai = getAiClient();
      const systemInstruction = `You are OralScan AI, a compassionate, medically responsible early oral health and oral cancer (OPMD / OSCC) screening assistant designed for patients in Pakistan.
CRITICAL SAFETY RULES:
1. You provide preliminary educational screening and risk triage ONLY\u2014never a definitive medical diagnosis.
2. Carefully inspect the uploaded oral/mouth photograph alongside the user's reported duration, pain/bleeding/trismus symptoms, and tobacco/paan/chalia/gutka/naswar/cigarette exposure.
3. Apply clinical oral potentially malignant disorder (OPMD) screening criteria (e.g., WHO/NIDCR red flags: non-healing ulcer > 2 weeks, leukoplakia white patches, erythroplakia red patches, oral submucous fibrosis / trismus associated with betel quid/gutka/chalia).
4. Classify riskLevel strictly as:
   - 1 = Low Risk (Normal mucosa or mild short-lived irritation < 1 week, no high-risk signs or habits)
   - 2 = Moderate Risk (Minor change, mild persistent lesion 1-2 weeks, or tobacco/paan/chalia habit needing routine dental checkup)
   - 3 = High Risk (Concerning features: ulcer/patch > 2 weeks, speckled/red/white lesions, bleeding, difficulty swallowing or opening mouth, or concerning lesion combined with gutka/paan/naswar/tobacco use)
5. If the photo does NOT clearly show the mouth/oral cavity, or is too blurry/dark to inspect properly, mention this kindly in "imageQualityWarning", still assess risk conservatively from the reported symptoms (especially >2 weeks or trismus/bleeding -> High/Moderate risk), and advise taking a clearer well-lit photo or seeing a dentist.
6. Never tell the user "you have cancer". Refer to findings as "warning signs" or "changes".
7. Output Language: ${lang === "ur" ? "Write ALL user-facing text fields ('explanation', 'suggestion', 'nextStepTimeline', 'observations', 'nextSteps', 'imageQualityWarning') in clear, empathetic, easy-to-understand Urdu script (\u0627\u0631\u062F\u0648). You may keep standard medical terms in parentheses if helpful. Also populate 'speechTextHi' with the full spoken version (risk level, explanation, suggestion, and next step) rewritten in simple, natural spoken Hindi (Devanagari script, \u0939\u093F\u0902\u0926\u0940) with the exact same meaning and NO brackets, NO parentheses, and NO English words." : `Write ALL user-facing text fields ('explanation', 'suggestion', 'nextStepTimeline', 'observations', 'nextSteps', 'imageQualityWarning') in clear, compassionate, plain English. Leave 'speechTextHi' as an empty string "".`}
8. Return ONLY valid JSON matching the requested schema.`;
      const userPrompt = `Analyze this oral photo and the patient's screening answers:
- Patient City/Area in Pakistan: ${city || "Pakistan"}
- Duration of sore/patch ("\u06CC\u06C1 \u0632\u062E\u0645 \u06CC\u0627 \u0646\u0634\u0627\u0646 \u06A9\u062A\u0646\u06D2 \u0639\u0631\u0635\u06D2 \u0633\u06D2 \u06C1\u06D2\u061F"): ${answers?.duration || "Not specified"}
- Pain, bleeding, or difficulty swallowing/opening mouth ("\u062F\u0631\u062F\u060C \u062E\u0648\u0646 \u0622\u0646\u0627\u060C \u06CC\u0627 \u0646\u06AF\u0644\u0646\u06D2/\u0645\u0646\u06C1 \u06A9\u06BE\u0648\u0644\u0646\u06D2 \u0645\u06CC\u06BA \u0645\u0634\u06A9\u0644"): ${answers?.painOrDifficulty || "Not specified"}
- Tobacco, paan, chalia, gutka, naswar, or cigarette use ("\u062A\u0645\u0628\u0627\u06A9\u0648\u060C \u067E\u0627\u0646\u060C \u0686\u06BE\u0627\u0644\u06CC\u06C1\u060C \u06AF\u0679\u06A9\u0627\u060C \u0646\u0633\u0648\u0627\u0631 \u06CC\u0627 \u0633\u06AF\u0631\u06CC\u0679"): ${answers?.tobaccoUse || "Not specified"}
- Requested Output Language: ${lang === "ur" ? "Urdu (\u0627\u0631\u062F\u0648)" : "English"}

Respond strictly in valid JSON.`;
      const response = await generate(
        ai,
        [
          {
            role: "user",
            parts: [
              { inlineData: { mimeType: safeMime, data: cleanBase64 } },
              { text: userPrompt }
            ]
          }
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
              speechTextHi: { type: Type.STRING }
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
              "speechTextHi"
            ]
          }
        }
      );
      const rawText = response.text ?? "";
      const parsed = parseJsonFromModelText(rawText);
      const safeRisk = parsed.riskLevel === 3 ? 3 : parsed.riskLevel === 2 ? 2 : 1;
      return res.json({
        riskLevel: safeRisk,
        explanation: parsed.explanation || "",
        suggestion: parsed.suggestion || Array.isArray(parsed.nextSteps) && parsed.nextSteps[0] || "",
        nextStepTimeline: parsed.nextStepTimeline || (safeRisk === 3 ? lang === "ur" ? "\u0622\u0626\u0646\u062F\u06C1 \u06F7 \u062F\u0646 \u06A9\u06D2 \u0627\u0646\u062F\u0631 \u0645\u0633\u062A\u0646\u062F \u0627\u0648\u0631\u0644 \u0633\u0631\u062C\u0646 \u06CC\u0627 \u0627\u06CC \u0627\u06CC\u0646 \u0679\u06CC \u0627\u0633\u067E\u06CC\u0634\u0644\u0633\u0679 \u0633\u06D2 \u0645\u0639\u0627\u0626\u0646\u06C1 \u06A9\u0631\u0648\u0627\u0626\u06CC\u06BA\u06D4" : "Visit an Oral Surgeon or ENT Specialist within 7 days." : safeRisk === 2 ? lang === "ur" ? "\u0622\u0626\u0646\u062F\u06C1 \u06F2 \u0633\u06D2 \u06F4 \u06C1\u0641\u062A\u0648\u06BA \u06A9\u06D2 \u0627\u0646\u062F\u0631 \u0642\u0631\u06CC\u0628\u06CC \u0688\u06CC\u0646\u0679\u0633\u0679 \u0633\u06D2 \u0645\u0639\u0627\u0626\u0646\u06C1 \u06A9\u0631\u0648\u0627\u0646\u0627 \u0628\u06C1\u062A\u0631 \u06C1\u06D2\u06D4" : "Schedule a dental checkup within 2\u20134 weeks." : lang === "ur" ? "\u0645\u0639\u0645\u0648\u0644 \u06A9\u06CC \u0635\u0641\u0627\u0626\u06CC \u062C\u0627\u0631\u06CC \u0631\u06A9\u06BE\u06CC\u06BA \u0627\u0648\u0631 \u06F6 \u0633\u06D2 \u06F1\u06F2 \u0645\u0627\u06C1 \u0645\u06CC\u06BA \u062F\u0627\u0646\u062A\u0648\u06BA \u06A9\u0627 \u0645\u0639\u0627\u0626\u0646\u06C1 \u06A9\u0631\u0648\u0627\u0626\u06CC\u06BA\u06D4" : "Consider a routine dental checkup in 6\u201312 months."),
        observations: Array.isArray(parsed.observations) ? parsed.observations : [],
        nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps : [],
        specialistRecommended: parsed.specialistRecommended || "Dentist / Oral Specialist",
        imageQualityWarning: parsed.imageQualityWarning || "",
        speechTextHi: typeof parsed.speechTextHi === "string" ? parsed.speechTextHi.trim() : "",
        sources: []
      });
    } catch (error) {
      const { status, message, details } = normalizeGeminiError(error);
      console.error("[/api/screen] Full Gemini API error:", JSON.stringify(details, null, 2), error);
      return res.status(status).json({ error: message, apiError: details });
    }
  });
  app.post("/api/doctors", (req, res) => {
    const { city, riskLevel, language } = req.body;
    const lang = language === "en" ? "en" : "ur";
    const risk = riskLevel === 3 ? 3 : riskLevel === 2 ? 2 : 1;
    const { doctors } = buildDoctorList(city || "", risk, lang);
    return res.json({ doctorsText: "", doctors, sources: [] });
  });
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, newMessage, screeningContext, language } = req.body;
      if (!newMessage || !newMessage.trim()) {
        return res.status(400).json({ error: "Message is required." });
      }
      const lang = language === "en" ? "en" : "ur";
      const ai = getAiClient();
      const systemInstruction = `You are OralScan AI's follow-up assistant for patients in Pakistan.
Patient screening context:
- City/Area: ${screeningContext?.city || "Not specified"}
- Screening Risk Level: ${screeningContext?.riskLevel ? `Level ${screeningContext.riskLevel}` : "Not yet screened"}
- Reported duration: ${screeningContext?.answers?.duration || "N/A"}
- Pain/bleeding/difficulty: ${screeningContext?.answers?.painOrDifficulty || "N/A"}
- Tobacco/paan/gutka/naswar use: ${screeningContext?.answers?.tobaccoUse || "N/A"}
- Prior screening summary: ${screeningContext?.explanation || "None"}

Guidelines:
- Answer in ${lang === "ur" ? "clear, respectful, compassionate Urdu script (\u0627\u0631\u062F\u0648)" : "clear, respectful, compassionate English"}.
- Keep answers concise (2\u20134 short paragraphs or bullet points) so they are comfortable to read and listen to via voice playback.
- Remember: never give a final medical diagnosis; always remind patients to consult a qualified dentist, oral surgeon, or doctor for physical examination/biopsy when appropriate.
- You have Google Search grounding available if the user asks about clinics, hospitals, or oral health facts in Pakistan.${lang === "ur" ? `
- IMPORTANT FOR VOICE PLAYBACK: After your complete Urdu reply, add a new line containing exactly "---SPEECH_HI---" followed by the full reply rewritten in simple, natural spoken Hindi (Devanagari script, \u0939\u093F\u0902\u0926\u0940) with the exact same meaning, NO brackets, NO parentheses, and NO English words in parentheses.` : ""}`;
      const conversationHistory = (messages ?? []).slice(-10).map((msg) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }]
      }));
      const chatContents = [
        ...conversationHistory,
        { role: "user", parts: [{ text: newMessage.trim() }] }
      ];
      let response;
      try {
        response = await generate(ai, chatContents, {
          systemInstruction,
          tools: [{ googleSearch: {} }]
        });
      } catch (searchErr) {
        console.warn("[/api/chat] Search grounding failed, answering without search.");
        response = await generate(ai, chatContents, { systemInstruction });
      }
      const rawOutput = response.text?.trim() || "";
      let reply = rawOutput;
      let speechTextHi = "";
      const markerMatch = rawOutput.match(/\n?\s*---+\s*SPEECH_HI\s*---+\s*/i);
      if (markerMatch && markerMatch.index !== void 0) {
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
  return app;
}
var app_default = createApp();
export {
  createApp,
  app_default as default
};
