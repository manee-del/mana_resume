import os
import json
from pathlib import Path
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_groq import ChatGroq
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from langchain_community.tools import DuckDuckGoSearchResults
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")

class ResumeAnalyzer:
    def __init__(self):
        self.vectorstore = None
        self.extracted_skills = []

    def get_embeddings(self):
        return HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
        
    def get_llm(self):
        # llama3-8b-8192 was retired by Groq. Allow an override without
        # requiring a code change when providers update their model catalog.
        model_name = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")
        return ChatGroq(model_name=model_name, temperature=0.2)

    def process_pdf(self, pdf_path: str):
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise ValueError("GROQ_API_KEY is missing. Please add your Groq key to backend/.env and restart.")
            
        loader = PyPDFLoader(pdf_path)
        documents = loader.load()
        
        text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
        docs = text_splitter.split_documents(documents)
        
        self.vectorstore = FAISS.from_documents(docs, self.get_embeddings())

    def analyze(self) -> dict:
        if not self.vectorstore:
            raise ValueError("No resume processed yet. Please upload a PDF first.")
        
        retriever = self.vectorstore.as_retriever(search_kwargs={"k": 4})
        
        system_prompt = (
            "You are an expert technical recruiter and resume reviewer. "
            "Analyze the provided resume context and provide a JSON response with exactly two keys: "
            "'score' (an integer out of 100 representing the overall quality of the resume) and "
            "'improvements' (a list of 3-5 specific, actionable bullet points to improve the resume). "
            "Output ONLY valid JSON. "
            "\n\nContext:\n{context}"
        )
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", system_prompt),
            ("human", "Analyze my resume.")
        ])
        
        def format_docs(docs):
            return "\n\n".join(doc.page_content for doc in docs)
        
        qa_chain = (
            {"context": retriever | format_docs}
            | prompt
            | self.get_llm()
            | StrOutputParser()
        )
        
        # The retriever expects a text query. Passing an empty dict causes the
        # FAISS search layer to call `.replace()` on a dict during PDF analysis.
        answer = qa_chain.invoke("Review this resume and identify its strengths and weaknesses.")
        
        # Clean up possible markdown code blocks around JSON
        answer = answer.strip()
        if answer.startswith("```json"):
            answer = answer[7:]
        if answer.endswith("```"):
            answer = answer[:-3]
            
        try:
            result = json.loads(answer)
        except json.JSONDecodeError:
            # Fallback if LLM fails to output valid JSON
            result = {
                "score": 75,
                "improvements": ["Could not parse LLM output. Please ensure API is returning JSON.", str(answer)[:100]]
            }
            
        # Extract skills for job search (simple query)
        skills_prompt = ChatPromptTemplate.from_messages([
            ("system", "List the top 5 technical skills found in this context as a comma-separated string. Context:\n{context}"),
            ("human", "What are my main skills?")
        ])
        skills_chain = (
            {"context": retriever | format_docs}
            | skills_prompt
            | self.get_llm()
            | StrOutputParser()
        )
        skills_res = skills_chain.invoke("Identify the candidate's main technical skills.")
        self.extracted_skills = [s.strip() for s in skills_res.split(",")]
        
        return result

    def find_jobs(self) -> list:
        if not self.extracted_skills:
            if not self.vectorstore:
                 raise ValueError("No resume processed yet.")
            # Default fallback
            self.extracted_skills = ["Software Engineer"]
            
        try:
            search = DuckDuckGoSearchResults()
            query = f"remote jobs software developer {', '.join(self.extracted_skills[:3])}"
            results = search.run(query)
            # The DuckDuckGo tool returns a string of results, let's parse it roughly
            # Format is typically: [snippet: ..., title: ..., link: ...], ...
            # For simplicity, we just return the raw string as a list of 1 item for now,
            # or try to parse if we can.
            
            # Since DuckDuckGoSearchResults string can be messy, let's just ask LLM to format it.
            # Actually, to keep it simple, we'll return strings.
            return [results]
        except Exception as e:
            return []
