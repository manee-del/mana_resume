# Resume Analyzer

The project now supports a single-process Streamlit interface, so browser uploads no longer depend on a separate React-to-FastAPI connection.

## Run with Streamlit

From the project root, create/activate a Python environment and install the backend requirements:

```powershell
backend\venv\Scripts\python -m pip install -r backend\requirements.txt
backend\venv\Scripts\python -m streamlit run backend\streamlit_app.py
```

Open the local address Streamlit prints (normally `http://localhost:8501`). Set `GROQ_API_KEY` in `backend\.env` before uploading a resume. The project disables Streamlit's source watcher because it triggers irrelevant optional `torchvision` warnings from the text-embedding dependency.

The default Groq model is `llama-3.1-8b-instant`. To use another supported Groq model, add `GROQ_MODEL=<model-id>` to `backend\.env`.

## Run the React interface (optional)

Start the API and frontend in separate terminals:

```powershell
backend\venv\Scripts\python -m uvicorn main:app --app-dir backend --reload
cd frontend
npm run dev
```

The Vite development server forwards `/api` calls to FastAPI on port 8000, which prevents the browser-side connection error caused by hard-coded cross-origin URLs.
