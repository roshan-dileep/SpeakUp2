import React, { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import UploadForm from './components/UploadForm';
import ResultsDashboard from './components/ResultsDashboard';

const palette = {
  bg: '#0b1020',
  card: 'rgba(19, 25, 45, 0.7)',
  panel: 'rgba(19, 25, 45, 0.9)',
  muted: '#9ea7c6',
  text: '#e7ecf5',
  accent: '#7dd3fc',
  accent2: '#a78bfa',
  border: 'rgba(255, 255, 255, 0.08)',
  shadow: '0 20px 60px rgba(4, 6, 15, 0.55)'
};

const styles = {
  appShell: {
    display: 'grid',
    gridTemplateColumns: '280px 1fr',
    minHeight: '100vh',
    background: 'linear-gradient(120deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01))'
  },
  mainContent: {
    padding: '32px 40px 48px',
    position: 'relative',
    overflow: 'hidden'
  },
  pageHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 24,
    padding: '18px 22px',
    background: palette.card,
    border: `1px solid ${palette.border}`,
    borderRadius: 16,
    boxShadow: palette.shadow,
    backdropFilter: 'blur(18px)',
    marginBottom: 26
  },
  eyebrow: {
    margin: 0,
    color: palette.accent,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    fontSize: '0.8rem'
  },
  title: {
    margin: '4px 0 8px',
    fontSize: '1.8rem',
    letterSpacing: '-0.01em'
  },
  subtitle: {
    margin: 0,
    color: palette.muted,
    maxWidth: 820,
    fontSize: '1rem'
  },
  statusChip: {
    alignSelf: 'center',
    padding: '10px 16px',
    borderRadius: 999,
    border: '1px solid rgba(125, 211, 252, 0.4)',
    background: 'linear-gradient(135deg, rgba(125, 211, 252, 0.18), rgba(167, 139, 250, 0.18))',
    boxShadow: '0 10px 30px rgba(125, 211, 252, 0.2)',
    fontWeight: 700,
    color: '#e0f2fe'
  },
  layoutResponsive: {
    display: 'flex',
    flexDirection: 'column'
  }
};

export default function App() {
  const [analysis, setAnalysis] = useState(null);
  const [viewportWidth, setViewportWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  useEffect(() => {
    const body = document.body;
    const prevBodyStyle = body.getAttribute('style');
    const root = document.getElementById('root');
    const prevRootStyle = root?.getAttribute('style');

    body.style.margin = '0';
    body.style.minHeight = '100vh';
    body.style.background = `radial-gradient(circle at 20% 20%, rgba(124, 58, 237, 0.14), transparent 28%), radial-gradient(circle at 80% 0%, rgba(14, 165, 233, 0.12), transparent 25%), radial-gradient(circle at 40% 70%, rgba(34, 197, 94, 0.08), transparent 30%), ${palette.bg}`;
    body.style.color = palette.text;
    body.style.fontFamily = '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif';
    body.style.WebkitFontSmoothing = 'antialiased';

    if (root) {
      root.style.minHeight = '100vh';
    }

    return () => {
      if (prevBodyStyle !== null) {
        body.setAttribute('style', prevBodyStyle);
      } else {
        body.removeAttribute('style');
      }
      if (root) {
        if (prevRootStyle !== null) {
          root.setAttribute('style', prevRootStyle);
        } else {
          root.removeAttribute('style');
        }
      }
    };
  }, []);

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const responsiveShellStyle = viewportWidth <= 960
    ? { ...styles.appShell, gridTemplateColumns: '1fr' }
    : styles.appShell;

  const responsiveHeaderStyle = viewportWidth <= 960
    ? { ...styles.pageHeader, flexDirection: 'column' }
    : styles.pageHeader;

  const responsiveStatusChip = viewportWidth <= 960
    ? { ...styles.statusChip, alignSelf: 'flex-start' }
    : styles.statusChip;

  return (
    <div style={responsiveShellStyle}>
      <Sidebar palette={palette} />
      <main style={styles.mainContent}>
        <header style={responsiveHeaderStyle}>
          <div>
            <p style={styles.eyebrow}>Powered by GPT feedback</p>
            <h1 style={styles.title}>AI Speech Coach</h1>
            <p style={styles.subtitle}>Upload or record, then get actionable insights on your delivery, clarity, and pacing.</p>
          </div>
          <div style={responsiveStatusChip}>Ready to analyze</div>
        </header>

        {!analysis ? (
          <UploadForm setAnalysis={setAnalysis} palette={palette} />
        ) : (
          <ResultsDashboard analysis={analysis} reset={() => setAnalysis(null)} palette={palette} />
        )}
      </main>
    </div>
  );
}
