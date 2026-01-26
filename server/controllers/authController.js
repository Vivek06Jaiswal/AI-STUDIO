// Password encrypt aur compare karne ke liye bcrypt import
const bcrypt = require("bcryptjs");

// JWT token generate karne ke liye jsonwebtoken import
const jwt = require("jsonwebtoken");

// User model import
const User = require("../models/User");

//REGISTER USER FUNCTION
const registerUser = async (req, res) => {
  // Request body se data nikal rahe hain
  const { name, email, password } = req.body;

  try {
    // Check: koi field empty to nahi hai
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please provide all fields",
      });
    }

    // Check: user already exist karta hai ya nahi
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    // Password ke liye salt generate kar rahe hain
    const salt = await bcrypt.genSalt(10);

    // Password ko hash (encrypt) kar rahe hain
    const hashedPassword = await bcrypt.hash(password, salt);

    // Naya user create kar rahe hain
    user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // JWT token generate kar rahe hain (7 din valid)
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // Response me token aur user ka basic data bhej rahe hain
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    // Agar koi server side error aaye
    console.error("Register error:", err.message);
    res.status(500).json({
      message: "Server error",
    });
  }
};

// LOGIN USER FUNCTION
const loginUser = async (req, res) => {
  // Request body se email aur password le rahe hain
  const { email, password } = req.body;

  try {
    // Check: koi field missing to nahi hai
    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide all fields",
      });
    }

    // Email ke basis par user find kar rahe hain
    const user = await User.findOne({ email });

    // Agar user nahi mila
    if (!user) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    // Entered password ko DB ke password se compare kar rahe hain
    const isMatch = await bcrypt.compare(password, user.password);

    // Agar password match nahi hua
    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    // Login successful hone par JWT token generate kar rahe hain
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // Response me token aur user details bhej rahe hain
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    // Login ke time agar server error aaye
    console.error("Login error:", err.message);
    res.status(500).json({
      message: "Server error",
    });
  }
};

// Functions export kar rahe hain taaki routes me use ho sake
module.exports = { registerUser, loginUser };
