const axios = require("axios");

const SERVERTAP_URL = process.env.SERVERTAP_URL || "http://localhost:4567/v1";
const SERVERTAP_KEY = process.env.SERVERTAP_KEY || "123456";

async function parsePlaceholder(uuid, placeholder) {
  try {
    const formData = new URLSearchParams({ message, uuid });

    const response = await axios.post(SERVERTAP_URL, formData, {
      headers: {
        Accept: "application/json",
        Key: SERVERTAP_KEY,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    return typeof response;
  } catch (error) {
    const errorMsg = error.response?.data || error.message;
    console.error(
      `[PAPI Axios Error] Failed to parse ${placeholder} for ${uuid}:`,
      errorMsg,
    );

    return "0";
  }
}

module.exports = { parsePlaceholder };
