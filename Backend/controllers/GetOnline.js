const axios = require("axios");

const SERVERTAP_URL = process.env.SERVERTAP_URL;
const SERVERTAP_KEY = process.env.SERVERTAP_KEY;

function cleanResponse(response) {
  return response.map((player) => ({
    username: player.displayName.replace(/§./g, ""),
    uuid: player.uuid,
  }));
}

exports.GetOnline = async (req, res) => {
  try {
    const response = await axios.get(`${SERVERTAP_URL}/players/`, {
      headers: {
        accept: "application/json",
        key: SERVERTAP_KEY,
      },
    });
    return res.status(200).json(cleanResponse(response.data));
  } catch (error) {
    console.error("[Error]", error);
  }
};
