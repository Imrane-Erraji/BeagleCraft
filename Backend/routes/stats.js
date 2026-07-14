const express = require("express");
const router = express.Router();

const getStats = require("../controllers/statics");
const checkAuth = require("../middleware/checkauth");

router.get("/", checkAuth, getStats);

module.exports = router;
