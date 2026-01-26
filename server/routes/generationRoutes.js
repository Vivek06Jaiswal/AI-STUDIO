// express import kar rahe hain routing ke liye
const express = require("express");

// Image generation controller ke functions import
const {
  generate,
  getHistory,
} = require("../controllers/generationController.js");

// Auth middleware import (protected routes ke liye)
const { protect } = require("../middleware/authMiddleware.js");

// Router object create kar rahe hain
const router = express.Router();

// Image generate karne ka route
// Pehle protect middleware chalega, phir generate controller
// POST /api/generate
router.post("/", protect, generate);

// User ki image history lane ka route
// Pehle protect middleware chalega, phir getHistory controller
// GET /api/generate/history
router.get("/history", protect, getHistory);

// Router export kar rahe hain taaki server.js me use ho sake
module.exports = router;
