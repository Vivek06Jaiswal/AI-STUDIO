import React, { useEffect, useState, useContext } from "react";
import ImageUploader from "../components/ImageUploader";
import { AuthContext } from "../context/AuthContext";
import API from "../services/api";
import HistorySection from "../components/HistorySection";

export default function Dashboard() {
  const [history, setHistory] = useState([]);
  const [lastImage, setLastImage] = useState(null);

  const { logout, user } = useContext(AuthContext);

  useEffect(() => {
    (async () => {
      try {
        const res = await API.get("/generate/history");
        setHistory(res.data);
      } catch (err) {
        console.error(
          "Fetch history error:",
          err?.response?.data || err.message
        );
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

      <header className="dashboard-header">
        <div className="header-left">
          <h2>AI-Studio</h2>
        </div>

        <div className="header-right">
          <div className="user-info">
            <div className="avatar">
              {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
            </div>
            <span className="username">{user?.name}</span>
          </div>
          <button className="btn logout-btn" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      {/* Uploader + Prompt */}
      <h3>AI Photoshoot Studio</h3>
      <div className="uploader-wrapper">
        <ImageUploader onDone={onDone} />
      </div>

      {/* Latest Generated Image */}
      {lastImage && (
        <section className="latest-section">
          <h3>Latest</h3>
          <div className="image-card">
            <img
              src={lastImage.generatedUrl || lastImage.originalUrl}
              alt="generated"
            />
            <div className="card-actions">
              <a
                href={lastImage.generatedUrl || lastImage.originalUrl}
                target="_blank"
                rel="noreferrer"
                className="btn secondary"
              >
                Open
              </a>
              <a
                href={lastImage.generatedUrl || lastImage.originalUrl}
                download
                className="btn primary"
              >
                Download
              </a>
            </div>
          </div>
        </section>
      )}

      {/* History Section */}

      <HistorySection history={history} />
    </div>
  );
}
