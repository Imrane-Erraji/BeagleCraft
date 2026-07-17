const axios = require("axios");
const SERVERTAP_URL = process.env.SERVERTAP_URL || "http://localhost:4567/v1";
const SERVERTAP_KEY = process.env.SERVERTAP_KEY || "123456";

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
    console.error(
      `[PAPI Axios Error] Failed to parse ${placeholder} for ${uuid}:`,
      errorMsg,
    );
    return "0";
  }
};
