const getRankedPlayers = require("../middleware/Player/leaderboard/leaderboard");

exports.PlayTime = async (req, res) => {
  try {
    const rankedPlayers = await getRankedPlayers(
      "%statistic_minutes_played%",
      "time",
    );
    return res.status(200).json({
      success: true,
      data: rankedPlayers,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.Kills = async (req, res) => {
  try {
    const rankedPlayers = await getRankedPlayers("%statistic_player_kills%");
    return res.status(200).json({
      success: true,
      data: rankedPlayers,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.Deaths = async (req, res) => {
  try {
    const rankedPlayers = await getRankedPlayers("%statistic_deaths%");
    return res.status(200).json({
      success: true,
      data: rankedPlayers,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.Balance = async (req, res) => {
  try {
    const rankedPlayers = await getRankedPlayers(
      "%vault_eco_balance%",
      "balance",
    );
    return res.status(200).json({
      success: true,
      data: rankedPlayers,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.distance = async (req, res) => {
  try {
    const rankedPlayers = await getRankedPlayers(
      "%math_{statistic_walk_one_cm}+{statistic_aviate_one_cm}%",
      "distance",
    );
    return res.status(200).json({
      success: true,
      data: rankedPlayers,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
