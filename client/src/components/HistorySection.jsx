import React, { useState } from "react";

export default function HistorySection({ history }) {
  const [selectedImage, setSelectedImage] = useState(null);

  return (
    <>
      <section className="history-section">
        <h3>History</h3>
        {history.length === 0 ? (
          <p>No history yet. Start generating your AI photos!</p>
        ) : (
          <div className="history-grid">
            {history.map((h) => (
              <div key={h._id} className="image-card history-card">
                <img
                  src={h.generatedUrl || h.originalUrl}
                  alt="thumb"
                  onClick={() =>
                    setSelectedImage(h.generatedUrl || h.originalUrl)
                  }
                  className="clickable-img"
                />
                <div className="card-actions">
                  <button
                    className="btn primary small"
                    onClick={() => {
                      const link = document.createElement("a");
                      link.href = h.generatedUrl || h.originalUrl;
                      link.download = "image.jpg";
                      link.click();
                    }}
                  >
                    Download
                  </button>
                  <a
                    href={h.generatedUrl || h.originalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn secondary small"
                  >
                    Open
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* IMAGE MODAL */}
      {selectedImage && (
        <div className="image-modal" onClick={() => setSelectedImage(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <img src={selectedImage} alt="Full View" />
            <button
              className="btn close-btn"
              onClick={() => setSelectedImage(null)}
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
}
