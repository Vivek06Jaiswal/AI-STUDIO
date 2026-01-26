// React hooks import
import React, { useState } from "react";

// Axios API instance import
import API from "../services/api";

// Camera icon import
import { FaCameraRetro } from "react-icons/fa6";

export default function ImageUploader({ onDone }) {
  // States define kar rahe hain
  const [file, setFile] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  // Image select hone par preview show karne ke liye
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  // Image ko backend par upload karne ke liye
  const uploadToBackend = async (file) => {
    const form = new FormData();
    form.append("file", file);

    const res = await API.post("/upload", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return res.data.url;
  };

  // Generate button submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!file || !prompt) {
      return alert("Please choose an image and write a prompt");
    }

    setLoading(true);
    try {
      // Pehle image upload
      const imageUrl = await uploadToBackend(file);

      // Phir AI generate API call
      const res = await API.post("/generate", { imageUrl, prompt });

      // Parent component ko result bhej rahe hain
      onDone(res.data.image);

      // Form reset
      setFile(null);
      setPreview(null);
      setPrompt("");
    } catch (err) {
      console.error("Generate error:", err?.response?.data || err.message);
      alert("Generation failed. Check server logs.");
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
          <button
            type="button"
            className="btn remove-btn"
            onClick={() => {
              setFile(null);
              setPreview(null);
            }}
          >
            ✕ Remove
          </button>
        </div>
      )}

      {/* FILE INPUT */}
      {!preview && (
        <label className="file-input-label">
          <input type="file" accept="image/*" onChange={handleFileChange} />
          <span>
            <FaCameraRetro /> Upload Product Image
          </span>
        </label>
      )}

      {/* PROMPT INPUT */}
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={4}
        placeholder="Describe styling: background, lighting, props, angle..."
        className="prompt-textarea"
      />

      {/* SUBMIT BUTTON */}
      <button
        type="submit"
        className="btn primary-btn"
        disabled={loading || !file || !prompt}
      >
        {loading ? "Generating..." : "Generate Styled Photo"}
      </button>
    </form>
  );
}
