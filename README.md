# WorkSphere — Beginner-friendly MVP starter

This is a **working starter/MVP**, not a completed production submission for all 15 assessments.
It gives you a real project/task dashboard, persistent SQLite storage, an Express REST API,
and a small FastAPI service for a deterministic project summary. The brief asks for Next.js,
Express, PostgreSQL, FastAPI, tests, deployment and evidence; this starter covers only a
small, honest subset so you can run and understand it first.

## Included
- Next.js frontend (project and task dashboard)
- Express API with project/task CRUD endpoints
- SQLite persistence for easy local setup (replace with PostgreSQL for the assessment)
- FastAPI analytics endpoint (rule-based demo; not an LLM)
- Basic validation and health endpoints
- Documentation and an assessment status matrix

## Requirements
- Node.js 20 or newer
- Python 3.10+
- Windows 10/11

## 1. Start the Express API
Open PowerShell in this folder:

```powershell
cd backend
npm install
npm run dev
```
API: http://localhost:4000
Health: http://localhost:4000/health

## 2. Start the Next.js frontend
Open a **second** PowerShell window:

```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:3000

## 3. Start the Python analytics service (optional)
Open a **third** PowerShell window:

```powershell
cd ai-service
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Docs: http://localhost:8000/docs

The frontend uses `http://localhost:4000` by default. Configure `NEXT_PUBLIC_API_URL`
if your API runs elsewhere.

## Important limitations
- No real authentication, multi-tenant isolation, file storage, email/calendar integrations,
  Redis queues, vector database/RAG, LLM agent, Docker deployment, CI/CD, or production monitoring.
- SQLite is used only to make local setup simple; the assessment brief specifies PostgreSQL.
- The AI service returns a deterministic rule-based summary, not a generative AI answer.
- Do not claim the unimplemented assessment items are complete. See `docs/ASSESSMENT_STATUS.md`.

## Suggested first demo
1. Open the dashboard.
2. Create a project.
3. Add a task to that project.
4. Change task status.
5. Show the project summary endpoint in FastAPI Swagger docs.

## GitHub upload
Create a **public** GitHub repository named `worksphere-project-1`. In this folder run:

```powershell
git init
git add .
git commit -m "Initial WorkSphere MVP"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/worksphere-project-1.git
git push -u origin main
```
Replace `YOUR-USERNAME` with your GitHub username. Never upload passwords, API keys, or `.env` files.


## Run tests
Backend:
```powershell
cd backend
npm install
npm test
```
Python:
```powershell
cd ai-service
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
pytest -q
```

## Optional Docker local demo
Install Docker Desktop, start it, then from the project root:
```powershell
docker compose up --build
```
Open frontend at http://localhost:3000, API at http://localhost:4000, FastAPI docs at http://localhost:8000/docs.
The Docker setup is for local demonstration only, not production deployment.

## API references
- OpenAPI file: `docs/openapi.yaml`
- Postman collection: `docs/POSTMAN_COLLECTION.json`
- Actual MVP ER diagram: `docs/ER_DIAGRAM.md`
- Honest assessment matrix: `docs/ASSESSMENT_STATUS.md`
- Limitations: `docs/KNOWN_LIMITATIONS.md`
