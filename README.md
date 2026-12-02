# AI-Powered Email Generator

A full-stack app that generates professional emails using Google Gemini API.  
Users can describe the email purpose, choose tone and length, generate content, copy it, and download it as TXT/PDF.

## Tech Stack

- Frontend: React, Vite, Axios, React Icons, jsPDF
- Backend: Node.js, Express, CORS, dotenv, Google Generative AI SDK
- AI: Google Gemini (default model `gemini-2.0-flash`, configurable)
- API docs: Swagger UI (`/api-docs` on the Express server)

## Features

- Purpose input for email intent
- Tone selection (`Professional`, `Friendly`, `Formal`, `Apology`, `Request`, `Thank You`)
- Length selection (`Short`, `Medium`, `Long`) - advanced feature
- AI-generated output with:
  - Subject
  - Email body
- Copy-to-clipboard support
- Download as `.txt` or `.pdf`
- Regenerate response
- Dark mode toggle
- Error handling for API and validation failures

## How the LLM flow works (when the user sends a request)

The app never calls Gemini from the browser. The **API key stays on the server**. Everything below happens after the user clicks **Generate Email** (or calls the same endpoint from Swagger).

### Step-by-step

1. **Browser (React)**  
   The user enters **purpose**, **tone**, and **length**. The form handler runs in `App.jsx` and calls `generateEmailRequest()` in `client/src/services/emailService.js`.

2. **HTTP request to your backend**  
   Axios sends **`POST`** to `{VITE_API_URL or http://localhost:5001/api}/generate-email` with a JSON body, for example:
   `{ "purpose": "...", "tone": "Professional", "length": "medium" }`.

3. **Express routing**  
   `server/routes/emailRoutes.js` forwards **`POST /api/generate-email`** to `generateEmailController` in `server/controllers/emailController.js`.

4. **Validation**  
   The controller checks that **`purpose`** and **`tone`** are present. If not, it responds with **400** and an error message (the LLM is not called).

5. **Gemini service (prompt + model call)**  
   `server/services/geminiService.js`:
   - Reads **`GEMINI_API_KEY`** and **`GEMINI_MODEL`** (default `gemini-2.0-flash`) from `server/.env`.
   - Builds a **text prompt** that includes purpose, tone, length, and instructions to write a proper email.
   - Uses the official **`@google/generative-ai`** SDK to call **`generateContent`** on the chosen model.
   - Asks Gemini to return **`application/json`** with a fixed **schema**: only **`subject`** (string) and **`body`** (string). That keeps the model output predictable and easy to parse.

6. **Google Gemini (hosted LLM)**  
   Google’s servers run the model, generate the email text, and return JSON matching the schema.

7. **Response back to the client**  
   The service validates **`subject`** and **`body`**, then the controller sends **200** with `{ "subject": "...", "body": "..." }`. If the key is missing, Gemini fails, or parsing fails, the API returns an error status with a JSON **`error`** (and often **`details`**) so the UI can show what went wrong.

8. **UI update**  
   React stores the JSON in state and **`EmailPreview`** shows subject and body; **Copy** and **Download** work on that same data.

### Sequence diagram

```mermaid
sequenceDiagram
  participant User
  participant React as React (Vite)
  participant Express as Express API
  participant Gemini as Google Gemini

  User->>React: Fill form and click Generate
  React->>Express: POST /api/generate-email JSON body
  Express->>Express: Validate purpose and tone
  Express->>Gemini: generateContent(prompt, JSON schema)
  Note over Express,Gemini: API key used only on server
  Gemini-->>Express: JSON subject + body
  Express-->>React: 200 { subject, body }
  React-->>User: Show preview, copy, download
```

## Project Structure

```text
client/
  src/
    components/
      EmailForm.jsx
      EmailPreview.jsx
    pages/
    services/
      emailService.js
    App.jsx
    index.css

server/
  controllers/
    emailController.js
  routes/
    emailRoutes.js
  services/
    geminiService.js
  index.js
  openapi.json
```

