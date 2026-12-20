# OralScan AI (اورل اسکین اے آئی)

React + Vite + Tailwind frontend, Express backend, Google Gemini API.

## VS Code mein chalane ke steps

1. Node.js 20+ install karein.
2. Folder VS Code mein kholen, terminal mein:
   ```
   npm install
   cp .env.example .env      # Windows: copy .env.example .env
   ```
3. `.env` mein apni key daalein: `GEMINI_API_KEY=...` (https://aistudio.google.com/apikey)
4. `npm run dev` -> http://localhost:3000

## Production
```
npm run build
npm start
```

## Quota / limit ka masla
- Model `.env` se badal sakte hain: `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL`.
- Quota (429) ya overload (503) par server khud retry karta hai, phir fallback model use karta hai.
- Agar phir bhi limit aaye to naya API key banayein ya Google Cloud mein billing enable karein.
- Health check: http://localhost:3000/api/health

## Folder structure
- `server.ts` - API routes: `/api/screen`, `/api/doctors`, `/api/chat`, `/api/reverse-geocode`
- `src/` - React app (components, hooks, i18n Urdu/English)
