# Sage AI Interview Platform

Text-first AI interview MVP. Next.js owns the app API and PostgreSQL persistence through Prisma 8; FastAPI is an AI-provider service only.

## Requirements

- Node.js 20.9+
- Python 3.11+ (Python 3.12 recommended)
- PostgreSQL 15+ (local PostgreSQL or Supabase)
- `uv` for the Python environment

## Local setup

1. Copy the environment templates:
   ```powershell
   Copy-Item .env.example .env.local
   Copy-Item backend\.env.example backend\.env
   ```
   Set `DATABASE_URL` in `.env.local`. For local PostgreSQL, create the database named in the URL first. `AI_SERVICE_API_KEY` may be left blank for local development; if set, use the same value in both environment files.
2. Install Node dependencies and create the database schema:
   ```powershell
   npm install
   npm run contract:emit
   npm run db:migrate
   npm run seed:demo
   ```
   Review the initial migration package in `migrations\app\` before applying it. `db:migrate` changes the configured database.
3. Start FastAPI in terminal 1:
   ```powershell
   Set-Location backend
   uv venv --python 3.12 .venv312
   uv pip install --python .venv312\Scripts\python.exe -r requirements.txt
   .\.venv312\Scripts\python.exe -m uvicorn app.main:app --reload --port 8001
   ```
4. Start Next.js in terminal 2:
   ```powershell
   npm run dev
   ```
5. Open `http://localhost:3000`.

Without `OPENAI_API_KEY`, FastAPI uses deterministic local question and assessment fallbacks. Set the key and `OPENAI_MODEL` for live AI responses. FastAPI exposes only the internal AI endpoints; Next.js persists roles, interviews, transcript turns, and assessments through Prisma.

## Prisma workflow

- Edit `src\prisma\contract.prisma`, then run `npm run contract:emit`.
- Review new migration packages under `migrations\app\` before applying them with `npm run db:migrate`.
- `npm run db:verify` checks the live schema and Prisma contract.
- `npm run seed:demo` is safe to rerun; it upserts the demo organization and approved Senior Backend Engineer role.
- `DATABASE_POOL_MAX` defaults to `5`. Use `1` when connecting through a server-side transaction pooler such as Supabase's pooler.

The initial Prisma migration mirrors the Supabase SQL schema, including its Auth foreign key, check constraints, and RLS policies. Prisma's contract currently models the tables, fields, and application foreign keys; keep Supabase-specific Auth/RLS/check-constraint changes in reviewed migration packages as well. The original SQL migration remains available for Supabase-native deployments. **Do not apply both initial migrations to the same database.** To adopt a database that already ran the Supabase SQL migration, verify it and establish its Prisma signature rather than replaying the initial Prisma migration.

## Tests

```powershell
Set-Location backend
uv pip install --python .venv312\Scripts\python.exe -r requirements.txt
.\.venv312\Scripts\python.exe -m pytest -q
```

The backend tests cover the AI service's question and assessment contracts, insufficient evidence for short answers, and service-key enforcement.

## Architecture

- `app\api\` — same-origin Next.js API routes backed by Prisma.
- `src\prisma\` — Prisma 8 contract, generated contract artifacts, and pooled database client.
- `backend\app\` — FastAPI AI provider service; candidate transcript content is treated as untrusted input.
- `supabase\migrations\` — Supabase SQL schema/RLS migration for Supabase-native setup.
- `migrations\app\` — Prisma 8 migration packages for the Next.js application.

## Voice stage

Keep the same persisted interview and transcript model when adding Pipecat under `backend\app\voice\`:
1. Deepgram streams candidate audio to text.
2. FastAPI sends transcript turns through the AI provider.
3. ElevenLabs synthesizes the next question.
4. The Next.js API writes the same transcript and assessment records.

## Deployment and security

- Deploy Next.js to Vercel with private `DATABASE_URL`, `DATABASE_POOL_MAX`, and `AI_SERVICE_URL` environment variables.
- Deploy FastAPI separately and set `APP_ENV=production`, `AI_SERVICE_API_KEY`, `OPENAI_API_KEY`, and `OPENAI_MODEL`. Set the matching `AI_SERVICE_API_KEY` in the Next.js environment.
- Run reviewed Prisma migrations as a deployment step; do not run migrations automatically on every application start.
- Never expose database, service-role, OpenAI, or AI-service keys through `NEXT_PUBLIC_` variables.

This MVP does not yet authenticate Next.js candidate/admin requests or bind database queries to a Supabase user JWT. Its service key protects only the FastAPI AI service. Do not expose the Next.js API publicly for real candidate or employment data until Supabase Auth, organization/role authorization, invitation validation, and request-scoped RLS are implemented and tested. Employment decisions remain with human reviewers.
