const axios = require("axios");
const { getAll } = require("../../Db/db");
const { format } = require("../../formater.js");

const API_KEY = process.env.SERVERTAP_KEY || "123456";
const SERVERTAP_URL = process.env.SERVERTAP_URL || "http://localhost:4567/v1";

async function getRankedPlayers(
  placeholder = "%placeholder%",
  type = undefined,
) {
  try {
    const playersObj = await getAll();

    const playerEntries = Object.entries(playersObj);

    const playerPromises = playerEntries.map(async ([uuid, name]) => {
      const formData = new URLSearchParams({
        message: placeholder,
        uuid,
      });

      const res = await axios.post(
        `${SERVERTAP_URL}/placeholders/replace`,
        formData,
        {
          headers: {
            accept: "text/plain",
            key: API_KEY,
            "Content-Type": "application/x-www-form-urlencoded",
          },
        },
      );

      const score = parseFloat(String(res.data).trim()) || 0;

      return { uuid, name, score };
    });

    const results = await Promise.all(playerPromises);

    results.sort((a, b) => b.score - a.score);

    return results.map((player, index) => ({
      rank: index + 1,
      uuid: player.uuid,
      name: player.name,
      score: format(type, player.score),
    }));
  } catch (err) {
    console.error("Oof, something crashed while ranking:", err.message);
    return [];
  }
}

module.exports = getRankedPlayers;
