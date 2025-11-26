import React from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function ResultsDashboard({ analysis, reset }) {
  // support both old analysis schema and new (feedback from GPT)
  const transcript = analysis.transcript || '';
  const feedbackObj = analysis.feedback || analysis; // either analysis.feedback or analysis itself

  // if pace_over_time exists, show chart; else show placeholder
  const pace = analysis.pace_over_time || [1,2,1,3,2];

  const data = {
    labels: Array.from({ length: pace.length }, (_, i) => i + 1),
    datasets: [
      {
        label: 'Words per segment',
        data: pace,
        borderColor: 'rgba(6,182,212,1)',
        fill: false,
        tension: 0.3,
        pointRadius: 3
      }
    ]
  };

  const containerStyle = { textAlign: 'left', marginTop: '6px' };
  const card = {
    background: '#fff', padding: '14px', borderRadius: '10px', boxShadow: '0 8px 24px rgba(12,17,23,0.05)', marginBottom: '14px'
  };
  const heading = { margin: 0, color: '#0f1724' };
  const sub = { marginTop: 6, color: '#475569' };

  return (
    <section style={containerStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: 0, color: '#0f1724' }}>Results</h2>
          <p style={{ margin: 0, color: '#64748b' }}>Transcript & GPT feedback</p>
        </div>
        <div>
          <button onClick={reset} style={{ padding: '8px 12px', borderRadius: '8px', border: 'none', background: '#ef4444', color: 'white', cursor: 'pointer' }}>Analyze Another</button>
        </div>
      </div>

      <div style={card}>
        <p style={{ margin: 0, color: '#0f1724', fontWeight: 700 }}>Transcript</p>
        <p style={{ marginTop: 10, color: '#0f1724' }}>{transcript}</p>
      </div>

      {Array.isArray(feedbackObj.suggestions) ? (
        <>
          <div style={card}>
            <p style={{ margin: 0, color: '#0f1724', fontWeight: 700 }}>GPT Feedback</p>
            <p style={{ marginTop: 10, color: '#475569' }}>{feedbackObj.feedback || feedbackObj.clarity_feedback || 'No feedback text provided.'}</p>
          </div>

          <div style={card}>
            <p style={{ margin: 0, color: '#0f1724', fontWeight: 700 }}>Suggestions</p>
            <ul style={{ marginTop: 10, color: '#475569' }}>
              {feedbackObj.suggestions.map((s, i) => <li key={i} style={{ marginBottom: 6 }}>{s}</li>)}
            </ul>
          </div>
        </>
      ) : (
        <div style={card}>
          <p style={{ margin: 0, color: '#0f1724', fontWeight: 700 }}>Feedback</p>
          <p style={{ marginTop: 10, color: '#475569' }}>{JSON.stringify(feedbackObj)}</p>
        </div>
      )}

      <div style={card}>
        <h3 style={{ marginTop: 0 }}>Pace Over Time</h3>
        <Line data={data} />
      </div>
    </section>
  );
}