## Local Setup

### 1) Clone and install dependencies

```bash
git clone <your-repo-url>
cd AI-Email-Generator
npm install
npm --prefix client install
npm --prefix server install
```

### 2) Configure environment variables

Create `server/.env` from `server/.env.example`:

```env
PORT=5001
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash
```

Get your Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

If generation fails with a model error, set `GEMINI_MODEL=gemini-1.5-flash` and restart the server.

**Frontend env:** copy `client/.env.example` to `client/.env` (optional). It sets `VITE_API_URL=http://localhost:5001/api` so Axios talks to Express directly. If you omit `client/.env`, the app still defaults to that URL in code.

### 3) Run the app (backend first, then frontend)

**Option A — two terminals (recommended for debugging)**

Terminal 1 — start the API:

```bash
npm run server:dev
```

Open **Swagger UI** (like FastAPI docs): [http://localhost:5001/api-docs](http://localhost:5001/api-docs)  
Try **GET** `/api/health` and **POST** `/api/generate-email` from the UI.

Terminal 2 — start the React app:

```bash
npm run client:dev
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend: [http://localhost:5001](http://localhost:5001)

**Option B — one command**

From the project root:

```bash
npm run dev
```

This runs both processes together (same URLs as above).

### Troubleshooting: `403 Forbidden` or wrong responses on port 5000

On **macOS**, **AirPlay Receiver** often listens on **port 5000** and returns **403** to normal HTTP traffic. This project defaults the API to **port 5001**.

1. Keep `PORT=5001` in `server/.env`.
2. Confirm the API is yours: [http://localhost:5001/api/health](http://localhost:5001/api/health) should return `{"message":"Server is running."}`.

### Troubleshooting: `500 Internal Server Error` on generate

Common causes:

1. **Missing or invalid `GEMINI_API_KEY`** in `server/.env`.
2. **Model not available** for your key — set `GEMINI_MODEL=gemini-1.5-flash` and restart.
3. **Older parsing issues** — the backend now asks Gemini for JSON with a schema; if it still fails, read the `details` field in the JSON error (and check the server terminal log).

## API Documentation

### Swagger UI (interactive)

With the server running, open [http://localhost:5001/api-docs](http://localhost:5001/api-docs). You can execute requests from the browser the same way you would with FastAPI’s Swagger page.

### Markdown reference (same contract)

### Health check

- **GET** `/api/health`
- Response:

```json
{
  "message": "Server is running."
}
```

### Generate email

- **POST** `/api/generate-email`
- Request body:

```json
{
  "purpose": "Write a leave request email for two days",
  "tone": "Professional",
  "length": "medium"
}
```

- Success response:

```json
{
  "subject": "Leave Request for Two Days",
  "body": "Dear [Manager Name],\n\nI hope you are doing well..."
}
```

- Error response:

```json
{
  "error": "Purpose and tone are required."
}
```

## Prompt Design

(See **[How the LLM flow works](#how-the-llm-flow-works-when-the-user-sends-a-request)** for the full request path.)

Backend creates a structured prompt that includes:

- Purpose
- Tone
- Length
- JSON output rules (subject + body only)

This ensures consistent, parseable AI output for the frontend.

## Deployment

### Frontend (Vercel / Netlify)

- Build command: `npm --prefix client run build`
- Publish directory: `client/dist`
- Environment variable (optional if same domain setup):
  - `VITE_API_URL=https://your-backend-url/api`

### Backend (Render / Railway)

- Root directory: `server`
- Start command: `npm run start`
- Required env vars:
  - `PORT`
  - `CLIENT_URL`
  - `GEMINI_API_KEY`

## Resume Description

Built a full-stack AI Email Generator using React.js, Node.js, Express.js, and Gemini API to generate context-aware professional emails with tone/length customization, copy-to-clipboard, and PDF/TXT export capabilities.
