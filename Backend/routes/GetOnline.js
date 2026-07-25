const express = require("express");
const { GetOnline } = require("../controllers/GetOnline");
const router = express.Router();

router.get("/", GetOnline);

module.exports = router;
