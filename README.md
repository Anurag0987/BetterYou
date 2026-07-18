# Better You

Better You is a GenAI-powered addiction-interruption demo app. It helps users recognize harmful digital urges, interrupt automatic behavior, complete a short intervention, and track control over time.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Recharts
- Framer Motion
- Zod
- Official `@google/genai` SDK
- localStorage persistence

## Run locally

Use Node 20 or newer.

```bash
npm install
npm run dev
```

Add `.env.local` from `.env.example` to enable Gemini. Without a key, the app uses deterministic safe fallbacks.

## Verify

```bash
npm run test
npm run build
```

## Deploy

Deploy the repository to Vercel and set `GEMINI_API_KEY` in the project environment variables.
