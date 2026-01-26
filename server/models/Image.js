// mongoose import kar rahe hain MongoDB schema aur model ke liye
const mongoose = require("mongoose");

// Image ka schema define kar rahe hain
const imageSchema = new mongoose.Schema(
  {
    // Kis user ne image upload ki hai (User model se reference)
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Original product image ka URL
    originalUrl: {
      type: String,
      required: true,
    },

    // AI se generate hone ke baad wali image ka URL
    generatedUrl: {
      type: String,
    },

    // User ke dwara diya gaya prompt (AI ko guide karne ke liye)
    prompt: {
      type: String,
    },
  },
  {
    // Ye automatically createdAt aur updatedAt fields add karta hai
    timestamps: true,
  }
);

// Image model create kar rahe hain
const Image = mongoose.model("Image", imageSchema);

// Model export kar rahe hain taaki dusre files me use ho sake
module.exports = Image;
