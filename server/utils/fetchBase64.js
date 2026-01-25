const axios = require("axios");

module.exports = // Converts remote image to base64 (no data: prefix)
  async function fetchBase64(url) {
    const res = await axios.get(url, { responseType: "arraybuffer" });
    return Buffer.from(res.data).toString("base64");
  };
