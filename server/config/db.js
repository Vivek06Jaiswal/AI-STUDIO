// mongoose ko import kar rahe hain taaki MongoDB se connect ho sake
const mongoose = require("mongoose");

// Database connection ke liye async function

const connectDB = async () => {
  try {
    // MongoDB se connection establish kar rahe hain
    // MONGO_URI environment variable me database ka URL hota hai
    const conn = await mongoose.connect(process.env.MONGO_URI);
    // Agar connection successful ho jaye to ye message print hoga

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // Agar connection fail ho jaye to error message show hoga

    console.error(`Error: ${error.message}`);
    // Server ko band kar dete hain taaki app unstable state me na chale

    process.exit(1); // Exit with failure
  }
};
// Is function ko export kar rahe hain
// taaki server.js ya app.js me use kar sake
module.exports = connectDB;
