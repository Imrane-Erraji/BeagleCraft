const express = require("express");
const router = express.Router();
const axios = require("axios");
const { getAll } = require("../helpers/Db/db");
const { format } = require("../helpers/formater.js");

const API_KEY = process.env.SERVERTAP_KEY || "123456";
const SERVERTAP_URL = process.env.SERVERTAP_URL || "http://localhost:4567/v1";

async function getUuidByUsername(username) {
  const players = await getAll();
  const entry = Object.entries(players).find(
    ([uuid, name]) => name.toLowerCase() === username.toLowerCase(),
  );
  return entry ? entry[0] : null;
}

router.get("/:username/stats", async (req, res) => {
  const { username } = req.params;

  try {
    const uuid = await getUuidByUsername(username);

    if (!uuid) {
      return res
        .status(404)
        .json({ success: false, message: "Player not found." });
    }

    const placeholders = {
      kills: "%statistic_player_kills%",
      deaths: "%statistic_deaths%",
      balance: "%vault_eco_balance_formatted%",
      distance: "%statistic_walk_one_cm%",
      playtime: "%statistic_play_one_minute%",
    };

    const statPromises = Object.entries(placeholders).map(
      async ([statName, placeholder]) => {
        const formData = new URLSearchParams({ message: placeholder, uuid });
        const response = await axios.post(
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
        return { [statName]: String(response.data).trim() };
      },
    );

    const results = await Promise.all(statPromises);
    const stats = results.reduce((acc, curr) => ({ ...acc, ...curr }), {});

    const kills = parseFloat(stats.kills) || 0;
    const deaths = parseFloat(stats.deaths) || 0;
    stats.kdratio = deaths > 0 ? (kills / deaths).toFixed(2) : kills.toFixed(2);
    stats.distance = format("distance", stats.distance);
    stats.playtime = format("time", stats.playtime);

    res.json({ success: true, data: { ...stats, username } });
  } catch (error) {
    console.error(
      `[Error] Fetching public stats for ${username}:`,
      error.message,
    );
    res.status(500).json({
      success: false,
      message: "Server error while fetching player stats.",
    });
  }
});

module.exports = router;
