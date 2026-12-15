# FeedbackAI — Smart Anonymous Feedback Portal

FeedbackAI is a feedback collection and triage application. Its backend is a FastAPI service with MongoDB persistence; the browser application is built with React and communicates with the API over HTTP. Feedback submissions can be classified locally or enriched with an optional OpenAI or Gemini model.

## Features

- Create structured feedback forms and publish public form links.
- Accept form responses and standalone anonymous feedback.
- Enrich standalone feedback with a sentiment label, topic tags, and a spam/toxicity flag.
- Give submitters a random receipt code they can copy and use for a limited public status lookup.
- Provide an admin triage dashboard with aggregate cards and topic, sentiment, and flag filters.
- Keep analysis available without an AI account: local keyword and rating heuristics are used when no AI key is configured or a provider request fails.
- Use the React interface for form creation, public form submissions, and viewing the app's dashboard pages.

## Architecture

```text
React app (frontend/) ── HTTP /api ──> FastAPI (backend/server.py) ──> MongoDB
                                               └── optional OpenAI or Gemini API
```

- **Frontend:** Create React App with React Router. Configure its API root with `REACT_APP_API_BASE`.
- **Backend:** FastAPI routes are mounted under `/api`. Pydantic models validate form and feedback requests. Motor provides asynchronous MongoDB access.
- **Storage:** Form definitions, form responses, status checks, and standalone feedback are stored in separate MongoDB collections.
- **AI triage:** `POST /api/feedback` first computes a local fallback, then uses OpenAI when `OPENAI_API_KEY` is present, otherwise Gemini when `GEMINI_API_KEY` is present. Provider failures or malformed responses fall back to the local result.
- **Feedback UI:** `/feedback` submits standalone anonymous feedback and displays a copyable receipt code. `/admin/feedback` prompts for `ADMIN_API_KEY`, then fetches and filters protected feedback records.

## Privacy

The standalone feedback endpoint does not ask for or store a submitter name, email, account ID, or IP address. Each record gets a random identifier. This is data minimization, not a guarantee of anonymity across the entire deployment: hosting, reverse-proxy, or database infrastructure may keep its own logs, and the feedback text itself may identify its author.

Feedback content is stored in MongoDB as submitted (after trimming surrounding whitespace). If an AI key is configured, the text and optional rating are sent to the selected external AI provider for analysis. Do not configure a provider if feedback must remain within your own infrastructure. MongoDB access controls, encryption, backups, retention, and infrastructure logs must be managed by the operator.

## Requirements

- Python 3.10+ and MongoDB
- Node.js and npm (or Yarn)
- Optional: an OpenAI API key or Gemini API key for provider-backed classification

## Configuration and local setup

The checked-in environment templates contain placeholders only. Copy them to `.env` files; never commit real credentials.

### Environment variables

| Variable | Used by | Required | Purpose |
| --- | --- | --- | --- |
| `MONGO_URL` | Backend | Yes | MongoDB connection URI |
| `DB_NAME` | Backend | Yes | MongoDB database name |
| `CORS_ORIGINS` | Backend | No | Comma-separated browser origins; defaults to `*` |
| `ADMIN_API_KEY` | Backend | For admin API | Shared secret required by protected feedback management endpoints |
| `OPENAI_API_KEY` | Backend | No | Enables OpenAI feedback analysis; takes precedence over Gemini |
| `OPENAI_MODEL` | Backend | No | OpenAI model; defaults to `gpt-4o-mini` |
| `GEMINI_API_KEY` | Backend | No | Enables Gemini analysis when OpenAI is not configured |
| `GEMINI_MODEL` | Backend | No | Gemini model; defaults to `gemini-2.0-flash` |
| `REACT_APP_API_BASE` | Frontend | Yes for API-backed pages | API root including `/api`; defaults to `http://localhost:8000/api` in feedback pages |
| `SEED_MONGO_URL` | Seed script | No | Local MongoDB URI for seeding; defaults to `mongodb://127.0.0.1:27017` |
| `SEED_DB_NAME` | Seed script | No | Local demo database; defaults to `feedbackai_demo` and must end in `_demo` |

These are all environment variables read by the backend, frontend API clients, and seed script. The backend and frontend templates list the app runtime settings; seed-specific overrides can be provided in the shell or through the seed script's command-line options.

### Backend

```bash
cp backend/.env.example backend/.env
```

Set `MONGO_URL` to a reachable MongoDB connection string and `DB_NAME` to the database name. `CORS_ORIGINS` is a comma-separated allowlist (for example `http://localhost:3000`). For local heuristic-only analysis, leave both AI keys empty. To enable provider analysis, set `OPENAI_API_KEY` or `GEMINI_API_KEY`; if both are set, OpenAI is used first. Optional `OPENAI_MODEL` and `GEMINI_MODEL` values override their defaults.

Set a long, unique `ADMIN_API_KEY` before exposing the API. Administrative feedback routes require it in the `X-Admin-API-Key` request header. If it is unset, those routes fail closed with `503`; a missing or incorrect key receives `401`.

Install the Python dependencies and start the API from the repository root:

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r backend/requirements.txt
cd backend
uvicorn server:app --reload
```

The API listens at `http://localhost:8000`. Interactive OpenAPI documentation is available at `http://localhost:8000/docs`.

### Frontend

In another terminal:

```bash
cp frontend/.env.example frontend/.env
cd frontend
npm install
npm start
```

