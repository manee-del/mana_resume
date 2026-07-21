import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

const UploadSection = ({ onUpload, isUploading }) => {
  const onDrop = useCallback(acceptedFiles => {
    if (acceptedFiles.length > 0) {
      onUpload(acceptedFiles[0]);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1
  });

  return (
    <div className="glass-panel animate-fade-in" style={{ textAlign: 'center', cursor: 'pointer', border: isDragActive ? '2px dashed var(--primary-color)' : '1px solid var(--card-border)' }}>
      <div {...getRootProps()} style={{ padding: '40px 20px' }}>
        <input {...getInputProps()} />
        
        {isUploading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <div className="loader" style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid var(--card-border)', borderTopColor: 'var(--primary-color)', animation: 'spin 1s linear infinite' }}></div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Analyzing Resume...</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--primary-color)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            <h2 style={{ color: 'var(--text-primary)', fontSize: '1.5rem', fontWeight: '600' }}>
              {isDragActive ? "Drop your resume here" : "Upload your Resume"}
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>Drag & drop your PDF file here, or click to browse</p>
            <button style={{
              background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))',
              color: 'white',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '8px',
              fontSize: '1rem',
              fontWeight: '600',
              cursor: 'pointer',
              marginTop: '8px',
              boxShadow: '0 4px 14px 0 rgba(99, 102, 241, 0.39)'
            }}>
              Select PDF
            </button>
          </div>
        )}
      </div>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default UploadSection;
