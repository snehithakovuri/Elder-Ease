# ElderEase Chat Backend (FastAPI)

This backend provides a simple chat endpoint for the ElderEase app using FastAPI and LangChain.

## Features

- POST `/chat` accepts a user message and returns an AI-generated response.
- Uses LangChain + OpenAI (configurable via environment variables).

## Setup

1. Create a virtual environment:

```bash
python -m venv .venv
source .venv/bin/activate  # macOS/Linux
.venv\Scripts\activate     # Windows
```

2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Configure environment variables:

```bash
cp .env.example .env
# then edit .env and set OPENAI_API_KEY
```

4. Run the server:

```bash
uvicorn app:app --reload --port 8000
```

## API

### POST /chat

**Request**

```json
{ "message": "Hello, how are you?", "language": "hi" }
```

- `message` is the user's text.
- `language` is optional; when provided, ElderEase will respond in that language (e.g., `en`, `hi`, `te`, `ta`, `kn`, `ur`, `mr`).

**Response**

```json
{ "reply": "Hello! I'm your friendly ElderEase assistant..." }
```
