const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");

const { getHeadBuffer } = require("../controllers/GetHead");

router.get("/:uuid", async (req, res) => {
  const uuid = req.params.uuid;

  const skinPath = path.join(
    __dirname,
    "..",
    "uploads",
    "Skins",
    `${uuid}.png`,
  );

  if (!fs.existsSync(skinPath)) {
    return res.status(404).send("Skin not found");
  }

  const skinBuffer = await fs.promises.readFile(skinPath);

  const headBuffer = await getHeadBuffer(skinBuffer);

  res.set("Content-Type", "image/png");
  res.send(headBuffer);
});

module.exports = router;
