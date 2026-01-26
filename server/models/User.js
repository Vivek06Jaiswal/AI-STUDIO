// mongoose import kar rahe hain schema aur model banane ke liye
const mongoose = require("mongoose");

// bcrypt import kar rahe hain password ko encrypt (hash) karne ke liye
const bcrypt = require("bcryptjs");

// User ka schema define kar rahe hain
const userSchema = mongoose.Schema(
  {
    // User ka name store hoga
    name: {
      type: String,
      required: true,
    },

    // User ka email (unique hona chahiye)
    email: {
      type: String,
      required: true,
      unique: true,
    },

    // User ka password (encrypted form me store hoga)
    password: {
      type: String,
      required: true,
    },
  },
  {
    // Ye automatically createdAt aur updatedAt add kar deta hai
    timestamps: true,
  }
);

//User save hone se pehle password encrypt karna
userSchema.pre("save", async function (next) {
  // Agar password modify nahi hua hai to dobara hash nahi karenge
  if (!this.isModified("password")) {
    next();
  }

  // Password ke liye salt generate kar rahe hain
  const salt = await bcrypt.genSalt(10);

  // Password ko hash (encrypt) kar rahe hain
  this.password = await bcrypt.hash(this.password, salt);
});

//Login ke time password match karne ke liye
userSchema.methods.matchPassword = async function (enteredPassword) {
  // Entered password ko DB ke hashed password se compare karte hain
  return await bcrypt.compare(enteredPassword, this.password);
};

// User model create kar rahe hain
const User = mongoose.model("User", userSchema);

// Model export kar rahe hain taaki dusre files me use ho sake
module.exports = User;
