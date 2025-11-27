import React from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function ResultsDashboard({ analysis, reset, palette }) {
  const transcript = analysis.transcript || '';
  const feedbackObj = analysis.feedback || analysis;
  const pace = analysis.pace_over_time || [1, 2, 1, 3, 2];
  const context = analysis.context || {};
  const references = analysis.reference_speeches || [];

  const sentences = transcript
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(Boolean);

  const baseFeedback = feedbackObj.feedback || feedbackObj.clarity_feedback || 'Transcript processed. Review the highlighted excerpts below.';
  const suggestions = Array.isArray(feedbackObj.suggestions) ? feedbackObj.suggestions : [];
  const referenceNotes = Array.isArray(feedbackObj.reference_notes) ? feedbackObj.reference_notes : [];
  const metrics = feedbackObj.metrics || {};

  const excerptTargets = sentences.length
    ? [0, Math.floor(sentences.length / 2), sentences.length - 1]
    : [];

  const feedbackEntries = (suggestions.length ? suggestions : ['Review pacing consistency.', 'Check articulation on key points.', 'Call out filler words explicitly.']).map((suggestion, idx) => {
    const sentenceIndex = excerptTargets[idx % Math.max(excerptTargets.length, 1)] ?? 0;
    const excerpt = sentences[sentenceIndex] || transcript.slice(0, 140) || 'No transcript available to quote yet.';
    const label = ['Opening', 'Middle', 'Closing'][idx % 3] || 'Spotlight';
    return { label, suggestion, excerpt };
  });

  const data = {
    labels: Array.from({ length: pace.length }, (_, i) => i + 1),
    datasets: [
      {
        label: 'Words per segment',
        data: pace,
        borderColor: '#22d3ee',
        backgroundColor: 'rgba(34, 211, 238, 0.12)',
        fill: true,
        tension: 0.35,
        pointRadius: 3
      }
    ]
  };

  const options = {
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#9ea7c6' } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#9ea7c6' } }
    }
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
    buttonRow: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 10,
      alignItems: 'center',
      marginTop: 12
    },
    button: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '12px 16px',
      borderRadius: 12,
      border: `1px solid ${palette.border}`,
      background: 'rgba(255,255,255,0.04)',
      color: palette.text,
      fontWeight: 700,
      cursor: 'pointer'
    },
    resultsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
      gap: 16
    },
    feedbackBlock: {
      marginTop: 12,
      color: palette.muted,
      lineHeight: 1.6
    },
    listMuted: {
      color: palette.muted,
      paddingLeft: 18,
      margin: 0
    },
    chartCard: {
      gridColumn: '1 / -1'
    }
  };

  return (
    <section style={styles.resultsGrid}>
      <div style={baseCard}>
        <div style={styles.sectionTitle}>Results</div>
        <p style={styles.sectionSub}>Transcript & GPT feedback</p>
        <div style={styles.buttonRow}>
          <button style={styles.button} onClick={reset}>Analyze Another</button>
        </div>
      </div>

      <div style={baseCard}>
        <div style={styles.sectionTitle}>Speech setup</div>
        <p style={styles.sectionSub}>The AI tailored guidance to this audience and speech type.</p>
        <ul style={styles.listMuted}>
          <li><strong>Type:</strong> {context.speech_type || '—'}</li>
          <li><strong>Audience:</strong> {context.audience || '—'}</li>
          <li><strong>Tone:</strong> {context.tone || '—'}</li>
          <li><strong>Objective:</strong> {context.objective || '—'}</li>
        </ul>
        {Object.keys(metrics).length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10, marginTop: 10 }}>
            {['clarity', 'pacing', 'audience_alignment'].map((key) => (
              <div key={key} style={{ border: `1px solid ${palette.border}`, borderRadius: 12, padding: 10, background: 'rgba(255,255,255,0.03)' }}>
                <div style={{ color: palette.muted, textTransform: 'capitalize' }}>{key.replace('_', ' ')}</div>
                <div style={{ fontWeight: 800, fontSize: '1.2rem' }}>{metrics[key] ?? '—'}/10</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={baseCard}>
        <div style={styles.sectionTitle}>Transcript</div>
        <p style={styles.feedbackBlock}>{transcript || 'No transcript available.'}</p>
      </div>

      <div style={{ ...baseCard, gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={styles.sectionTitle}>GPT Feedback & targeted quotes</div>
        <p style={styles.sectionSub}>{baseFeedback}</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          {feedbackEntries.map((entry, idx) => (
            <div key={idx} style={{ border: `1px solid ${palette.border}`, borderRadius: 14, padding: 12, background: 'rgba(255,255,255,0.03)' }}>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>{entry.label}</div>
              <div style={{ fontStyle: 'italic', color: palette.muted, marginBottom: 8 }}>
                “{entry.excerpt}”
              </div>
              <div style={{ color: palette.text }}>{entry.suggestion}</div>
            </div>
          ))}
        </div>
        {referenceNotes.length > 0 && (
          <div style={{ marginTop: 8 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Reference anchors</div>
            <ul style={styles.listMuted}>
              {referenceNotes.map((note, idx) => <li key={idx}>{note}</li>)}
            </ul>
          </div>
        )}
      </div>

      {references.length > 0 && (
        <div style={{ ...baseCard, gridColumn: 'span 2', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          <div style={{ gridColumn: '1 / -1', ...styles.sectionTitle }}>Reference speeches consulted</div>
          {references.map((ref, idx) => (
            <div key={idx} style={{ border: `1px solid ${palette.border}`, borderRadius: 14, padding: 12, background: 'rgba(255,255,255,0.03)', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontWeight: 800 }}>{ref.title}</div>
              <div style={styles.sectionSub}>{ref.speaker} • {ref.year}</div>
              <div style={styles.sectionSub}>Audience: {ref.audience}</div>
              <div style={{ color: palette.text, fontStyle: 'italic' }}>“{ref.excerpt}”</div>
              <div style={styles.sectionSub}>Themes: {ref.themes.join(', ')}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ ...baseCard, ...styles.chartCard }}>
        <div style={styles.sectionTitle}>Pace Over Time</div>
        <Line data={data} options={options} style={{ maxHeight: 320 }} />
      </div>
    </section>
  );
}
