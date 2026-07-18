const axios = require("axios");

const SERVERTAP_URL = process.env.SERVERTAP_URL || "http://localhost:4567/v1";
const SERVERTAP_KEY = process.env.SERVERTAP_KEY || "123456";

async function checkOnline(uuid) {
  try {
    const response = await axios.get(`${SERVERTAP_URL}/players/${uuid}`, {
      headers: {
        accept: "application/json",
        key: SERVERTAP_KEY,
      },
    });

    return true;
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return false;
    }

    console.error("ServerTAP Error:", error);
    return false;
  }
}

module.exports = checkOnline;
