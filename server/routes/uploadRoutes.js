// Sabse pehle environment variables load kar rahe hain
require("dotenv").config();

// express import kar rahe hain routing ke liye
const express = require("express");

// Router object create kar rahe hain
const router = express.Router();

// multer import (file upload handle karne ke liye)
const multer = require("multer");

// Cloudinary import (image store karne ke liye)
const cloudinary = require("cloudinary").v2;

// streamifier import (buffer ko stream me convert karne ke liye)
const streamifier = require("streamifier");

// Multer ka instance create kar rahe hain (memory storage use ho raha hai)
const upload = multer();

// Cloudinary configuration (keys env file se aa rahi hain)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// IMAGE UPLOAD ROUTE
// POST /api/upload
router.post("/", upload.single("file"), async (req, res) => {
  try {
    // Check: file upload hui ya nahi
    if (!req.file) {
      return res.status(400).json({
        message: "No file uploaded",
      });
    }

    // Uploaded file ka buffer nikal rahe hain
    const buffer = req.file.buffer;

    // Cloudinary par image upload kar rahe hain (stream ke through)
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "ai_photoshoot/originals" },
        (err, result) => (err ? reject(err) : resolve(result))
      );

      // Buffer ko readable stream bana kar upload kar rahe hain
      streamifier.createReadStream(buffer).pipe(stream);
    });

    // Successfully upload hone par image URL bhej rahe hain
    res.json({
      url: result.secure_url,
    });
  } catch (err) {
    // Agar upload ke time koi error aaye
    console.error("Upload error:", err.message);

    res.status(500).json({
      message: "Upload failed",
    });
  }
});

// Router export kar rahe hain taaki server.js me use ho sake
module.exports = router;
