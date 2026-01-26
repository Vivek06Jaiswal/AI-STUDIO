// Sabse pehle environment variables load kar rahe hain
require("dotenv").config();

// Cloudinary import (image upload ke liye)
const cloudinary = require("cloudinary").v2;

// Image model import (DB me record save karne ke liye)
const Image = require("../models/Image");

// Utility function jo image URL ko base64 me convert karta hai
const fetchBase64 = require("../utils/fetchBase64");

// Gemini AI related imports
const { GoogleGenAI, Modality } = require("@google/genai");

// Cloudinary configuration (env file se keys aa rahi hain)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Gemini AI client initialize kar rahe hain
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// IMAGE GENERATE FUNCTION
const generate = async (req, res) => {
  try {
    // Logged-in user ka ID
    const userId = req.user._id;

    // Frontend se image URL aur prompt aa raha hai
    const { imageUrl, prompt } = req.body;

    // Validation: imageUrl aur prompt dono hone chahiye
    if (!imageUrl || !prompt) {
      return res.status(400).json({
        message: "imageUrl and prompt are required",
      });
    }

    // Pehle DB me record save kar rahe hain (original image + prompt)
    const imgDoc = await Image.create({
      user: userId,
      originalUrl: imageUrl,
      prompt,
    });

    // Input image ko base64 format me convert kar rahe hain
    const { base64, mimeType } = await fetchBase64(imageUrl);

    // Gemini AI ko image + prompt bhej rahe hain
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          { inlineData: { data: base64, mimeType } }, // image
          { text: prompt }, // prompt
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
        imageConfig: {
          aspectRatio: "1:1",
        },
      },
    });

    // Gemini ke response se generated image nikal rahe hain
    let generatedBase64 = null;

    for (const part of response?.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData?.data) {
        generatedBase64 = part.inlineData.data;
        break;
      }
    }

    // Agar Gemini ne image return nahi ki
    if (!generatedBase64) {
      throw new Error("Gemini did not return an image");
    }

    // Base64 ko buffer me convert kar rahe hain
    const buffer = Buffer.from(generatedBase64, "base64");

    // Generated image ko Cloudinary par upload kar rahe hain
    const uploadResult = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder: "ai_photoshoot/generated" }, (err, result) =>
          err ? reject(err) : resolve(result)
        )
        .end(buffer);
    });

    // DB record me generated image ka URL update kar rahe hain
    imgDoc.generatedUrl = uploadResult.secure_url;
    await imgDoc.save();

    // Final response frontend ko bhej rahe hain
    return res.json({
      image: imgDoc,
    });
  } catch (error) {
    // Agar Gemini ya Cloudinary me koi error aaye
    console.error("Gemini Generation Error:", error);

    return res.status(500).json({
      message: "Image generation failed",
      error: error.message || "Unknown error",
    });
  }
};

// USER KI IMAGE HISTORY FETCH KARNE KE LIYE
const getHistory = async (req, res) => {
  // Logged-in user ka ID
  const userId = req.user._id;

  // User ki saari images latest first order me nikal rahe hain
  const images = await Image.find({ user: userId }).sort({
    createdAt: -1,
  });

  // Response bhej rahe hain
  res.json(images);
};

// Functions export kar rahe hain taaki routes me use ho sake
module.exports = { generate, getHistory };
