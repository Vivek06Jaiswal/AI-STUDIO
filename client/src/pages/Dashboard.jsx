import React, { useEffect, useState, useContext } from 'react';
import ImageUploader from '../components/ImageUploader';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';

export default function Dashboard() {
  const [history, setHistory] = useState([]);
  const [lastImage, setLastImage] = useState(null);
  const { logout, user } = useContext(AuthContext);

  useEffect(() => {
    (async () => {
      try {
        const res = await API.get('/generate/history');
        setHistory(res.data);
      } catch (err) {
        console.error('Fetch history error:', err?.response?.data || err.message);
      }
    })();
  }, []);

  const onDone = (imageDoc) => {
    setLastImage(imageDoc);
    setHistory((h) => [imageDoc, ...h]);
  };

  return (
    <div style={{ padding: 16 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>AI Virtual Photoshoot Studio</h2>
        <div>
          <span style={{ marginRight: 12 }}>{user?.name}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <section style={{ marginTop: 20 }}>
        <h3>Create a styled photo</h3>
        <ImageUploader onDone={onDone} />
      </section>

      {lastImage && (
        <section style={{ marginTop: 20 }}>
          <h3>Latest</h3>
          <img src={lastImage.generatedUrl || lastImage.originalUrl} alt="generated" style={{ maxWidth: 400 }} />
          <div>
            <a href={lastImage.generatedUrl || lastImage.originalUrl} target="_blank" rel="noreferrer">Open</a>
            {' | '}
            <a href={lastImage.generatedUrl || lastImage.originalUrl} download>Download</a>
          </div>
        </section>
      )}

      <section style={{ marginTop: 20 }}>
        <h3>History</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
          {history.map((h) => (
            <div key={h._id} style={{ border: '1px solid #ddd', padding: 8 }}>
              <img src={h.generatedUrl || h.originalUrl} alt="thumb" style={{ width: '100%', height: 'auto' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                <a href={h.generatedUrl || h.originalUrl} target="_blank" rel="noreferrer">Open</a>
                <a href={h.generatedUrl || h.originalUrl} download>Download</a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
