# Mana Resume

Mana Resume is an AI-powered resume analyzer. A user uploads a PDF resume and receives a resume-quality score, tailored improvement suggestions, extracted technical skills, and optional job leads. The primary interface is a Streamlit web application; a React + FastAPI interface is also available for development.

## Features

- Upload and validate PDF resumes.
- Extract text from every PDF page.
- Split resume content into semantic chunks and index them in FAISS.
- Retrieve relevant resume sections with RAG before asking the LLM for feedback.
- Generate a score out of 100 and actionable resume improvements.
- Identify technical skills for the job-search query.
- Search for remote job leads using the extracted skills.
- Show a responsive Streamlit interface with a branded loading screen and shooting-star animation.

## Architecture

```mermaid
flowchart TD
    U[User] --> UI[Streamlit: Mana Resume]
    UI -->|PDF upload| P[Temporary PDF file]
    P --> L[PyPDFLoader]
    L --> S[Recursive text splitter]
    S --> E[SentenceTransformer embeddings]
    E --> V[FAISS vector store]
    V --> R[RAG retriever]
    R --> A[Resume-analysis prompt]
    R --> K[Skill-extraction prompt]
    A --> G[Groq LLM: llama-3.1-8b-instant]
    K --> G
    G --> O[Score and improvements]
    K --> J[Job-search query]
    J --> D[DDGS search]
    O --> UI
    D --> UI
```

## How it works

1. The user uploads a PDF from the Streamlit UI.
2. The application writes the upload to a temporary file and reads it with `PyPDFLoader`.
3. `RecursiveCharacterTextSplitter` breaks the resume into overlapping chunks so relevant information is retained around each section boundary.
4. The chunks are converted into vector embeddings using `all-MiniLM-L6-v2` and stored in an in-memory FAISS vector store.
5. For each task, the RAG retriever finds the most relevant resume chunks.
6. A carefully scoped recruiter prompt asks Groq's LLM for a structured JSON response containing the resume score and 3–5 actionable improvements.
7. A second prompt extracts the candidate's core technical skills.
8. Those skills form an optional remote-job search query, and the results are displayed with the analysis.
9. The temporary PDF is removed after processing; the resume is not saved to the repository or a database.

## AI concepts used

| Concept | Implementation |
| --- | --- |
| LLM | Groq through LangChain's `ChatGroq` integration. |
| Prompt engineering | Dedicated recruiter-analysis and skill-extraction prompts constrain the output and use resume context. |
| RAG | Resume chunks are embedded, stored in FAISS, then retrieved as context for each LLM task. |
| Workflow | The application orchestrates extraction → chunking → embedding → retrieval → analysis → skill extraction → job search. |
| External tool | DDGS provides the job-search capability using the extracted skills. |

### Agentic workflow extension

The current implementation is an orchestrated RAG workflow, not a multi-agent system. To turn it into a full agentic workflow, add LangGraph nodes after retrieval:

```text
Resume context → Resume Reviewer Agent → Skills Gap Agent → Project Recommender Agent
                                               ↓
                                        Job Matching Agent
                                               ↓
                                         Report Synthesizer
```

This would add role-specific project ideas, technology learning plans, ATS keyword checks, and a final synthesized report. The current code already has a natural boundary for these nodes in `backend/rag_service.py`.

## Project structure

```text
final_cap/
├── backend/
│   ├── streamlit_app.py    # Main Mana Resume user interface
│   ├── rag_service.py      # PDF, RAG, LLM, and job-search workflow
│   ├── main.py             # Optional FastAPI endpoints
│   ├── requirements.txt    # Python dependencies
│   └── .env.example        # Safe configuration template
├── frontend/               # Optional React/Vite interface
├── .streamlit/config.toml  # Streamlit configuration
└── README.md
```

## Setup and run

### 1. Create the configuration file

Copy `backend/.env.example` to `backend/.env`, then add your Groq API key:

```env
GROQ_API_KEY=your_groq_api_key_here
# Optional
GROQ_MODEL=llama-3.1-8b-instant
```

Never commit `backend/.env`. It is excluded by `.gitignore`.

### 2. Install dependencies

From the project root:

```powershell
python -m venv backend\venv
backend\venv\Scripts\python -m pip install -r backend\requirements.txt
```

### 3. Run the Streamlit application

```powershell
backend\venv\Scripts\python -m streamlit run backend\streamlit_app.py
```

Open the URL printed by Streamlit, usually `http://localhost:8501`.

The embedding model is downloaded on first use, so the first analysis may take longer and requires internet access. Later analyses reuse the locally cached model.

## Optional React + FastAPI interface

Start the backend and frontend in separate terminals:

```powershell
backend\venv\Scripts\python -m uvicorn main:app --app-dir backend --reload
```

```powershell
cd frontend
npm install
npm run dev
```

Vite forwards `/api` requests to FastAPI on port 8000, avoiding browser cross-origin upload errors.

## API endpoints

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/upload` | `POST` | Uploads and indexes a PDF resume. |
| `/analyze` | `GET` | Returns the resume score and improvements. |
| `/jobs` | `GET` | Returns job-search results based on extracted skills. |

## Limitations

- Only text-based PDF resumes are supported; scanned-image PDFs require OCR, which is not included yet.
- Job-search availability depends on the external search service.
- The vector store is held in memory and is reset whenever the application restarts.
- The current workflow does not yet implement the proposed multi-agent LangGraph extension.
