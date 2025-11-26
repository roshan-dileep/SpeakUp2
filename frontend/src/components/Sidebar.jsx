import React from 'react';

export default function Sidebar() {
  const container = {
    backgroundColor: '#0f1724',
    color: 'white',
    padding: '26px 18px',
    minHeight: '100vh',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    gap: '18px'
  };

  const logo = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '6px'
  };

  const logoCircle = {
    width: '42px',
    height: '42px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg,#06b6d4,#06b6d4 50%, #22c55e)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    fontSize: '18px'
  };

  const navItem = (active) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 12px',
    borderRadius: '10px',
    cursor: 'pointer',
    backgroundColor: active ? 'rgba(255,255,255,0.06)' : 'transparent',
    color: 'white',
    fontWeight: active ? 600 : 500,
    textDecoration: 'none'
  });

  const footer = {
    marginTop: 'auto',
    fontSize: '0.85rem',
    color: 'rgba(255,255,255,0.7)'
  };

  return (
    <aside style={container}>
      <div style={logo}>
        <div style={logoCircle}>AI</div>
        <div>
          <div style={{ fontWeight: 800, fontSize: '1rem' }}>SpeakUp</div>
          <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.75)' }}>Speech practice made smart</div>
        </div>
      </div>

      <nav>
        <div style={navItem(true)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 12h18" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
          Dashboard
        </div>

        <div style={{ height: 8 }} />

        <a href="#" style={navItem(false)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 5v14" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
          Upload/Record
        </a>

        <div style={{ height: 8 }} />

        <a href="#" style={navItem(false)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2l3 6 6 .5-4.5 3.5L18 20 12 16 6 20l1.5-7.5L3 9.5 9 9 12 2z" stroke="white" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Tips
        </a>
      </nav>

      <div style={{ marginTop: 6 }}>
        <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem', fontWeight: 700 }}>Status</div>
        <div style={{ color: 'rgba(255,255,255,0.6)', marginTop: 6, fontSize: '0.85rem' }}>Ready to analyze</div>
      </div>

      <div style={footer}>
        <div>Roshan Dileep • 2025{new Date().getFullYear()}</div>
      </div>
    </aside>
  );
}
