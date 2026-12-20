# OralScan AI (اورل اسکین اے آئی)

**Early oral health screening for Pakistan, in Urdu and English.**

Oral cancer is one of the most common cancers in Pakistan, largely linked to paan, chalia, gutka, naswar and tobacco use. It is often found late because people do not recognise early warning signs or do not know where to go. OralScan AI lets a person take a photo of a mouth sore or patch, answer three short questions, and get a plain-language risk level with clear next steps, read aloud in Urdu if needed.

> **Disclaimer:** OralScan AI is a preliminary screening and awareness tool. It is **not** a medical diagnosis and does not replace an examination by a qualified dentist or doctor.

## Features

- **Photo-based screening**: upload or capture a photo of the mouth; a multimodal Gemini model reviews it together with the patient's answers (duration of the sore, pain/bleeding/difficulty opening the mouth, tobacco/paan/gutka use).
- **Three risk levels**: Low, Moderate, High, each with an explanation, observations, suggested next steps and a recommended timeline and specialist.
- **Urdu and English interface**, with Urdu Nastaliq typography and right-to-left layout.
- **Voice**: results can be read aloud (text-to-speech), and the city and chat question can be dictated (speech recognition).
- **Nearby hospitals and dental institutes**: a curated list of well-known teaching hospitals, dental institutes and cancer centres for major Pakistani cities, ranked by risk level, with a Google Maps link for each.
- **Follow-up chat**: ask questions about the result, preparing for a dental visit, or quitting paan/gutka/tobacco.
- **Follow-up reminders**: 7-day, 14-day or 6-month reminders with a downloadable calendar (.ics) file.
- **Safety-first design**: the model is instructed never to state a diagnosis, to describe findings as "warning signs", and to ask for a clearer photo when the image is unusable.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, lucide-react |
| Backend | Node.js, Express, TypeScript (run with `tsx`) |
| AI | Google Gemini API (`@google/genai`), structured JSON output with image input |
| Location | Browser geolocation + OpenStreetMap Nominatim reverse geocoding |

## Getting started

**Requirements:** Node.js 20 or newer and a free Gemini API key from https://aistudio.google.com/apikey

```bash
git clone https://github.com/safiullah-bhutto/oralscan-ai.git
cd oralscan-ai
npm install
```

Create your environment file:

```bash
# macOS / Linux
cp .env.example .env

# Windows (PowerShell / CMD)
copy .env.example .env
```

Open `.env` and set your key:

```
GEMINI_API_KEY=your_api_key_here
```

Start the app:

```bash
npm run dev
```

Then open http://localhost:3000.

### Configuration

| Variable | Default | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | none (required) | Your Gemini API key |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Primary model |
| `GEMINI_FALLBACK_MODEL` | `gemini-3.5-flash-lite` | Used if the primary model is overloaded |
| `PORT` | `3000` | Server port |

Model availability depends on your API key. If you see a "model not found" error, set `GEMINI_MODEL` to a model your key can use.

### Production

```bash
npm run build
npm start
```

## Project structure

```
server.ts          Express API and Gemini calls
facilities.ts      Curated hospitals / dental institutes by city
src/App.tsx        Main app and screening flow
src/components/    UI components (upload, symptoms, results, doctors, reminders)
src/hooks/         Speech recognition and speech synthesis
src/i18n/          Urdu and English text
```

### API routes

| Route | Description |
|---|---|
| `POST /api/screen` | Image + answers in, structured risk result out |
| `POST /api/chat` | Follow-up chat, with Google Search grounding when available |
| `POST /api/doctors` | Curated hospital list for a city and risk level |
| `POST /api/reverse-geocode` | Browser coordinates to city/area name |
| `GET /api/health` | Shows whether the API key is configured |

## Limitations

- The screening uses a general-purpose multimodal model. It has **not** been trained or clinically validated on a dedicated oral cancer dataset, and its accuracy has not been measured.
- The hospital list is curated by hand from well-known institutions and contains only names, not phone numbers or timings. Users are asked to verify details on Google Maps before visiting. Cities outside the list fall back to a Google Maps search.
- Chat answers can use live web search only when the API key's quota allows it; otherwise it answers without it.
- Photos are sent to the Gemini API for analysis and are not stored by this app.

## Roadmap

- Train and validate a dedicated oral lesion classifier on a labelled clinical dataset.
- Add more cities and verified facility details (with sources and dates).
- Offline-friendly mobile (PWA) version for areas with weak connectivity.

## License

Add a license of your choice before sharing publicly (for example MIT).
