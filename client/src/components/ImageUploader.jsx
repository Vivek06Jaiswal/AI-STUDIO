// React hooks import
import React, { useState, useRef } from "react";
import API from "../services/api";
import GenerationModal from "./GenerationModal";
import "./ImageUploader.css";

const SAMPLE_PROMPTS = [
    "Luxury white studio background, soft shadow, professional eCommerce lighting",
    "Outdoor lifestyle shot, golden hour sunlight, minimal props",
    "Dark premium background, dramatic lighting, high-end fashion editorial",
    "Clean marble surface, pastel tones, flat lay product style",
];

export default function ImageUploader({ onDone }) {
    const [file, setFile] = useState(null);
    const [prompt, setPrompt] = useState("");
    const [preview, setPreview] = useState(null);
    const [dragOver, setDragOver] = useState(false);
    const [error, setError] = useState("");

    // Modal state: null | "generating" | "done" | "error"
    const [modalState, setModalState] = useState(null);
    const [generatedImage, setGeneratedImage] = useState(null);
    const [modalError, setModalError] = useState("");

    const fileInputRef = useRef();

    const handleFileSelect = (selectedFile) => {
        if (!selectedFile || !selectedFile.type.startsWith("image/")) {
            setError("Please upload a valid image file (PNG, JPG, WEBP).");
            return;
        }
        setError("");
        setFile(selectedFile);
        setPreview(URL.createObjectURL(selectedFile));
    };

    const handleFileChange = (e) => handleFileSelect(e.target.files[0]);

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        handleFileSelect(e.dataTransfer.files[0]);
    };

    const handleRemove = () => {
        setFile(null);
        setPreview(null);
        setError("");
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    // Core submit — opens modal immediately, then runs API
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) return setError("Please upload a product image first.");
        if (!prompt.trim()) return setError("Please describe the style you want.");

        setError("");
        setGeneratedImage(null);
        setModalError("");
        setModalState("generating"); // ← Modal opens NOW with spinner

        try {
            // Step 1: Upload image to get a URL
            const form = new FormData();
            form.append("file", file);
            const uploadRes = await API.post("/upload", form, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            const imageUrl = uploadRes.data.url;

            // Step 2: Call generate API (HuggingFace img2img — takes 15-40s)
            const res = await API.post("/generate", { imageUrl, prompt });
            const imageDoc = res.data.image;

            // Step 3: Success — switch modal to done state
            setGeneratedImage(imageDoc);
            setModalState("done");

            // Also notify Dashboard to update history
            onDone(imageDoc);

            // Reset form
            handleRemove();
            setPrompt("");

        } catch (err) {
            console.error("Generate error:", err?.response?.data || err.message);
            const errMsg =
                err?.response?.data?.message ||
                "Generation failed. Please try again.";
            setModalError(errMsg);
            setModalState("error"); // ← Modal switches to error state
        }
    };

    const handleModalClose = () => {
        setModalState(null);
        setGeneratedImage(null);
        setModalError("");
    };

    const handleRetry = () => {
        setModalState(null);
        setModalError("");
        // User can adjust and resubmit
    };

    const charCount = prompt.length;
    const maxChars = 300;

    return (
        <>
            {/* ── GENERATION MODAL ── */}
            <GenerationModal
                state={modalState}
                generatedImage={generatedImage}
                errorMsg={modalError}
                onClose={handleModalClose}
                onRetry={handleRetry}
            />

            {/* ── UPLOADER FORM ── */}
            <div className="uploader-shell">
                <form className="uploader-card" onSubmit={handleSubmit}>

                    {/* HEADER */}
                    <div className="uploader-header">
                        <div className="uploader-icon-ring">✦</div>
                        <div>
                            <h3 className="uploader-title">AI Photoshoot Studio</h3>
                            <p className="uploader-sub">Upload → Describe → Transform</p>
                        </div>
                    </div>

                    {/* STEP 1 */}
                    <div className="uploader-step">
                        <span className="step-badge">01</span>
                        <span className="step-label">Choose Product Image</span>
                    </div>

                    {!preview ? (
                        <div
                            className={`drop-zone ${dragOver ? "drag-active" : ""}`}
                            onClick={() => fileInputRef.current.click()}
                            onDrop={handleDrop}
                            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                            onDragLeave={() => setDragOver(false)}
                        >
                            <div className="drop-inner">
                                <div className="drop-icon-wrap">
                                    <svg width="38" height="38" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <p className="drop-title">{dragOver ? "Drop it here!" : "Drag & drop or click to upload"}</p>
                                <p className="drop-hint-text">PNG · JPG · WEBP · up to 10MB</p>
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                style={{ display: "none" }}
                            />
                        </div>
                    ) : (
                        <div className="preview-panel">
                            <img src={preview} alt="Product preview" className="preview-image" />
                            <div className="preview-overlay">
                                <span className="preview-filename">{file?.name}</span>
                                <button type="button" className="remove-image-btn" onClick={handleRemove}>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                        <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
                                    </svg>
                                    Remove
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP 2 */}
                    <div className="uploader-step">
                        <span className="step-badge">02</span>
                        <span className="step-label">Describe the Style</span>
                    </div>

                    <div className="prompt-wrap">
                        <textarea
                            className="prompt-field"
                            rows={3}
                            maxLength={maxChars}
                            placeholder='e.g. "Luxury white studio, soft shadow, cinematic lighting, professional eCommerce"'
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                        />
                        <div className="prompt-footer">
                            <div className="char-counter" style={{ color: charCount > 260 ? "#ef4444" : "#94a3b8" }}>
                                {charCount}/{maxChars}
                            </div>
                        </div>
                    </div>

                    {/* QUICK SUGGESTIONS */}
                    <div className="suggestions">
                        <p className="suggestions-label">✦ Quick Prompts</p>
                        <div className="suggestions-list">
                            {SAMPLE_PROMPTS.map((s, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    className="suggestion-chip"
                                    onClick={() => setPrompt(s)}
                                >
                                    {s.length > 42 ? s.slice(0, 42) + "…" : s}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* INLINE ERROR (validation only — API errors go to modal) */}
                    {error && (
                        <div className="uploader-error">
                            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                            </svg>
                            {error}
                        </div>
                    )}

                    {/* GENERATE BUTTON */}
                    <button
                        type="submit"
                        className="generate-btn"
                        disabled={!file || !prompt.trim()}
                    >
                        <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" d="M5 3l14 9-14 9V3z" />
                        </svg>
                        Generate AI Photo
                    </button>

                    <p className="uploader-note">
                        🔒 Your images are processed securely and never shared.
                    </p>
                </form>
            </div>
        </>
    );
}