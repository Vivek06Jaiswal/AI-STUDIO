// import asyncHandler from 'express-async-handler';
// import { GoogleGenerativeAI } from '@google/generative-ai';
// import Image from '../models/Image.js';

// // Initialize Gemini
// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// // Helper to fetch image from URL and convert to format Gemini needs
// async function urlToGenerativePart(url, mimeType) {
//   const response = await fetch(url);
//   const arrayBuffer = await response.arrayBuffer();
//   return {
//     inlineData: {
//       data: Buffer.from(arrayBuffer).toString('base64'),
//       mimeType
//     },
//   };
// }

// // @desc    Generate AI content from image + prompt
// // @route   POST /api/generate
// // @access  Private (Logged in users only)
// const generateContent = asyncHandler(async (req, res) => {
//   const { prompt, originalImageUrl, mimeType } = req.body;

//   if (!prompt || !originalImageUrl || !mimeType) {
//     res.status(400);
//     throw new Error('Missing required fields');
//   }

//   try {
//     // 1. Use Gemini Pro Vision model
//     const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

//     // 2. Prepare image for API
//     const imagePart = await urlToGenerativePart(originalImageUrl, mimeType);

//     // 3. Call Gemini API
//     const result = await model.generateContent([prompt, imagePart]);
//     const response = await result.response;
//     const text = response.text();

//     // 4. Save record to Database
//     const imageRecord = await Image.create({
//       user: req.user._id, // Comes from our 'protect' middleware
//       promptUsed: prompt,
//       originalImageUrl,
//       generatedResult: text,
//     });

//     res.status(201).json(imageRecord);

//   } catch (error) {
//     console.error('AI Generation Error:', error);
//     res.status(500);
//     throw new Error('AI service failed');
//   }
// });

// export { generateContent };



require('dotenv').config(); // <--- ADD THIS FIRST

const axios = require('axios');
const cloudinary = require('cloudinary').v2;
const Image = require('../models/Image');
const fetchBase64 = require('../utils/fetchBase64');
const { GoogleGenAI, Modality } = require("@google/genai");
const{ VertexAI } = require( "@google-cloud/vertexai");


cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// const generate = async (req, res) => {
//   const userId = req.user._id;
//   const { imageUrl, prompt } = req.body;

//   if (!imageUrl || !prompt)
//     return res.status(400).json({ message: 'imageUrl and prompt required' });

//   try {
//     // Save initial record
//     const imgDoc = await Image.create({ user: userId, originalUrl: imageUrl, prompt });

//     // Convert original product image → base64
//     const base64 = await fetchBase64(imageUrl); // e.g. "data:image/jpeg;base64,AAAB..."

//     // Strip MIME header if present ("data:image/jpeg;base64,")
//     const cleanBase64 = base64.split(',')[1];

//     // ✅ Send to Google Gemini (Image + Prompt → Edited Image)
//  const geminiResp = await axios.post(
//   `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
//   {
//     contents: [
//       {
//         role: "user",
//         parts: [
//           {
//             text: `
// You are a professional visual product stylist AI.

// Your task:
// Take the product shown in the image and generate a NEW realistic scene that matches this user request:

// "${prompt}"

// Rules:
// - Preserve the product's original look: shape, texture, brand, color.
// - If a human is requested, generate a photorealistic model interacting naturally with the product.
// - Lighting must be physically realistic with correct shadows.
// - The final output must be a SINGLE photo, no text, no borders, no watermarks.

// Return only the final result as base64 image (do not include any explanation).
//             `,
//           },
//           {
//             inlineData: {
//               mimeType: "image/jpeg",
//               data: cleanBase64,
//             },
//           },
//         ],
//       },
//     ],
//   }
// );



//     const output = geminiResp.data?.candidates?.[0]?.content?.parts?.[0];
//     if (!output || !output.inlineData?.data) {
//       return res.status(500).json({ message: "Gemini did not return an image." });
//     }

//     const generatedBase64 = output.inlineData.data;
//     const generatedBuffer = Buffer.from(generatedBase64, "base64");

//     // ✅ Upload Generated Image → Cloudinary
//     const uploadResult = await new Promise((resolve, reject) => {
//       const stream = cloudinary.uploader.upload_stream(
//         { folder: 'ai_photoshoot/generated' },
//         (error, result) => (error ? reject(error) : resolve(result))
//       );
//       stream.end(generatedBuffer);
//     });

//     imgDoc.generatedUrl = uploadResult.secure_url;
//     await imgDoc.save();

//     res.json({ image: imgDoc });

//   } catch (err) {
//     console.error('Gemini Generation Error:', err?.response?.data || err.message);
//     res.status(500).json({ message: 'Generation error', error: err.message });
//   }
// };


//gemini
// const generate = async (req, res) => {
//   try {
//     const userId = req.user._id;
//     const { imageUrl, prompt } = req.body;

//     if (!imageUrl || !prompt) {
//       return res.status(400).json({ message: "imageUrl and prompt are required" });
//     }

//     // 1. Save initial record
//     const imgDoc = await Image.create({ user: userId, originalUrl: imageUrl, prompt });

//     // 2. Prepare Image Data
//     const { base64, mimeType } = await fetchBase64(imageUrl);

