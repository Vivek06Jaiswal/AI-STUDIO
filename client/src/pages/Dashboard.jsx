// import React, { useEffect, useState, useContext } from 'react';
// import ImageUploader from '../components/ImageUploader';
// import { AuthContext } from '../context/AuthContext';
// import API from '../services/api';

// export default function Dashboard() {
//   const [history, setHistory] = useState([]);
//   const [lastImage, setLastImage] = useState(null);
//   const { logout, user } = useContext(AuthContext);

//   useEffect(() => {
//     (async () => {
//       try {
//         const res = await API.get('/generate/history');
//         setHistory(res.data);
//       } catch (err) {
//         console.error('Fetch history error:', err?.response?.data || err.message);
//       }
//     })();
//   }, []);

//   const onDone = (imageDoc) => {
//     setLastImage(imageDoc);
//     setHistory((h) => [imageDoc, ...h]);
//   };

//   return (
//     <div style={{ padding: 16 }}>
//       <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
//         <h2>AI Virtual Photoshoot Studio</h2>
//         <div>
//           <span style={{ marginRight: 12 }}>{user?.name}</span>
//           <button onClick={logout}>Logout</button>
//         </div>
//       </header>

//       <section style={{ marginTop: 20 }}>
//         <h3>Create a styled photo</h3>
//         <ImageUploader onDone={onDone} />
//       </section>

//       {lastImage && (
//         <section style={{ marginTop: 20 }}>
//           <h3>Latest</h3>
//           <img src={lastImage.generatedUrl || lastImage.originalUrl} alt="generated" style={{ maxWidth: 400 }} />
//           <div>
//             <a href={lastImage.generatedUrl || lastImage.originalUrl} target="_blank" rel="noreferrer">Open</a>
//             {' | '}
//             <a href={lastImage.generatedUrl || lastImage.originalUrl} download>Download</a>
//           </div>
//         </section>
//       )}

//       <section style={{ marginTop: 20 }}>
//         <h3>History</h3>
//         <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
//           {history.map((h) => (
//             <div key={h._id} style={{ border: '1px solid #ddd', padding: 8 }}>
//               <img src={h.generatedUrl || h.originalUrl} alt="thumb" style={{ width: '100%', height: 'auto' }} />
//               <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
//                 <a href={h.generatedUrl || h.originalUrl} target="_blank" rel="noreferrer">Open</a>
//                 <a href={h.generatedUrl || h.originalUrl} download>Download</a>
//               </div>
//             </div>
//           ))}
//         </div>
//       </section>
//     </div>
//   );
// }



import React, { useEffect, useState, useContext } from 'react';
import ImageUploader from '../components/ImageUploader';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import HistorySection from '../components/HistorySection';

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
    <div className="dashboard">

      {/* Header */}
      {/* <header className="dashboard-header">
        <h2>AI Virtual Photoshoot Studio</h2>
        <div className="user-actions">
          <span>{user?.name}</span>
          <button className="btn logout" onClick={logout}>Logout</button>
        </div>
      </header> */}
<header className="dashboard-header">
  <div className="header-left">
    <h2>AI Virtual Photoshoot Studio</h2>
  </div>

  <div className="header-right">
    <div className="user-info">
      <div className="avatar">
        {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
      </div>
      <span className="username">{user?.name}</span>
    </div>
    <button className="btn logout-btn" onClick={logout}>
      Logout
    </button>
  </div>
</header>

      {/* Uploader + Prompt */}
      {/* <section className="uploader-section"> */}
        <h3>Create a styled photo</h3>
        <div className="uploader-wrapper">
          <ImageUploader onDone={onDone} />
         
        </div>
      {/* </section> */}

      {/* Latest Generated Image */}
      {lastImage && (
        <section className="latest-section">
          <h3>Latest</h3>
          <div className="image-card">
            <img src={lastImage.generatedUrl || lastImage.originalUrl} alt="generated" />
            <div className="card-actions">
              <a href={lastImage.generatedUrl || lastImage.originalUrl} target="_blank" rel="noreferrer" className="btn secondary">Open</a>
              <a href={lastImage.generatedUrl || lastImage.originalUrl} download className="btn primary">Download</a>
            </div>
          </div>
        </section>
      )}

      {/* History Section */}
      {/* <section className="history-section">
        <h3>History</h3>
        {history.length === 0 ? (
          <p>No history yet. Start generating your AI photos!</p>
        ) : (
          <div className="history-grid">
            {history.map((h) => (
              <div key={h._id} className="image-card history-card">
                <img src={h.generatedUrl || h.originalUrl} alt="thumb" />
                <div className="card-actions">
                  <a href={h.generatedUrl || h.originalUrl} target="_blank" rel="noreferrer" className="btn secondary small">Open</a>
                  <a href={h.generatedUrl || h.originalUrl} download className="btn primary small">Download</a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section> */}
      <HistorySection history={history}/>
    </div>
  );
}

