const axios = require("axios");

const SERVERTAP_URL = process.env.SERVERTAP_URL;
const SERVERTAP_KEY = process.env.SERVERTAP_KEY;

async function getUuid(username) {
  try {
    const response = await axios.get(`${SERVERTAP_URL}/players/all`, {
      headers: {
        accept: "application/json",
        key: SERVERTAP_KEY,
      },
    });

    const players = response.data;

    const player = players.find(
      (p) => p.name.toLowerCase() === username.toLowerCase(),
    );

    if (player) {
      return player.uuid;
    }

    return null;
  } catch (error) {
    console.error("[Error]", error);
  }
}

module.exports = getUuid;
