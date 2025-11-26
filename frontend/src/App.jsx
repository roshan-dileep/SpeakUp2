import React, { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import UploadForm from './components/UploadForm';
import ResultsDashboard from './components/ResultsDashboard';
import PracticeHub from './components/PracticeHub';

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
  const [activePage, setActivePage] = useState('dashboard');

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

  const pageMeta = {
    dashboard: {
      eyebrow: 'Overview',
      title: 'AI Speech Coach',
      subtitle: 'See your latest results and jump into your next practice session.'
    },
    upload: {
      eyebrow: 'Capture audio',
      title: 'Upload or Record',
      subtitle: 'Send a recording for analysis, then review it from the dashboard.'
    },
    practice: {
      eyebrow: 'Guided improvement',
      title: 'Practice Hub',
      subtitle: 'Work through a plan, track status, and set the context for better feedback.'
    }
  };

  const renderPage = () => {
    if (activePage === 'upload') {
      return <UploadForm setAnalysis={(data) => { setAnalysis(data); setActivePage('dashboard'); }} palette={palette} />;
    }

    if (activePage === 'practice') {
      return <PracticeHub palette={palette} onStartUpload={() => setActivePage('upload')} analysis={analysis} />;
    }

    return analysis
      ? <ResultsDashboard analysis={analysis} reset={() => { setAnalysis(null); setActivePage('upload'); }} palette={palette} />
      : <DashboardOverview palette={palette} onNavigateUpload={() => setActivePage('upload')} />;
  };

  const currentPage = pageMeta[activePage];

  return (
    <div style={responsiveShellStyle}>
      <Sidebar palette={palette} activePage={activePage} onNavigate={setActivePage} />
      <main style={styles.mainContent}>
        <header style={responsiveHeaderStyle}>
          <div>
            <p style={styles.eyebrow}>{currentPage.eyebrow}</p>
            <h1 style={styles.title}>{currentPage.title}</h1>
            <p style={styles.subtitle}>{currentPage.subtitle}</p>
          </div>
          <div style={responsiveStatusChip}>{analysis ? 'Latest analysis ready' : 'Ready to analyze'}</div>
        </header>

        {renderPage()}
      </main>
    </div>
  );
}

function DashboardOverview({ palette, onNavigateUpload }) {
  const baseCard = {
    background: palette.card,
    border: `1px solid ${palette.border}`,
    borderRadius: 16,
    padding: '18px 20px',
    boxShadow: palette.shadow,
    backdropFilter: 'blur(16px)'
  };

  const styles = {
    sectionTitle: {
      margin: '0 0 6px',
      fontSize: '1.1rem',
      letterSpacing: '-0.01em'
    },
    sectionSub: {
      margin: 0,
      color: palette.muted
    },
    overviewGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
      gap: 16
    },
    button: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '12px 16px',
      borderRadius: 12,
      border: `1px solid ${palette.border}`,
      background: 'linear-gradient(135deg, #22d3ee, #818cf8)',
      color: '#0b1020',
      fontWeight: 800,
      cursor: 'pointer',
      boxShadow: '0 10px 25px rgba(34, 211, 238, 0.35)'
    },
    mutedButton: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '10px 12px',
      borderRadius: 12,
      border: `1px solid ${palette.border}`,
      background: 'rgba(255,255,255,0.03)',
      color: palette.text,
      fontWeight: 700
    },
    pill: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      padding: '8px 12px',
      borderRadius: 999,
      background: 'rgba(34, 211, 238, 0.12)',
      border: `1px solid ${palette.border}`,
      color: '#e0f2fe'
    }
  };

  return (
    <section style={styles.overviewGrid}>
      <div style={{ ...baseCard, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={styles.sectionTitle}>Your dashboard is clear</div>
        <p style={styles.sectionSub}>Upload or record new audio to populate transcripts and feedback insights.</p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button style={styles.button} onClick={onNavigateUpload}>Start an upload</button>
          <div style={styles.pill}>Voice engine online</div>
        </div>
      </div>

      <div style={{ ...baseCard, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={styles.sectionTitle}>Recent goals</div>
        <p style={styles.sectionSub}>Set a focus area before sending your next clip so feedback targets the right moments.</p>
        <ul style={{ ...styles.sectionSub, paddingLeft: 18, margin: 0 }}>
          <li>Keep intros under 15 seconds.</li>
          <li>Pause for two beats before each key point.</li>
          <li>Reduce filler words under 3 per minute.</li>
        </ul>
        <span style={styles.mutedButton}>Update goals in Practice Hub →</span>
      </div>

      <div style={{ ...baseCard, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={styles.sectionTitle}>Routing</div>
        <p style={styles.sectionSub}>Use the sidebar to jump between upload, practice guidance, and past analyses.</p>
        <div style={{ ...styles.mutedButton, justifyContent: 'space-between' }}>
          <span>Upload / Record</span>
          <span role="img" aria-label="arrow">➡️</span>
        </div>
        <div style={{ ...styles.mutedButton, justifyContent: 'space-between' }}>
          <span>Practice Hub</span>
          <span role="img" aria-label="spark">✨</span>
        </div>
      </div>
    </section>
  );
}
