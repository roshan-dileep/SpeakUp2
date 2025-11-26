import React, { useState, useRef } from 'react';
import axios from 'axios';

export default function UploadForm({ setAnalysis }) {
  const [file, setFile] = useState(null);
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [uploading, setUploading] = useState(false);
  const audioChunks = useRef([]);
  const audioURL = useRef(null);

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

  const inputStyle = {
    width: '100%',
    maxWidth: '720px',
    padding: '12px 14px',
    borderRadius: '10px',
    border: '1px solid #e6eef6',
    background: '#fff',
    fontSize: '0.95rem'
  };

  const actionsRow = { display: 'flex', gap: '10px', marginTop: '12px', flexWrap: 'wrap' };
  const primaryBtn = {
    padding: '10px 16px', borderRadius: '10px', border: 'none', background: '#06b6d4', color: 'white', cursor: 'pointer', fontWeight: 700
  };
  const dangerBtn = { ...primaryBtn, background: '#ef4444' };
  const altBtn = { ...primaryBtn, background: '#2563eb' };

  return (
    <section>
      <div style={{ marginBottom: '18px' }}>
        <label style={{ display: 'block', marginBottom: 8, fontSize: '0.95rem', color: '#0f1724' }}>Upload audio file</label>
        <input style={inputStyle} type="file" accept="audio/*" onChange={e => setFile(e.target.files[0])} />
        <div style={actionsRow}>
          <button style={primaryBtn} onClick={() => upload(file)} disabled={uploading}>{uploading ? 'Uploading...' : 'Analyze Upload'}</button>
          {!recording ? (
            <button style={altBtn} onClick={startRecording}>Start Recording</button>
          ) : (
            <button style={dangerBtn} onClick={stopRecording}>Stop Recording</button>
          )}
          <button style={{ ...primaryBtn, background: '#10b981' }} onClick={() => upload(file)}>Analyze Selected</button>
        </div>

        {file && <div style={{ marginTop: 12 }}><strong>Ready:</strong> <span style={{ color: '#0f1724' }}>{file.name}</span></div>}
        {audioURL.current && (
          <div style={{ marginTop: 10 }}>
            <audio controls src={audioURL.current} />
          </div>
        )}
      </div>

      <div style={{ marginTop: '20px', paddingTop: '18px', borderTop: '1px solid #eef2f6' }}>
        <h3 style={{ margin: 0, color: '#0f1724' }}>Quick demo tips</h3>
        <p style={{ color: '#64748b', marginTop: 8 }}>
          Record a 30–90s speech. After recording, click <strong>Analyze Selected</strong>. The server will transcribe and return GPT-generated feedback.
        </p>
      </div>
    </section>
  );
}
