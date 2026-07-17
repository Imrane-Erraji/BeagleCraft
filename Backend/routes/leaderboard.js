const express = require("express");
const router = express.Router();

const {
  PlayTime,
  Kills,
  Deaths,
  Balance,
  distance,
} = require("../controllers/leaderboard");

router.get("/playtime", PlayTime);
router.get("/kills", Kills);
router.get("/deaths", Deaths);
router.get("/balance", Balance);
router.get("/distance", distance);

module.exports = router;
