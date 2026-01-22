import React, { useState } from 'react';
import API from '../services/api';

export default function ImageUploader({ onDone }) {
  const [file, setFile] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const uploadToBackend = async (file) => {
    const form = new FormData();
    form.append('file', file);
    const res = await API.post('/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
    return res.data.url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !prompt) return alert('Please choose an image and write a prompt');
    setLoading(true);
    try {
      const imageUrl = await uploadToBackend(file);
      const res = await API.post('/generate', { imageUrl, prompt });
      onDone(res.data.image);
    } catch (err) {
      console.error('Generate error:', err?.response?.data || err.message);
      alert('Generation failed. Check server logs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8, maxWidth: 640 }}>
      <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={4}
        placeholder="Describe styling: background, lighting, props, angle..."
      />
      <button type="submit" disabled={loading}>{loading ? 'Generating...' : 'Generate Styled Photo'}</button>
    </form>
  );
}
