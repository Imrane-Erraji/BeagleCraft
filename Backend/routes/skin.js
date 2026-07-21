const express = require("express");
const router = express.Router();

const { getSkin } = require("../controllers/skins");
const checkAuth = require("../helpers/checkauth");

router.get("/", checkAuth, getSkin);

module.exports = router;
