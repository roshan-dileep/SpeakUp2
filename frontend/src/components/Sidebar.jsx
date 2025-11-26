import React from 'react';

export default function Sidebar({ palette }) {
  const styles = {
    sidebar: {
      background: 'linear-gradient(180deg, rgba(21, 30, 56, 0.9), rgba(15, 20, 38, 0.96))',
      borderRight: `1px solid ${palette.border}`,
      padding: '28px 22px',
      display: 'flex',
      flexDirection: 'column',
      gap: 20,
      position: 'relative',
      overflow: 'hidden',
      boxShadow: palette.shadow
    },
    sidebarOverlay: {
      content: "''",
      position: 'absolute',
      inset: 0,
      background: 'radial-gradient(circle at 20% 20%, rgba(125, 211, 252, 0.18), transparent 38%)',
      pointerEvents: 'none'
    },
    sidebarContent: {
      position: 'relative',
      zIndex: 1,
      display: 'flex',
      flexDirection: 'column',
      gap: 20
    },
    logoRow: {
      display: 'flex',
      alignItems: 'center',
      gap: 12
    },
    logoMark: {
      width: 46,
      height: 46,
      borderRadius: 12,
      display: 'grid',
      placeItems: 'center',
      background: 'linear-gradient(135deg, #22d3ee, #818cf8)',
      color: '#0b1020',
      fontWeight: 800
    },
    logoText: {
      fontWeight: 800,
      letterSpacing: '-0.01em'
    },
    logoSub: {
      color: palette.muted,
      fontSize: '0.85rem',
      marginTop: 4
    },
    navGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    },
    navLink: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '10px 12px',
      borderRadius: 12,
      color: palette.text,
      border: '1px solid transparent',
      transition: 'background 120ms ease, border-color 120ms ease',
      textDecoration: 'none'
    },
    navLinkActive: {
      background: 'rgba(255,255,255,0.06)',
      border: `1px solid ${palette.border}`
    },
    navLinkHover: {
      background: 'rgba(255,255,255,0.03)'
    },
    card: {
      background: palette.card,
      border: `1px solid ${palette.border}`,
      borderRadius: 16,
      padding: '18px 20px',
      boxShadow: palette.shadow,
      backdropFilter: 'blur(16px)',
      display: 'flex',
      flexDirection: 'column',
      gap: 6
    },
    sectionTitle: {
      margin: '0 0 6px',
      fontSize: '1.1rem',
      letterSpacing: '-0.01em'
    },
    sectionSub: {
      margin: 0,
      color: palette.muted
    },
    sidebarFooter: {
      marginTop: 'auto',
      color: palette.muted,
      fontSize: '0.9rem'
    }
  };

  const linkProps = {
    style: styles.navLink,
    onMouseEnter: (e) => { e.currentTarget.style.background = styles.navLinkHover.background; },
    onMouseLeave: (e) => { e.currentTarget.style.background = 'transparent'; }
  };

  return (
    <aside style={styles.sidebar}>
      <div style={styles.sidebarOverlay} />
      <div style={styles.sidebarContent}>
        <div style={styles.logoRow}>
          <div style={styles.logoMark}>AI</div>
          <div>
            <div style={styles.logoText}>SpeakUp</div>
            <div style={styles.logoSub}>Speech practice made smart</div>
          </div>
        </div>

        <nav style={styles.navGroup}>
          <div style={{ ...styles.navLink, ...styles.navLinkActive }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 12h18" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
            Dashboard
          </div>
          <a {...linkProps} href="#upload">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 5v14" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
            Upload / Record
          </a>
          <a {...linkProps} href="#tips">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2l3 6 6 .5-4.5 3.5L18 20 12 16 6 20l1.5-7.5L3 9.5 9 9 12 2z" stroke="white" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Tips
          </a>
        </nav>

        <div style={styles.card}>
          <div style={styles.sectionTitle}>Status</div>
          <p style={styles.sectionSub}>Voice insights engine online</p>
        </div>

        <div style={styles.sidebarFooter}>
          Roshan Dileep • {new Date().getFullYear()}
        </div>
      </div>
    </aside>
  );
}
