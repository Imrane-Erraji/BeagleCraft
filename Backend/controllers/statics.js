const parse = require("../helpers/Player/stats/ParsePAPI");
const axios = require("axios");
const abbreviate = require("number-abbreviate");
const { format } = require("../helpers/formater");

const API_KEY = process.env.SERVERTAP_KEY || "123456";
const SERVERTAP_URL = process.env.SERVERTAP_URL || "http://localhost:4567/v1";

function cmToKm(cm) {
  const km = cm / 100000;
  return `${km.toFixed(2)}km`;
}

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
    const { username } = req.user;
    const { skin } = req.user;

    const [
      playerResponse,
      playtime,
      kills,
      deaths,
      mobKills,
      dragonKills,
      witherKills,
      wardenKills,
      balance,
      aviate,
      walk,
      timeSinceDeath,
    ] = await Promise.all([
      axios.get(`${SERVERTAP_URL}/players/${uuid}`, {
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
      parse(uuid, "%vault_eco_balance%"),
      parse(uuid, "%statistic_aviate_one_cm%"),
      parse(uuid, "%statistic_walk_one_cm%"),
      parse(uuid, "%statistic_minutes_since_death%"),
    ]);

    const numericDeaths = Number(deaths) || 0;
    const numericKills = Number(kills) || 0;
    const kdr = numericDeaths > 0 ? numericKills / numericDeaths : numericKills;

    formatedbalance = format("balance", balance);

    const bossKills =
      Number(witherKills) + Number(wardenKills) + Number(dragonKills);
    const distance = Number(aviate) + Number(walk);

    return res.status(200).json({
      success: true,
      data: {
        username,
        skin,
        kills: numericKills,
        deaths: numericDeaths,
        kdratio: kdr.toFixed(2),
        killedmobs: Number(mobKills) || 0,
        killedbosses: bossKills,
        balance: `${format("balance", balance)}`,
        distance: format("distance", distance),
        playtime: format("time", playtime),
        timesincedeath: format("time", timeSinceDeath),
      },
    });
  } catch (err) {
    console.error("Error fetching player stats:", err);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};