//     // 3. Construct Request for gemini-2.5-flash-image
//     const requestBody = {
//       contents: [
//         {
//           parts: [
//             { text: prompt },
//             { 
//               inline_data: { 
//                 mime_type: mimeType, 
//                 data: base64 
//               } 
//             }
//           ]
//         }
//       ],
//       // CRITICAL: This tells Gemini to Generate an IMAGE, not just text.
//       generationConfig: {
//         response_modalities: ["IMAGE"] 
//       }
//     };

//     // 4. Call the API
//     const response = await axios.post(
//       `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${process.env.GEMINI_API_KEY}`,
//       requestBody,
//       { headers: { 'Content-Type': 'application/json' } }
//     );

//     // 5. Robustly find the image part in the response
//     const candidates = response.data.candidates;
//     if (!candidates || candidates.length === 0) {
//         throw new Error("No candidates returned from Gemini");
//     }

//     // Look for the part that actually contains inline_data (the image)
//     const imagePart = candidates[0].content.parts.find(part => part.inline_data);

//     if (!imagePart) {
//         // Sometimes it returns text explaining why it couldn't generate the image
//         const textPart = candidates[0].content.parts.find(part => part.text);
//         throw new Error(textPart ? textPart.text : "Gemini did not return an image.");
//     }

//     const generatedBase64 = imagePart.inline_data.data;
//     const buffer = Buffer.from(generatedBase64, "base64");

//     // 6. Upload generated result to Cloudinary
//     const uploadResult = await new Promise((resolve, reject) => {
//        const uploadStream = cloudinary.uploader.upload_stream(
//         { folder: "ai_photoshoot/generated" },
//         (err, result) => err ? reject(err) : resolve(result)
//       );
//       uploadStream.end(buffer);
//     });

//     // 7. Update DB and respond
//     imgDoc.generatedUrl = uploadResult.secure_url;
//     await imgDoc.save();

//     return res.json({ image: imgDoc });

//   } catch (error) {
//     console.error("Gemini Generation Error:", error.response?.data || error.message);
//     // Helpful error message for frontend
//     return res.status(500).json({ 
//         message: "Generation failed", 
//         details: error.response?.data?.error?.message || error.message 
//     });
//   }
// };


//chatgpt
// Configure Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const generate = async (req, res) => {
  try {
    const userId = req.user._id;
    const { imageUrl, prompt } = req.body;

    if (!imageUrl || !prompt) {
      return res.status(400).json({ message: "imageUrl and prompt are required" });
    }

    // Save record
    const imgDoc = await Image.create({ user: userId, originalUrl: imageUrl, prompt });

    // Convert input image to base64
    const { base64, mimeType } = await fetchBase64(imageUrl);

    // Call Gemini Image Model
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          { inlineData: { data: base64, mimeType } },
          { text: prompt },
        ],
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
      cloudinary.uploader.upload_stream(
        { folder: "ai_photoshoot/generated" },
        (err, result) => (err ? reject(err) : resolve(result))
      ).end(buffer);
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


// const vertexAI = new VertexAI({
//   project: process.env.GCP_PROJECT_ID,
//   location: process.env.GCP_LOCATION || "us-central1",
// });

// const model = vertexAI.getGenerativeModel({
//   model: "gemini-2.5-flash-image",
// });
// const generate = async (req, res) => {
//   try {
//     const userId = req.user._id;
//     const { imageUrl, prompt } = req.body;

//     if (!imageUrl || !prompt) {
//       return res.status(400).json({
//         message: "imageUrl and prompt are required",
//       });
//     }

//     const imgDoc = await Image.create({
//       user: userId,
//       originalUrl: imageUrl,
//       prompt,
//     });

//     const { base64, mimeType } = await fetchBase64(imageUrl);

//     const result = await model.generateContent({
//       contents: [
//         {
//           role: "user",
//           parts: [
//             {
//               inlineData: {
//                 data: base64,
//                 mimeType,
//               },
//             },
//             { text: prompt },
//           ],
//         },
//       ],
//       generationConfig: {
//         responseModalities: ["IMAGE"],
//       },
//     });

//     let generatedBase64;

//     for (const part of result.response.candidates[0].content.parts) {
//       if (part.inlineData?.data) {
//         generatedBase64 = part.inlineData.data;
//         break;
//       }
//     }

//     if (!generatedBase64) {
//       throw new Error("No image returned from Gemini");
//     }

//     const buffer = Buffer.from(generatedBase64, "base64");

//     const uploadResult = await new Promise((resolve, reject) => {
//       cloudinary.uploader.upload_stream(
//         { folder: "ai_photoshoot/generated" },
//         (err, result) => (err ? reject(err) : resolve(result))
//       ).end(buffer);
//     });

//     imgDoc.generatedUrl = uploadResult.secure_url;
//     await imgDoc.save();

//     return res.json({
//       success: true,
//       image: imgDoc,
//     });

//   } catch (error) {
//     console.error("Gemini Generation Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Image generation failed",
//       error: error.message,
//     });
//   }
// };
const getHistory = async (req, res) => {
  const userId = req.user._id;
  const images = await Image.find({ user: userId }).sort({ createdAt: -1 });
  res.json(images);
};

module.exports = { generate, getHistory };
