import React, { useMemo, useState } from 'react';

export default function PracticeHub({ palette, onStartUpload, analysis }) {
  const [plan, setPlan] = useState([
    { id: 'breath', label: 'Warm up breathing for 60 seconds', done: false },
    { id: 'filler', label: 'Run a 60s clip focusing on reducing fillers', done: false },
    { id: 'pacing', label: 'Pace intro under 15 seconds', done: false }
  ]);
  const [focusNote, setFocusNote] = useState('Use confident tone and slow down transitions.');
  const [timebox, setTimebox] = useState('10 minutes of practice today');

  const latestTakeaway = useMemo(() => {
    if (!analysis) return 'No analysis yet—upload a clip to generate targeted guidance.';
    const summary = analysis.feedback?.feedback || analysis.feedback?.clarity_feedback || 'Speech processed. Review combined feedback on the dashboard.';
    return `${summary} Use the checklist below to rehearse the suggested fixes.`;
  }, [analysis]);

  const toggleItem = (id) => {
    setPlan((items) => items.map(item => item.id === id ? { ...item, done: !item.done } : item));
  };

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
    hubGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
      gap: 16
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
    checklistItem: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '8px 10px',
      borderRadius: 12,
      background: 'rgba(255,255,255,0.03)',
      border: `1px solid ${palette.border}`,
      marginBottom: 8
    },
    textarea: {
      width: '100%',
      minHeight: 80,
      borderRadius: 12,
      border: `1px solid ${palette.border}`,
      background: 'rgba(255,255,255,0.03)',
      color: palette.text,
      padding: 12,
      fontFamily: 'inherit'
    }
  };

  return (
    <section style={styles.hubGrid}>
      <div style={{ ...baseCard, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={styles.sectionTitle}>Practice status</div>
        <p style={styles.sectionSub}>{latestTakeaway}</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div style={styles.pill}>Voice engine online</div>
          <div style={styles.pill}>{analysis ? 'Last analysis saved' : 'Awaiting first upload'}</div>
        </div>
        <button style={styles.button} onClick={onStartUpload}>Upload a new clip</button>
      </div>

      <div style={{ ...baseCard, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={styles.sectionTitle}>Checklist</div>
        <p style={styles.sectionSub}>Mark off the prep steps you complete before sending your next take.</p>
        {plan.map(item => (
          <label key={item.id} style={styles.checklistItem}>
            <input type="checkbox" checked={item.done} onChange={() => toggleItem(item.id)} />
            <span style={{ textDecoration: item.done ? 'line-through' : 'none' }}>{item.label}</span>
          </label>
        ))}
      </div>

      <div style={{ ...baseCard, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={styles.sectionTitle}>Focus area</div>
        <p style={styles.sectionSub}>Tell GPT what to target so it quotes the right parts of your transcript.</p>
        <textarea
          style={styles.textarea}
          value={focusNote}
          onChange={(e) => setFocusNote(e.target.value)}
          placeholder="e.g., Call out my transitions between topics and moments where I overuse filler words."
        />
        <div style={{ ...styles.sectionSub, fontSize: '0.9rem' }}>Saved locally for this session.</div>
      </div>

      <div style={{ ...baseCard, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={styles.sectionTitle}>Practice timer</div>
        <p style={styles.sectionSub}>Set a timebox so you can squeeze in a focused run-through.</p>
        <input
          type="text"
          style={{ ...styles.textarea, minHeight: 44 }}
          value={timebox}
          onChange={(e) => setTimebox(e.target.value)}
        />
        <div style={styles.sectionSub}>Next: record one clip that fits this timebox, then upload it for review.</div>
      </div>
    </section>
  );
}