The default `REACT_APP_API_BASE` is `http://localhost:8000/api`. Set it to the deployed API root (including `/api`) before starting or building the frontend. This variable is used by form creation, public form submission, and feedback APIs. The frontend development server normally runs at `http://localhost:3000`.

### Local demo data

With MongoDB running locally, populate the dedicated `feedbackai_demo` database:

```bash
python backend/seed_feedback.py
```

The script does not read `backend/.env` or the backend's production `MONGO_URL`/`DB_NAME`. It connects only to a local MongoDB host and refuses database names that do not end in `_demo`; the default host is `mongodb://127.0.0.1:27017` and the database is `feedbackai_demo`. It inserts deterministic sample IDs with upsert semantics, so rerunning it does not duplicate or overwrite existing demo records. To view them in the app, set the backend `.env` to the same local `MONGO_URL` and `DB_NAME=feedbackai_demo`. Optional `--mongo-url` and `--db-name` arguments (or `SEED_MONGO_URL` and `SEED_DB_NAME`) are subject to the same local/demo safeguards.

## Frontend routes

| Path | Access | Purpose |
| --- | --- | --- |
| `/feedback` | Public | Submit anonymous feedback, copy its receipt code, and look up a receipt's status/admin response |
| `/admin/feedback` | Admin key required | Review feedback from `GET /api/feedback`; filter by category, AI topic tag, sentiment, and flagged state |
| `/f/{formId}` | Public | Submit a response to a published form |
| `/dashboard` | App login | View forms and open the feedback triage dashboard |
| `/create`, `/builder/{sector}`, `/form/{id}` | App login | Create forms, build forms, and view form details |
| `/`, `/login`, `/register` | Public | Landing page and app sign-in/registration |

## Feedback analysis

Submit JSON to `POST /api/feedback`:

```json
{
  "text": "The checkout page is confusing and my payment was charged twice.",
  "rating": 2
}
```

`text` is required (1–5000 characters); `rating` is optional and must be an integer from 1 to 5. A `FeedbackRecord` is persisted, but the public response contains only its receipt code:

```json
{
  "receipt_code": "a-random-non-identifying-code"
}
```

The receipt code is a random bearer token and is the only feedback-specific value returned by the public submission endpoint. Keep it private: anyone with it can check the feedback's status and any public admin response. Poll the public status route:

```http
GET /api/feedback/status/{receipt_code}
```

It returns only `status` (`received`, `reviewing`, or `resolved`) and `admin_response`; it does not return the feedback text or internal database ID. Unknown codes return `404`.

The sentiment is exactly one of `Positive`, `Constructive`, `Neutral`, or `Urgent`. The local fallback prioritizes urgent safety/time-sensitive terms, then negative feedback or a low rating, then positive terms or a high rating. Tags use topic keywords or salient words. The spam/toxicity flag is a heuristic and is not a moderation or safety guarantee; provider classification may also make mistakes.

## API endpoints

All routes below are served under `http://localhost:8000/api`.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | Basic API health/message response |
| `POST` | `/status` | Store a status check (`client_name`) |
| `GET` | `/status` | List up to 1,000 status checks |
| `POST` | `/forms` | Create a form from its title, sections, and questions |
| `GET` | `/forms/{form_id}` | Retrieve a form by ID |
| `POST` | `/forms/{form_id}/responses` | Store a response for an existing form |
| `POST` | `/feedback` | Analyze and store standalone feedback; returns a random `receipt_code` |
| `GET` | `/feedback/status/{receipt_code}` | Public receipt lookup; returns only status and admin response |
| `GET` | `/feedback` | **Admin key required:** list feedback records |
| `PUT` | `/feedback/{feedback_id}` | **Admin key required:** set `status` and/or `admin_response` |
| `DELETE` | `/feedback/{feedback_id}` | **Admin key required:** delete a feedback record |

Form response payloads contain `formId` and an `answers` object; the public form UI supplies these fields automatically. The standalone `/feedback` triage route is a separate endpoint and currently does not replace the form-response storage route.

For admin requests, send `X-Admin-API-Key: <ADMIN_API_KEY>`. `PUT` accepts an object such as `{"status":"resolved","admin_response":"Thank you; the issue has been fixed."}`. The allowed status values are `received`, `reviewing`, and `resolved`. Admin APIs are protected by a single shared secret, not per-user accounts or role-based access; protect and rotate it like any other credential.

Create a structured form with `POST /api/forms` using this shape:

```json
{
  "title": "Product feedback",
  "sector": "retail",
  "sections": [
    {
      "id": "general",
      "title": "General",
      "questions": [
        {
          "id": "overall-rating",
          "text": "How would you rate the product?",
          "type": "rating",
          "required": true
        }
      ]
    }
  ]
}
```

The form response includes a generated `id`, `createdAt`, and share link. Submit a response to `POST /api/forms/{form_id}/responses` with `formId` and an `answers` object. `GET /api/forms/{form_id}` retrieves the form; unknown IDs return `404`.

## Development checks

From the repository root, run the backend tests and syntax checks with:

```bash
python -m pytest -q
python -m py_compile backend/server.py backend/seed_feedback.py
```

The backend tests use isolated MongoDB fakes and do not require a running database. Run the API from `backend/` with `uvicorn server:app --reload`. Run the frontend with `cd frontend && npm start`, or create a production bundle with `cd frontend && CI=true npm run build`.
