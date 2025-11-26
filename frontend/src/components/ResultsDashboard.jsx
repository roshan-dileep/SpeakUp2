import React from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function ResultsDashboard({ analysis, reset, palette }) {
  const transcript = analysis.transcript || '';
  const feedbackObj = analysis.feedback || analysis;
  const pace = analysis.pace_over_time || [1, 2, 1, 3, 2];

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
        <div style={styles.sectionTitle}>Transcript</div>
        <p style={styles.feedbackBlock}>{transcript || 'No transcript available.'}</p>
      </div>

      {Array.isArray(feedbackObj.suggestions) ? (
        <>
          <div style={baseCard}>
            <div style={styles.sectionTitle}>GPT Feedback</div>
            <p style={styles.feedbackBlock}>{feedbackObj.feedback || feedbackObj.clarity_feedback || 'No feedback text provided.'}</p>
          </div>

          <div style={baseCard}>
            <div style={styles.sectionTitle}>Suggestions</div>
            <ul style={styles.listMuted}>
              {feedbackObj.suggestions.map((s, i) => <li key={i} style={{ marginBottom: 6 }}>{s}</li>)}
            </ul>
          </div>
        </>
      ) : (
        <div style={baseCard}>
          <div style={styles.sectionTitle}>Feedback</div>
          <p style={styles.feedbackBlock}>{JSON.stringify(feedbackObj)}</p>
        </div>
      )}

      <div style={{ ...baseCard, ...styles.chartCard }}>
        <div style={styles.sectionTitle}>Pace Over Time</div>
        <Line data={data} options={options} style={{ maxHeight: 320 }} />
      </div>
    </section>
  );
}
