const parse = require("../middleware/Player/stats/ParsePAPI");
const axios = require("axios");

// Make sure to define this in your environment variables
const API_KEY = process.env.SERVERTAP_KEY || "123456";

const formatMinutes = (totalMinutes) => {
  const mins = Number(totalMinutes);
  if (isNaN(mins)) return "0m";

  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;

  return (
    [d ? `${d}d` : "", h ? `${h}h` : "", m ? `${m}m` : ""]
      .filter(Boolean)
      .join(" ") || "0m"
  );
};

module.exports = async (req, res) => {
  try {
    const { uuid } = req.user;

    const [
      playerResponse,
      playtime,
      kills,
      deaths,
      mobKills,
      dragonKills,
      witherKills,
      wardenKills,
      aviate,
      walk,
      timeSinceDeath,
    ] = await Promise.all([
      axios.get(`http://localhost:4567/v1/players/${uuid}`, {
        headers: {
          accept: "application/json",
          key: API_KEY,
        },
      }),
      parse(uuid, "%statistic_minutes_played%"),
      parse(uuid, "%statistic_player_kills%"),
      parse(uuid, "%statistic_deaths%"),
      parse(uuid, "%statistic_mob_kills%"),
      parse(uuid, "%statistic_kill_entity:ender_dragon%"),
      parse(uuid, "%statistic_kill_entity:wither%"),
      parse(uuid, "%statistic_kill_entity:warden%"),
      parse(uuid, "%statistic_aviate_one_cm%"),
      parse(uuid, "%statistic_walk_one_cm%"),
      parse(uuid, "%statistic_minutes_since_death%"),
    ]);

    const numericDeaths = Number(deaths) || 0;
    const numericKills = Number(kills) || 0;
    const kdr = numericDeaths > 0 ? numericKills / numericDeaths : numericKills;

    const bossKills =
      Number(witherKills) + Number(wardenKills) + Number(dragonKills);
    const balance = playerResponse.balance;
    const distance = Number(aviate) + Number(walk);

    return res.status(200).json({
      success: true,
      data: {
        kills: numericKills,
        deaths: numericDeaths,
        kdratio: kdr.toFixed(2), // Format KDR to 2 decimal places
        killedmobs: Number(mobKills) || 0,
        killedbosses: bossKills,
        balance,
        distance,
        playtime: formatMinutes(playtime),
        timesincedeath: formatMinutes(timeSinceDeath),
      },
    });
  } catch (err) {
    console.error("Error fetching player stats:", err);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};
