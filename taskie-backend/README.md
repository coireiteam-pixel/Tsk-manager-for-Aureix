# Taskie Backend

FastAPI backend for Taskie with Postgres persistence, JWT auth, Socket.IO realtime events, and optional Hugging Face dataset sync.

This backend does not ship dummy task rows. Tasks come from API writes or from a configured Hugging Face dataset.

## Setup

```bash
cd taskie-backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Update `.env` with `DATABASE_URL`, `JWT_SECRET`, and optional Hugging Face dataset settings.

Start Postgres:

```bash
docker compose up -d
```

Create a migration and apply it:

```bash
alembic revision --autogenerate -m "init"
alembic upgrade head
```

Run the API:

```bash
python run.py
```

API health check:

```txt
GET http://localhost:8000/health
```

Swagger UI:

```txt
http://127.0.0.1:8000/docs
```

Use `/api/auth/register` or `/api/auth/login` first. Copy the returned `access_token`, then click **Authorize** in Swagger and paste only that token.

Swagger will send it as a Bearer token to protected endpoints.

## Hugging Face Dataset Sync

Set these values in `.env`:

```txt
HUGGINGFACE_DATASET_ID="owner/dataset-name"
HUGGINGFACE_DATASET_SPLIT="train"
HUGGINGFACE_TITLE_FIELD="title"
HUGGINGFACE_DESCRIPTION_FIELD="description"
```

For private datasets, add `HUGGINGFACE_TOKEN`.

Trigger sync as an admin:

```txt
POST /api/tasks/sync/huggingface
```

The sync streams rows from Hugging Face and inserts new tasks using `external_source` + `external_id` dedupe. If `HUGGINGFACE_EXTERNAL_ID_FIELD` is not set, a stable hash of title and description is used.

## Realtime

Socket.IO is mounted at:

```txt
/ws/socket.io
```

Emitted events:

- `task_created`
- `task_updated`
- `task_deleted`
- `tasks_synced`

## Tests

```bash
pytest
```
