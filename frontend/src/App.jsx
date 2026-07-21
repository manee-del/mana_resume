import React, { useState } from 'react';
import axios from 'axios';
import UploadSection from './components/UploadSection';
import ScoreSection from './components/ScoreSection';
import ImprovementsSection from './components/ImprovementsSection';
import JobsSection from './components/JobsSection';

function App() {
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState(null);

  const handleUpload = async (file) => {
    setIsUploading(true);
    setError(null);
    setAnalysisResult(null);
    setJobs([]);

    const formData = new FormData();
    formData.append('file', file);

    try {
      // 1. Upload
      await axios.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setIsUploading(false);
      setIsAnalyzing(true);

      // 2. Analyze
      const analyzeRes = await axios.get('/api/analyze');
      setAnalysisResult(analyzeRes.data);

      // 3. Find Jobs
      const jobsRes = await axios.get('/api/jobs');
      setJobs(jobsRes.data.jobs || []);

    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || err.message || "An error occurred");
    } finally {
      setIsUploading(false);
      setIsAnalyzing(false);
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '40px 20px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Header */}
      <header style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h1 style={{ 
          fontSize: '3rem', 
          fontWeight: '800', 
          background: 'linear-gradient(to right, var(--primary-color), var(--secondary-color))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '16px'
        }}>
          Resume Analyzer
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>
          AI-powered resume insights and tailored market opportunities
        </p>
      </header>

      {/* Main Content */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '32px' }}>
        
        {/* Top: Upload */}
        <UploadSection onUpload={handleUpload} isUploading={isUploading} />

        {error && (
          <div style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: '8px', color: '#fca5a5' }}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Results */}
        {(analysisResult || isAnalyzing) && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
            
            {/* Left: Score & Improvements */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <ScoreSection score={analysisResult?.score || 0} />
              <ImprovementsSection improvements={analysisResult?.improvements || []} />
            </div>
            
            {/* Right: Jobs */}
            <div>
              <JobsSection jobs={jobs} isLoading={isAnalyzing && !jobs.length} />
            </div>

          </div>
        )}

      </div>
    </div>
  );
}

export default App;
