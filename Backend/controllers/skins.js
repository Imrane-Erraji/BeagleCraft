const GetSkin = require("../helpers/Player/GetSkin");

exports.getSkin = async (req, res) => {
  try {
    const { username } = req.user;
    const skin = await GetSkin(username);
    return res.status(200).json({
      success: true,
      data: {
        skin,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
