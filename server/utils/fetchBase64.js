// axios import kar rahe hain HTTP request ke liye
const axios = require("axios");

// Remote image ko base64 me convert karne wala function
// Ye function image URL leta hai aur base64 string return karta hai
// module.exports = async function fetchBase64(url) {
//   // Image ko binary format (arraybuffer) me fetch kar rahe hain
//   const res = await axios.get(url, {
//     responseType: "arraybuffer",
//   });

//   // Binary data ko base64 string me convert kar rahe hain
//   return Buffer.from(res.data).toString("base64");
// };


// fetch will be available after the dynamic import resolves
let fetch;

// Helper function to fetch an image from a URL and convert to base64
module.exports= async function fetchBase64(url) {
  // Lazily import node-fetch if it hasn't been imported yet
  if (!fetch) {
    // Use a dynamic import() for node-fetch
    const nodeFetchModule = await import('node-fetch');
    fetch = nodeFetchModule.default; // node-fetch exports its main function as default
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch image from ${url}: ${response.statusText}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const mimeType = response.headers.get('content-type');
  if (!mimeType) {
    throw new Error('Could not determine MIME type for the image.');
  }
  return { base64: buffer.toString('base64'), mimeType };
}