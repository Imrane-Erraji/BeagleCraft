const express = require("express");
const Parse = require("../helpers/Player/stats/ParsePAPI"); // Corrected import
const router = express.Router();

router.get("/:uuid", async (req, res) => {
  const uuid = req.params.uuid;
  const data = await Parse(uuid, "%vault_rank%");
  res.json(data);
});

module.exports = router;
