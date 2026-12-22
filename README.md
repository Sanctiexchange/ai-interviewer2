# ai-interviewer2# Sage AI Interview Platform

Production-oriented text-first AI interview MVP. It includes a Next.js candidate experience, FastAPI API, modular OpenAI provider, evidence-based assessment, Supabase/Postgres migration, and focused tests.

## Stage 1: text interview

### Prerequisites
- Node.js 20+
- Python 3.11+
- Supabase CLI (optional for migrations)

### Local setup

1. Copy environment templates:
   - `copy .env.example .env.local`
   - `copy backend\.env.example backend\.env`
2. Install and start the frontend:
   ```powershell
   npm install
   npm run dev
   ```
3. Install and start the API in a second terminal:
   ```powershell
   cd backend
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   uvicorn app.main:app --reload --port 8000
   ```
4. Open `http://localhost:3000`.

The API works without `OPENAI_API_KEY` using a deterministic local fallback for development and tests. Set the key for live interview generation and structured JSON assessment.

## Tests

```powershell
cd backend
pip install -r requirements.txt
pytest -q
```

## Database

Apply `supabase/migrations/20261222000000_initial.sql` through Supabase SQL Editor or:

```powershell
supabase db push
```

The migration creates organization-scoped tables, row-level-security foundations, transcript history, assessments, reviews, and deletion requests. The MVP currently uses an in-memory store for fast local development; replace `app/store.py` with PostgreSQL repositories before production.

## Stage 2: real-time voice

Keep the interview and assessment boundaries unchanged. Add a Pipecat session pipeline behind `backend/app/voice/`:
1. Deepgram streams candidate audio to text.
2. FastAPI sends transcript turns through the existing AI provider.
3. ElevenLabs synthesizes the interviewer's next question.
4. The session writes the same transcript and assessment records.

## Deployment

- Frontend: deploy the repository to Vercel and set `NEXT_PUBLIC_API_URL` to the public API origin.
- Backend: deploy `backend/` to a Python host (for example Render, Railway, Fly.io, or Azure App Service).
- Set CORS origins, OpenAI, Supabase, and database secrets in the hosting platform.
- Run the Supabase migration and configure production RLS policies for every table.
- Never expose Supabase service-role or OpenAI keys to the browser.

## Security and fairness

- Candidate content is supplied to the model as untrusted transcript data.
- Assessment output is evidence-based and always marked for human review.
- Protected characteristics and appearance/accent/personality are excluded from scoring instructions.
- Employment decisions remain outside the platform.
