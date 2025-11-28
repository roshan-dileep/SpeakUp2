import React, { useState, useRef } from 'react';
import axios from 'axios';

export default function UploadForm({ setAnalysis, palette }) {
  const [file, setFile] = useState(null);
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [speechType, setSpeechType] = useState('Motivational');
  const [audience, setAudience] = useState('general audience');
  const [tone, setTone] = useState('confident');
  const [objective, setObjective] = useState('');
  const audioChunks = useRef([]);
  const audioURL = useRef(null);
  const speechTypes = ['motivational', 'informative', 'persuasive', 'commemorative', 'toast', 'technical'];
  const audiences = ['general audience', 'executive leaders', 'students', 'investors', 'conference attendees', 'community group'];
  const tones = ['confident', 'empathetic', 'inspiring', 'authoritative', 'conversational'];

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recorder.start();
      setRecording(true);
      setMediaRecorder(recorder);
      audioChunks.current = [];

      recorder.ondataavailable = e => {
        if (e.data.size > 0) audioChunks.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(audioChunks.current, { type: 'audio/webm' });
        const newFile = new File([blob], 'recording.webm', { type: 'audio/webm' });
        setFile(newFile);
        audioURL.current = URL.createObjectURL(blob);
        setRecording(false);
      };
    } catch (err) {
      console.error(err);
      alert('Microphone access denied or unavailable.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) mediaRecorder.stop();
  };

  const upload = async (formFile) => {
    if (!formFile) return alert('No file selected or recorded.');
    setUploading(true);
    const formData = new FormData();
    formData.append('audio_file', formFile);
    formData.append('speech_type', speechType);
    formData.append('audience', audience);
    formData.append('tone', tone);
    formData.append('objective', objective);
    try {
      const res = await axios.post('http://127.0.0.1:5000/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000
      });
      setAnalysis(res.data);
    } catch (err) {
      console.error(err);
      alert('Upload failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setUploading(false);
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
    actionGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
      gap: 16
    },
    fileDrop: {
      margin: '16px 0',
      padding: 16,
      border: `1px dashed ${palette.border}`,
      borderRadius: 14,
      background: 'rgba(255,255,255,0.03)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      cursor: 'pointer'
    },
    buttonRow: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 10,
      alignItems: 'center'
    },
    button: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '12px 16px',
      borderRadius: 12,
      border: `1px solid ${palette.border}`,
      background: 'linear-gradient(135deg, rgba(125, 211, 252, 0.12), rgba(167, 139, 250, 0.12))',
      color: palette.text,
      fontWeight: 700,
      cursor: 'pointer'
    },
    buttonPrimary: {
      background: 'linear-gradient(135deg, #22d3ee, #818cf8)',
      color: '#0b1020',
      border: 'none',
      boxShadow: '0 10px 25px rgba(34, 211, 238, 0.35)'
    },
    buttonDanger: {
      background: 'linear-gradient(135deg, #ef4444, #f97316)',
      color: '#fff',
      border: 'none',
      boxShadow: '0 10px 25px rgba(239, 68, 68, 0.35)'
    },
    buttonSoft: {
      background: 'rgba(255,255,255,0.04)',
      border: `1px solid ${palette.border}`
    },
    chip: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      padding: '8px 12px',
      borderRadius: 999,
      background: 'rgba(255,255,255,0.05)',
      border: `1px solid ${palette.border}`,
      color: palette.muted
    },
    audioPreview: {
      marginTop: 10,
      border: `1px solid ${palette.border}`,
      borderRadius: 12,
      padding: 10,
      background: 'rgba(255,255,255,0.03)'
    },
    fieldLabel: {
      display: 'block',
      fontWeight: 700,
      marginBottom: 6
    },
    select: {
      width: '100%',
      borderRadius: 12,
      border: `1px solid ${palette.border}`,
      background: 'rgba(255,255,255,0.03)',
      color: palette.text,
      padding: 12,
      fontSize: '1rem'
    },
    textarea: {
      width: '100%',
      minHeight: 100,
      borderRadius: 12,
      border: `1px solid ${palette.border}`,
      background: 'rgba(255,255,255,0.03)',
      color: palette.text,
      padding: 12,
      fontSize: '1rem',
      fontFamily: 'inherit'
    },
    formGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
      gap: 12
    },
    link: {
      textDecoration: 'none',
      color: palette.text
    }
  };

  return (
    <section id="upload" style={styles.actionGrid}>
      <div style={baseCard}>
        <div style={styles.sectionTitle}>Upload audio file</div>
        <p style={styles.sectionSub}>Drop in a clip or record directly from your browser.</p>

        <label style={styles.fileDrop}>
          <input type="file" accept="audio/*" onChange={e => setFile(e.target.files[0])} style={{ display: 'none' }} />
          <div>
            <div style={{ ...styles.sectionTitle, fontSize: '1rem' }}>{file ? file.name : 'Choose an audio file'}</div>
            <p style={{ ...styles.sectionSub, marginTop: 4 }}>MP3, WAV, M4A, or WebM up to 10 minutes.</p>
          </div>
          <div style={styles.chip}>Browse</div>
        </label>

        <div style={styles.buttonRow}>
          <button
            style={{ ...styles.button, ...styles.buttonPrimary, opacity: uploading ? 0.6 : 1 }}
            onClick={() => upload(file)}
            disabled={uploading}
          >
            {uploading ? 'Uploading…' : 'Analyze Upload'}
          </button>
          {!recording ? (
            <button style={styles.button} onClick={startRecording}>Start Recording</button>
          ) : (
            <button style={{ ...styles.button, ...styles.buttonDanger }} onClick={stopRecording}>Stop Recording</button>
          )}
          <button
            style={{ ...styles.button, ...styles.buttonSoft, opacity: uploading || !file ? 0.6 : 1 }}
            onClick={() => upload(file)}
            disabled={uploading || !file}
          >
            Analyze Selected
          </button>
        </div>

        {file && (
          <div style={{ ...styles.chip, marginTop: 12 }}>
            <span role="img" aria-label="file">📄</span>
            Ready: {file.name}
          </div>
        )}
        {audioURL.current && (
          <div style={styles.audioPreview}>
            <audio controls src={audioURL.current} style={{ width: '100%' }} />
          </div>
        )}
      </div>
      <div style={baseCard}>
        <div style={styles.sectionTitle}>Speech context</div>
        <p style={styles.sectionSub}>Target feedback by giving the AI your audience and goals. This also pulls references from famous speeches.</p>
        <div style={styles.formGrid}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={styles.fieldLabel}>Speech type</span>
            <select style={styles.select} value={speechType} onChange={(e) => setSpeechType(e.target.value)}>
              {speechTypes.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={styles.fieldLabel}>Audience</span>
            <select style={styles.select} value={audience} onChange={(e) => setAudience(e.target.value)}>
              {audiences.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={styles.fieldLabel}>Tone</span>
            <select style={styles.select} value={tone} onChange={(e) => setTone(e.target.value)}>
              {tones.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
          </label>
        </div>
        <div style={{ marginTop: 12 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={styles.fieldLabel}>Objective or focus</span>
            <textarea
              style={styles.textarea}
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="e.g., Persuade alumni donors, reference a historic call-to-action, and keep it warm but authoritative"
            />
          </label>
          <p style={{ ...styles.sectionSub, marginTop: 6 }}>Shared with the AI coach and used to pull reference speeches.</p>
        </div>
      </div>
    </section>
  );
}
