// import React, { useState } from 'react';
// import API from '../services/api';

// export default function ImageUploader({ onDone }) {
//   const [file, setFile] = useState(null);
//   const [prompt, setPrompt] = useState('');
//   const [loading, setLoading] = useState(false);

//   const uploadToBackend = async (file) => {
//     const form = new FormData();
//     form.append('file', file);
//     const res = await API.post('/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
//     return res.data.url;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!file || !prompt) return alert('Please choose an image and write a prompt');
//     setLoading(true);
//     try {
//       const imageUrl = await uploadToBackend(file);
//       const res = await API.post('/generate', { imageUrl, prompt });
//       onDone(res.data.image);
//     } catch (err) {
//       console.error('Generate error:', err?.response?.data || err.message);
//       alert('Generation failed. Check server logs.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8, maxWidth: 640 }}>
//       <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
//       <textarea
//         value={prompt}
//         onChange={(e) => setPrompt(e.target.value)}
//         rows={4}
//         placeholder="Describe styling: background, lighting, props, angle..."
//       />
//       <button type="submit" disabled={loading}>{loading ? 'Generating...' : 'Generate Styled Photo'}</button>
//     </form>
//   );
// }



import React, { useState } from 'react';
import API from '../services/api';

export default function ImageUploader({ onDone }) {
  const [file, setFile] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  // Preview image when uploaded
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  // Upload image to backend
  const uploadToBackend = async (file) => {
    const form = new FormData();
    form.append('file', file);
    const res = await API.post('/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
    return res.data.url;
  };

  // Handle generation
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !prompt) return alert('Please choose an image and write a prompt');
    setLoading(true);
    try {
      const imageUrl = await uploadToBackend(file);
      const res = await API.post('/generate', { imageUrl, prompt });
      onDone(res.data.image);
      setFile(null);
      setPreview(null);
      setPrompt('');
    } catch (err) {
      console.error('Generate error:', err?.response?.data || err.message);
      alert('Generation failed. Check server logs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="uploader-form" onSubmit={handleSubmit}>
      
      {/* IMAGE PREVIEW */}
      {preview && (
        <div className="preview-container">
          <img src={preview} alt="Uploaded Preview" className="preview-img" />
          <button type="button" className="btn remove-btn" onClick={() => { setFile(null); setPreview(null); }}>
            ✕ Remove
          </button>
        </div>
      )}

      {/* FILE INPUT */}
      {!preview && (
        <label className="file-input-label">
          <input type="file" accept="image/*" onChange={handleFileChange} />
          <span>📷 Upload Product Image</span>
        </label>
      )}

      {/* PROMPT */}
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={4}
        placeholder="Describe styling: background, lighting, props, angle..."
        className="prompt-textarea"
      />

      {/* SUBMIT */}
      <button type="submit" className="btn primary-btn" disabled={loading || !file || !prompt}>
        {loading ? 'Generating...' : 'Generate Styled Photo'}
      </button>
    </form>
  );
}
