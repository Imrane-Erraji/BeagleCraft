const express = require("express");
const router = express.Router();
const path = require("path");

const checkAuth = require("../helpers/checkauth");

router.get("/", checkAuth, (req, res) => {
  const { username } = req.user;
  if (
    username === "zi4d9" ||
    username === "ImraneErr" ||
    username === "D3STR0Y3D547"
  ) {
    return res.sendFile(
      path.join(
        __dirname,
        "..",
        "..",
        "frontend",
        "admin",
        "admins-dashboard.html",
      ),
    );
  } else {
    return res.json({ success: false, message: "Unauthorized" });
  }
});

module.exports = router;
