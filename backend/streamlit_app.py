"""Streamlit UI for Mana Resume.

Run from the project root with:
    backend\\venv\\Scripts\\python -m streamlit run backend/streamlit_app.py
"""

import os
import sys
import tempfile
from pathlib import Path

import streamlit as st
from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent
load_dotenv(BACKEND_DIR / ".env")
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from rag_service import ResumeAnalyzer


st.set_page_config(page_title="Mana Resume", page_icon="M", layout="wide")
st.markdown(
    """
    <style>
      .stApp { background: radial-gradient(circle at top, #162447 0%, #090d1a 45%, #03050b 100%); color: #f8fafc; }
      #shooting-stars { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 0; }
      .shooting-star { position: absolute; width: 3px; height: 3px; border-radius: 50%; background: #fff; box-shadow: 0 0 10px 3px #8fd3ff, -130px 0 18px 2px rgba(143,211,255,.65); animation: shoot 7s linear infinite; }
      .shooting-star:nth-child(1) { top: 9%; left: 5%; animation-delay: 0s; }
      .shooting-star:nth-child(2) { top: 26%; left: 28%; animation-delay: 2.1s; animation-duration: 8s; }
      .shooting-star:nth-child(3) { top: 12%; left: 68%; animation-delay: 4.2s; animation-duration: 6.5s; }
      .shooting-star:nth-child(4) { top: 50%; left: 12%; animation-delay: 5.5s; animation-duration: 8.5s; }
      .shooting-star:nth-child(5) { top: 66%; left: 62%; animation-delay: 1s; animation-duration: 7.5s; }
      @keyframes shoot { 0% { opacity: 0; transform: translate(0,0) rotate(-25deg); } 8% { opacity: 1; } 26%,100% { opacity: 0; transform: translate(290px,135px) rotate(-25deg); } }
      .mana-hero { position: relative; z-index: 1; text-align: center; padding: 2.5rem 1rem 2rem; animation: welcome .9s ease-out both; }
      .mana-hero h1 { margin: 0; font-size: clamp(2.7rem,7vw,5rem); letter-spacing: -.06em; color: #fff; }
      .mana-hero h1 span { color: #81d4fa; }
      .mana-hero p { margin: .7rem 0 0; color: #cbd5e1; font-size: 1.1rem; }
      @keyframes welcome { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      .stMainBlockContainer { position: relative; z-index: 1; }
      div[data-testid="stFileUploader"] { background: rgba(15,23,42,.68); border-radius: 16px; padding: .5rem 1rem; backdrop-filter: blur(8px); }
      .stButton > button { border-radius: 999px; padding: .7rem 1.5rem; font-weight: 700; }
      .mana-loader { position: fixed; inset: 0; z-index: 9999; display: flex; flex-direction: column; gap: 1rem; align-items: center; justify-content: center; background: radial-gradient(circle, #172554 0%, #03050b 66%); color: #e0f2fe; text-align: center; }
      .mana-loader-ring { width: 68px; height: 68px; border: 4px solid rgba(129,212,250,.22); border-top-color: #81d4fa; border-right-color: #facc15; border-radius: 50%; animation: spin 1s linear infinite; }
      .mana-loader-name { color: #facc15; font-size: .85rem; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
      .mana-loader-title { font-size: clamp(1.55rem,4vw,2.4rem); font-weight: 800; }
      .mana-loader-copy { color: #cbd5e1; }
      @keyframes spin { to { transform: rotate(360deg); } }
    </style>
    <div id="shooting-stars"><i class="shooting-star"></i><i class="shooting-star"></i><i class="shooting-star"></i><i class="shooting-star"></i><i class="shooting-star"></i></div>
    <section class="mana-hero"><h1>Mana <span>Resume</span></h1><p>Upload a PDF resume for AI-powered feedback and relevant job leads.</p></section>
    """,
    unsafe_allow_html=True,
)


def get_analyzer() -> ResumeAnalyzer:
    if "analyzer" not in st.session_state:
        st.session_state.analyzer = ResumeAnalyzer()
    return st.session_state.analyzer


def save_upload(uploaded_file) -> str:
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as temporary_file:
        temporary_file.write(uploaded_file.getvalue())
        return temporary_file.name


uploaded_file = st.file_uploader("Resume PDF", type=["pdf"], accept_multiple_files=False)

if not os.getenv("GROQ_API_KEY"):
    st.warning("GROQ_API_KEY is not configured. Add it to backend/.env before analyzing a resume.")

if uploaded_file is not None:
    st.success(f"Selected: {uploaded_file.name}")
    if st.button("Analyze resume", type="primary"):
        temporary_path = None
        try:
            temporary_path = save_upload(uploaded_file)
            analyzer = get_analyzer()
            loading_screen = st.empty()
            loading_screen.markdown(
                """<div class='mana-loader'>
                    <div class='mana-loader-ring'></div>
                    <div class='mana-loader-name'>Maneesh D</div>
                    <div class='mana-loader-title'>Analyzing your resume</div>
                    <div class='mana-loader-copy'>Finding skills, strengths, and opportunities...</div>
                </div>""",
                unsafe_allow_html=True,
            )
            with st.spinner("Generating your personalized resume feedback..."):
                analyzer.process_pdf(temporary_path)
                result = analyzer.analyze()

            # Show the results immediately; job search continues with its own
            # small spinner instead of holding the full-screen loader open.
            loading_screen.empty()

            score_column, feedback_column = st.columns([1, 2])
            with score_column:
                st.metric("Resume score", f"{result['score']} / 100")
            with feedback_column:
                st.subheader("Recommended improvements")
                for improvement in result["improvements"]:
                    st.write(f"- {improvement}")

            with st.spinner("Finding matching opportunities..."):
                jobs = analyzer.find_jobs()
            st.subheader("Job leads")
            if jobs:
                for job in jobs:
                    st.write(job)
            else:
                st.info("No job leads are available right now. Your resume analysis is complete.")
        except Exception as exc:
            st.error(f"Unable to analyze this PDF: {exc}")
        finally:
            if temporary_path and os.path.exists(temporary_path):
                os.remove(temporary_path)
