# CLAUDE.md

Working memory for Claude Code in the **AI Diagram Generator** repo. For the full contributor
guide see [`AGENTS.md`](./AGENTS.md); for what the tool can produce see [`SKILLS.md`](./SKILLS.md).

## The project in one paragraph

Natural-language → architecture diagram. A prompt (± template/style/quality) is sent to
Anthropic Claude, which returns diagram code that Python (`diagrams` + Graphviz) renders to PNG,
or that a native generator emits as editable Draw.io XML. Three runnable components live side by
side: a **CLI** (`cli/`), an **API server** (`api/`), and a **Handlebars webapp** (`webapp-frontend/`).

## Orient fast

- Generation logic (CLI): `cli/ai-diagram.js` (ESM) → spawns Python.
- API entrypoint: `api/server.js`; config: `api/config.js`; routes: `api/routes/diagram.js`.
- Queue + usage: `api/services/queueManager.js`, `api/services/usageTracker.js`.
- Business-hours gate (pause generation 07:00–19:00 ET, overnight drain, timed admin override):
  `api/services/generationWindow.js`, `api/routes/admin.js`, `api/scripts/generation-override.js`
  — see [`api/docs/GENERATION-WINDOW.md`](./api/docs/GENERATION-WINDOW.md).
- Auth + rate limit: `api/middleware/auth.js` (JWT **and** service-account key).
- Render engine: `api/scripts/generate_diagram.py`, `api/scripts/drawio_native_generator.py`.
- Webapp → API bridge: `webapp-frontend/services/diagramApiClient.js`.

## Things that will bite you

- **Two module systems.** `cli/` is ESM (`import`); `api/` and `webapp-frontend/` are CommonJS
  (`require`). Match the file you're editing.
- **Node calls Python.** The Node layer only builds prompts and spawns Python; the Python script
  talks to Claude and renders. Keep the argv + stdout-JSON / stderr-debug contract intact.
- **Webapp doesn't touch Claude directly** — it calls the API with a JWT / service key.
- **Generation is queued + async** with WebSocket progress. Don't block a route on rendering.
- **Model id comes from env** (`ANTHROPIC_MODEL` / `CLAUDE_MODEL`), default `claude-sonnet-4-5`.
  Don't hard-code it.

## Commands

```bash
# CLI
cd cli && npm install && node ai-diagram.js generate "Azure AKS cluster" --style azure --open

# API (needs .env: ANTHROPIC_API_KEY, JWT_SECRET, MONGODB_URI)
cd api && npm install && docker-compose up -d      # api + mongo + redis
cd api && npm test                                  # jest --coverage
curl http://localhost:3000/api/health

# Webapp
cd webapp-frontend && npm install && npm run dev
```

## Guardrails

- Secrets live only in git-ignored `.env`. Never commit or hard-code keys, `JWT_SECRET`,
  `SERVICE_ACCOUNT_KEY`, or Mongo URIs; flag any you find in source.
- Ask before running deploy scripts, `docker-compose up`, or anything that pushes images / hits
  Azure. Generation hits the **paid** Anthropic API — smoke-test with small prompts.
- Never commit generated output (`api/diagrams/*.png`, `cli/.temp-ai-diagrams/`), `venv/`, or
  `node_modules/`; treat those as vendored/artifacts.

## Deploy (high level)

Docker images → Azure Container Registry → container hosting; data in Azure Cosmos DB (MongoDB
API). Details in [`deployment/DEPLOYMENT.md`](./deployment/DEPLOYMENT.md).
