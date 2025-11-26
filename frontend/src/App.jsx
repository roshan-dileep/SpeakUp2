import React, { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import UploadForm from './components/UploadForm';
import ResultsDashboard from './components/ResultsDashboard';

export default function App() {
  useEffect(() => {
    // global body reset
    document.body.style.margin = '0';
    document.body.style.backgroundColor = '#f6f9fc';
    document.body.style.fontFamily = `"Inter", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial`;
    document.body.style.webkitFontSmoothing = 'antialiased';
  }, []);

  const [analysis, setAnalysis] = useState(null);

  const layout = {
    display: 'grid',
    gridTemplateColumns: '260px 1fr',
    minHeight: '100vh',
    gap: '0'
  };

  const mainArea = {
    padding: '28px',
    boxSizing: 'border-box',
    overflowY: 'auto'
  };

  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '18px'
  };

  const pageTitle = { margin: 0, fontSize: '1.3rem', color: '#0f1724', fontWeight: 700 };
  const pageSubtitle = { margin: 0, fontSize: '0.94rem', color: '#64748b' };

  return (
    <div style={layout}>
      <Sidebar />
      <main style={mainArea}>
        <div style={headerStyle}>
          <div>
            <h2 style={pageTitle}>AI Speech Coach</h2>
            <p style={pageSubtitle}>Upload or record — get instant, GPT-powered feedback.</p>
          </div>
        </div>

        {/* Main content: if analysis exists show results, else show upload form */}
        {!analysis ? (
          <UploadForm setAnalysis={setAnalysis} />
        ) : (
          <ResultsDashboard analysis={analysis} reset={() => setAnalysis(null)} />
        )}
      </main>
    </div>
  );
}
