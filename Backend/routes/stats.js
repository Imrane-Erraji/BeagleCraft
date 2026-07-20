const express = require("express");
const router = express.Router();

const getStats = require("../controllers/statics");
const checkAuth = require("../helpers/checkauth");
const { getSkin } = require("../controllers/skins");

router.get("/", checkAuth, getStats);
router.get("/skin", checkAuth, getSkin);

module.exports = router;
