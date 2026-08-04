const axios = require("axios");
const SERVERTAP_URL = process.env.SERVERTAP_URL;
const SERVERTAP_KEY = process.env.SERVERTAP_KEY;

module.exports = async (uuid, placeholder) => {
  try {
    const formData = new URLSearchParams({ message: placeholder, uuid });
    const response = await axios.post(
      `${SERVERTAP_URL}/placeholders/replace`,
      formData,
      {
        headers: {
          Accept: "application/json",
          Key: SERVERTAP_KEY,
          "Content-Type": "application/x-www-form-urlencoded",
        },
      },
    );
    return response.data;
  } catch (error) {
    const errorMsg = error.response?.data || error.message;
    console.error(`[ERROR] Servertap API error: ${errorMsg}`);
    return "0";
  }
};
