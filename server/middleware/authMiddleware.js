// JWT token verify karne ke liye jsonwebtoken import
const jwt = require("jsonwebtoken");

// Async errors handle karne ke liye express-async-handler
const asyncHandler = require("express-async-handler");

// User model import (token se user nikalne ke liye)
const User = require("../models/User.js");

//PROTECT MIDDLEWARE
// Ye middleware check karta hai ki user logged-in hai ya nahi
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check kar rahe hain Authorization header me "Bearer <token>" hai ya nahi
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Header se token nikal rahe hain
      token = req.headers.authorization.split(" ")[1];

      // Token verify kar rahe hain using secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Token ke andar se user ID lekar DB se user fetch kar rahe hain
      // Password field exclude kar rahe hain security ke liye
      req.user = await User.findById(decoded.id).select("-password");

      // Sab sahi hai to next middleware / controller par jaate hain
      next();
    } catch (error) {
      // Agar token invalid ya expire ho
      console.error(error);

      res.status(401);
      throw new Error("Not authorized, token failed");
    }
  }

  // Agar token hi nahi mila
  if (!token) {
    res.status(401);
    throw new Error("Not authorized, no token");
  }
});

// Middleware export kar rahe hain
module.exports = { protect };
