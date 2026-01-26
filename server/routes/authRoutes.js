// express import kar rahe hain routing ke liye
const express = require("express");

// Auth controller se register aur login functions import
const {
  registerUser,
  loginUser,
} = require("../controllers/authController.js");

// Router object create kar rahe hain
const router = express.Router();

//User register karne ke liye route
// POST /api/auth/register
router.post("/register", registerUser);

//User login karne ke liye route
// POST /api/auth/login
router.post("/login", loginUser);

// Router export kar rahe hain taaki server.js me use ho sake
module.exports = router;
