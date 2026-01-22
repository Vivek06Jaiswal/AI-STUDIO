const axios = require('axios');
const sharp = require("sharp");


// module.exports = async function fetchBase64(url) {
// const res = await axios.get(url, { responseType: 'arraybuffer' });
// const contentType = res.headers['content-type'] || 'image/jpeg';
// const base64 = Buffer.from(res.data, 'binary').toString('base64');
// return `data:${contentType};base64,${base64}`;
// };

module.exports=// Converts remote image to base64 (no data: prefix)
async function fetchBase64(url) {
  const res = await axios.get(url, { responseType: "arraybuffer" });
  return Buffer.from(res.data).toString("base64");
}

 // Fetch image and return raw base64 + mimeType
// module.exports = async function fetchBase64(url) {
//   const res = await axios.get(url, { responseType: 'arraybuffer' });
//   const mimeType = res.headers['content-type'] || 'image/jpeg';
  
//   // Resize is good practice to avoid payload limits
//   const resizedBuffer = await sharp(Buffer.from(res.data))
//     .resize({ width: 768, height: 768, fit: 'inside' }) // Ensure it doesn't exceed limits
//     .toFormat("png")
//     .toBuffer();

//   return { 
//     base64: resizedBuffer.toString('base64'), 
//     mimeType: "image/png" 
//   };
// }