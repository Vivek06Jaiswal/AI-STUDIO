// axios import kar rahe hain HTTP request ke liye
const axios = require("axios");

// Remote image ko base64 me convert karne wala function
// Ye function image URL leta hai aur base64 string return karta hai
module.exports = async function fetchBase64(url) {
  // Image ko binary format (arraybuffer) me fetch kar rahe hain
  const res = await axios.get(url, {
    responseType: "arraybuffer",
  });

  // Binary data ko base64 string me convert kar rahe hain
  return Buffer.from(res.data).toString("base64");
};
