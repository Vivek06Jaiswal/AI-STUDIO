// Environment variables load kar rahe hain
require("dotenv").config();

const axios = require("axios");
const cloudinary = require("cloudinary").v2;
const Image = require("../models/Image");

// Cloudinary configure kar rahe hain
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Debug: verify LightX key is loaded
const lightxKeyPreview = process.env.LIGHTX_API_KEY
  ? process.env.LIGHTX_API_KEY.substring(0, 12) + "..."
  : "NOT FOUND ❌";
console.log("LIGHTX_API_KEY loaded:", lightxKeyPreview);

// ─── MODEL IMAGES (User's actual Cloudinary photos) ──────────────────────────────
const FEMALE_MODEL_URL = "https://res.cloudinary.com/da5mv2jip/image/upload/v1768913736/ai_photoshoot/originals/yiaovwvhfx0la8keti2q.png";
const MALE_MODEL_URL   = "https://res.cloudinary.com/da5mv2jip/image/upload/v1740250089/exknoxurg5nk3czzz6yt.jpg";

// Prompt se detect karo: female / male / none
function detectModelIntent(prompt) {
  const p = (prompt || "").toLowerCase();
  const isFemale = p.includes("female") || p.includes("woman") || p.includes("girl") || p.includes("her");
  const isMale   = p.includes("male")   || p.includes("man")   || p.includes("boy")  || p.includes("his");
  if (isFemale) return { type: "female", url: FEMALE_MODEL_URL };
  if (isMale)   return { type: "male",   url: MALE_MODEL_URL };
  return { type: "none", url: null }; // bg clean / lighting / direct product edit
}

// ─── GENERATE (Virtual Try-On via LightX) ─────────────────────────────────
// Flow:
//  1. User's garment image → styleImageUrl
//  2. Pre-set model photo → imageUrl
//  3. LightX API places garment ON the model
//  4. Result uploaded to Cloudinary → saved to DB
const generate = async (req, res) => {
  try {
    const userId = req.user._id;
    const { imageUrl, prompt } = req.body;

    if (!imageUrl || !prompt) {
      return res.status(400).json({ message: "imageUrl and prompt are required" });
    }

    // Step 1: DB me record save karo
    const imgDoc = await Image.create({
      user: userId,
      originalUrl: imageUrl,
      prompt,
    });

    // Step 2: Prompt se model intent detect karo
    const intent = detectModelIntent(prompt);
    console.log("Intent:", intent.type);

    // Step 3: LightX call
    console.log("Calling LightX...");
    const tryon = await axios.post(
      "https://api.lightxeditor.com/external/api/v2/aivirtualtryon",
      intent.type === "none"
        ? // No model keyword → direct product processing (bg, lighting, etc.)
          { imageUrl: imageUrl, styleImageUrl: imageUrl }
        : // Female or Male detected → virtual try-on
          { imageUrl: intent.url, styleImageUrl: imageUrl },
      {
        headers: {
          "x-api-key": process.env.LIGHTX_API_KEY,
          "Content-Type": "application/json",
        },
        timeout: 60000,
      }
    );

    console.log("LightX response:", JSON.stringify(tryon.data));

    // Step 4: Response se generated image URL nikalo
    // LightX typically returns: { body: { imageUrl: "..." } } OR { imageUrl: "..." }
    const generatedUrl =
      tryon.data?.body?.imageUrl ||
      tryon.data?.imageUrl ||
      tryon.data?.output ||
      tryon.data?.data?.imageUrl;

    if (!generatedUrl) {
      // Agar polling needed ho (async API), handle karo
      const orderId = tryon.data?.body?.orderId || tryon.data?.orderId;
      if (orderId) {
        return await pollResult(orderId, imgDoc, res);
      }
      console.error("Unexpected response:", JSON.stringify(tryon.data));
      throw new Error("LightX did not return a generated image URL");
    }

    // Step 5: Generated image Cloudinary par upload karo
    console.log("Uploading to Cloudinary...", generatedUrl);
    const uploadResult = await cloudinary.uploader.upload(generatedUrl, {
      folder: "ai_photoshoot/generated",
      resource_type: "image",
    });

    // Step 6: DB update
    imgDoc.generatedUrl = uploadResult.secure_url;
    await imgDoc.save();
    console.log("✅ Generated:", uploadResult.secure_url);

    return res.json({ image: imgDoc });

  } catch (error) {
    const status = error?.response?.status;
    const errData = error?.response?.data;
    console.error("Generation Error:", status, JSON.stringify(errData) || error.message);

    if (status === 401 || status === 403) {
      return res.status(401).json({ message: "Invalid LightX API key.", error: "Unauthorized" });
    }
    if (status === 429) {
      return res.status(429).json({ message: "Rate limited. Please wait.", error: "Rate limited" });
    }
    if (status === 402) {
      return res.status(402).json({ message: "LightX credits exhausted.", error: "Out of credits" });
    }

    return res.status(500).json({
      message: "Image generation failed",
      error: errData?.message || error.message || "Unknown error",
    });
  }
};

// ─── POLL FOR RESULT (if LightX is async) ─────────────────────────────────
async function pollResult(orderId, imgDoc, res) {
  console.log("Polling for result, orderId:", orderId);
  const maxAttempts = 20;
  const delay = (ms) => new Promise((r) => setTimeout(r, ms));

  for (let i = 0; i < maxAttempts; i++) {
    await delay(3000); // 3 seconds between polls
    try {
      const poll = await axios.post(
        "https://api.lightxeditor.com/external/api/v2/order-status",
        { orderId },
        {
          headers: {
            "x-api-key": process.env.LIGHTX_API_KEY,
            "Content-Type": "application/json",
          },
        }
      );

      console.log(`Poll attempt ${i + 1}:`, JSON.stringify(poll.data));

      const body = poll.data?.body || {};
      const status = body.status;
      // LightX returns image in "output" field, status is "active" when ready
      const imageUrl = body.output || body.imageUrl;

      if ((status === "active" || status === "completed") && imageUrl) {
        console.log("✅ Image ready:", imageUrl);
        const uploadResult = await cloudinary.uploader.upload(imageUrl, {
          folder: "ai_photoshoot/generated",
          resource_type: "image",
        });
        imgDoc.generatedUrl = uploadResult.secure_url;
        await imgDoc.save();
        console.log("✅ Saved to Cloudinary:", uploadResult.secure_url);
        return res.json({ image: imgDoc });
      }

      if (status === "failed" || status === "error") {
        throw new Error("LightX generation failed on server");
      }
    } catch (pollErr) {
      console.error("Poll error:", pollErr.message);
    }
  }

  return res.status(504).json({
    message: "Generation timed out. Please try again.",
    error: "Timeout",
  });
}

// ─── GET HISTORY ───────────────────────────────────────────────────────────
const getHistory = async (req, res) => {
  const userId = req.user._id;
  const images = await Image.find({ user: userId }).sort({ createdAt: -1 });
  res.json(images);
};

module.exports = { generate, getHistory };
