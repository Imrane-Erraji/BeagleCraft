const axios = require("axios");

const SERVERTAP_URL = process.env.SERVERTAP_URL || "http://localhost:4567/v1";
const SERVERTAP_KEY = process.env.SERVERTAP_KEY || "123456";

async function sendMsg(uuid, message) {
  try {
    const params = new URLSearchParams();
    params.append("playerUuid", uuid);
    params.append("message", message);

    await axios.post(`${SERVERTAP_URL}/chat/tell`, params, {
      headers: {
        accept: "application/json",
        key: SERVERTAP_KEY,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });
    return true;
  } catch (error) {
    console.error("ServerTAP Tell Error:", error.message);
    return false;
  }
}

module.exports = sendMsg;
