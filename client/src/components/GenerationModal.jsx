import React from "react";
import "./GenerationModal.css";

// Modal States:
// "generating" → spinner shown, API call in progress
// "done"       → generated image shown, download available
// "error"      → error message shown with retry option

export default function GenerationModal({ state, generatedImage, errorMsg, onClose, onRetry }) {
  // Don't render anything if modal is not open
  if (!state) return null;

  return (
    <div className="gen-modal-overlay" onClick={state === "done" || state === "error" ? onClose : undefined}>
      <div className="gen-modal-box" onClick={(e) => e.stopPropagation()}>

        {/* ── GENERATING STATE ── */}
        {state === "generating" && (
          <div className="gen-state generating">
            <div className="orbit-ring">
              <div className="orbit-dot" />
            </div>
            <div className="gen-pulse-icon">✦</div>
            <h3 className="gen-title">Generating your image…</h3>
            <p className="gen-sub">
              AI is styling your product photo.<br />
              This usually takes 15–40 seconds.
            </p>
            <div className="gen-progress-bar">
              <div className="gen-progress-fill" />
            </div>
            <p className="gen-hint">⚠️ First request may be slow (model warm-up)</p>
          </div>
        )}

        {/* ── DONE STATE ── */}
        {state === "done" && generatedImage && (
          <div className="gen-state done">
            {/* Close button */}
            <button className="gen-close-btn" onClick={onClose}>✕</button>

            <div className="gen-success-badge">✓ Generated!</div>
            <h3 className="gen-title">Your AI Photo is Ready</h3>

            {/* Before / After comparison */}
            <div className="gen-comparison">
              <div className="gen-img-wrap">
                <span className="gen-img-label">Original</span>
                <img src={generatedImage.originalUrl} alt="Original product" />
              </div>
              <div className="gen-arrow">→</div>
              <div className="gen-img-wrap gen-img-wrap--result">
                <span className="gen-img-label result">AI Result</span>
                <img src={generatedImage.generatedUrl || generatedImage.originalUrl} alt="Generated" />
              </div>
            </div>

            {/* Actions */}
            <div className="gen-actions">
              <a
                href={generatedImage.generatedUrl || generatedImage.originalUrl}
                download
                className="gen-btn primary"
              >
                ⬇ Download
              </a>
              <a
                href={generatedImage.generatedUrl || generatedImage.originalUrl}
                target="_blank"
                rel="noreferrer"
                className="gen-btn secondary"
              >
                ↗ Open Full Size
              </a>
              <button className="gen-btn ghost" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        )}

        {/* ── ERROR STATE ── */}
        {state === "error" && (
          <div className="gen-state error">
            <button className="gen-close-btn" onClick={onClose}>✕</button>
            <div className="gen-error-icon">⚠</div>
            <h3 className="gen-title">Generation Failed</h3>
            <p className="gen-error-msg">{errorMsg || "Something went wrong. Please try again."}</p>
            <div className="gen-actions">
              <button className="gen-btn primary" onClick={onRetry}>
                ↺ Try Again
              </button>
              <button className="gen-btn ghost" onClick={onClose}>
                Cancel
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
