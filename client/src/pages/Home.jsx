import React from "react";
import { Link } from "react-router-dom";
import { FaCameraRetro, FaWandMagicSparkles } from "react-icons/fa6";
import { FaShoppingBag } from "react-icons/fa";
import { IoIosColorPalette } from "react-icons/io";
import { AiTwotoneThunderbolt } from "react-icons/ai";
export default function Home() {
  return (
    <div className="home">
      {/* HERO */}
      <section className="hero">
        <div className="hero-left">
          <h1>
            Turn Simple Product Photos <br />
            <span className="highlight">into Studio-Quality Images</span>
          </h1>
          <p className="hero-desc">
            Upload your product image, write a creative prompt, and our AI
            transforms it into high-converting eCommerce visuals.
          </p>
          <Link to="/register" className="btn primary">
            Try AI Photoshoot
          </Link>
        </div>

        <div className="hero-right">
          <div className="ai-demo">
            <div className="input-card">
              <img
                src="https://res.cloudinary.com/da5mv2jip/image/upload/v1762754486/ai_photoshoot/originals/nbf722wwdrakwckxfy4c.png"
                alt="Product"
              />
              <p className="label">Original Product</p>
            </div>
            <div className="arrow">+</div>

            <div className="prompt-card">
              <p className="prompt-title">Prompt</p>
              <p className="prompt-text">
                “Luxury studio lighting, white background, soft shadow,
                professional eCommerce style on a female model wearing this
                dress.”
              </p>
            </div>

            <div className="arrow">➜</div>

            <div className="output-card">
              <img
                src="https://res.cloudinary.com/da5mv2jip/image/upload/v1768910555/ai_photoshoot/originals/wpsjsvbnmgaqhq9kykty.png"
                alt="AI Result"
              />
              <p className="label">AI Enhanced Result</p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="steps">
        <h2>How It Works</h2>
        <div className="step-grid">
          <div className="step">
            <span>1</span>
            <h3>Upload Product</h3>
            <p>Add your raw product image</p>
          </div>
          <div className="step">
            <span>2</span>
            <h3>Write a Prompt</h3>
            <p>Describe background, mood, style</p>
          </div>
          <div className="step">
            <span>3</span>
            <h3>
              AI Magic <FaWandMagicSparkles />
            </h3>
            <p>Download studio-quality images</p>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="features">
        <h2>Built for Online Sellers</h2>
        <div className="feature-grid">
          <div className="feature">
            <FaCameraRetro /> Studio-grade lighting
          </div>
          <div className="feature">
            <IoIosColorPalette /> Creative AI backgrounds
          </div>
          <div className="feature">
            <FaShoppingBag /> Marketplace ready images
          </div>
          <div className="feature">
            <AiTwotoneThunderbolt /> Fast & affordable
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <h2>Turn Product Photos into Sales Assets</h2>
        <p>No shoots. No models. Just AI.</p>
        <Link to="/register" className="btn primary large">
          Start Creating Now
        </Link>
      </section>
    </div>
  );
}
