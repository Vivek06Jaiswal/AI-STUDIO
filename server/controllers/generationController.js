require("dotenv").config(); // <--- ADD THIS FIRST

const cloudinary = require("cloudinary").v2;
const Image = require("../models/Image");
const fetchBase64 = require("../utils/fetchBase64");
const { GoogleGenAI, Modality } = require("@google/genai");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const generate = async (req, res) => {
  try {
    const userId = req.user._id;
    const { imageUrl, prompt } = req.body;

    if (!imageUrl || !prompt) {
      return res
        .status(400)
        .json({ message: "imageUrl and prompt are required" });
    }

    // Save record
    const imgDoc = await Image.create({
      user: userId,
      originalUrl: imageUrl,
      prompt,
    });

    // Convert input image to base64
    const { base64, mimeType } = await fetchBase64(imageUrl);

    // Call Gemini Image Model
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [{ inlineData: { data: base64, mimeType } }, { text: prompt }],
      },
      config: {
        responseModalities: [Modality.IMAGE],
        imageConfig: {
          aspectRatio: "1:1",
        },
      },
    });

    // Extract returned generated image
    let generatedBase64 = null;

    for (const part of response?.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData?.data) {
        generatedBase64 = part.inlineData.data;
        break;
      }
    }

    if (!generatedBase64) {
      throw new Error("Gemini did not return an image");
    }

    const buffer = Buffer.from(generatedBase64, "base64");

    // Upload output to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder: "ai_photoshoot/generated" }, (err, result) =>
          err ? reject(err) : resolve(result)
        )
        .end(buffer);
    });

    // Update DB record
    imgDoc.generatedUrl = uploadResult.secure_url;
    await imgDoc.save();

    return res.json({ image: imgDoc });
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    return res.status(500).json({
      message: "Image generation failed",
      error: error.message || "Unknown error",
    });
  }
};

const getHistory = async (req, res) => {
  const userId = req.user._id;
  const images = await Image.find({ user: userId }).sort({ createdAt: -1 });
  res.json(images);
};

module.exports = { generate, getHistory };
