const path = require("path");
const jwt = require("jsonwebtoken");
const GetUuid = require("../helpers/Player/GetUuid");
const CheckOnline = require("../helpers/Player/CheckOnline");
const SendMessage = require("../helpers/Player/SendMsg");
const { registerPlayer, checkPlayer } = require("../helpers/Db/db");
//const { SaveFile } = require("../helpers/savefile");
const { getSkin } = require("../helpers/Player/GetSkin");
const { skinTo2D } = require("../helpers/Player/SkinPreview");

const JWT_SECRET = process.env.JWT_SECRET || "123456";
const SERVERTAP_URL = process.env.SERVERTAP_URL || "http://localhost:4567/v1";
const SERVERTAP_KEY = process.env.SERVERTAP_KEY || "123456";

const pendingCodes = new Map();

const generateCode = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

exports.login = async (req, res) => {
  try {
    const username = req.body.username;
    if (!username)
      return res.status(400).json({
        success: false,
        message: "Username is required , please enter your ingame username .",
      });

    const uuid = await GetUuid(username);
    const Online = await CheckOnline(uuid);
    const code = generateCode();

    if (!uuid) {
      return res.status(400).json({
        success: false,
        message:
          "Username not found , this username have ever played BeagleBraft ?",
      });
    }

    if (!Online) {
      return res.status(400).json({
        success: false,
        message: "Username is offline , join the server and try again .",
      });
    }

    pendingCodes.set(uuid, {
      username,
      code,
      expires: Date.now() + 1000 * 60 * 5,
    });

    SendMessage(
      uuid,
      `§8[§6§lVERIFY§8] §7 Your verfication Code: §b§l§n${code}§r §8(§a✓ Type it in the website to verify §8)`,
    );

    return res.status(200).json({
      success: true,
      message: "Code sent",
    });
  } catch (err) {
    console.log(err);
  }
};

exports.verify = async (req, res) => {
  try {
    const code = req.body.code;
    if (!code)
      return res.status(400).json({
        success: false,
        message: "Code is required.",
      });

    const entry = [...pendingCodes.entries()].find(
      ([_, pending]) => pending.code === code,
    );

    if (!entry) {
      return res.status(400).json({
        success: false,
        message: "Code not found.",
      });
    }

    const [uuid, pending] = entry;

    if (pending.expires < Date.now()) {
      pendingCodes.delete(uuid);

      return res.status(400).json({
        success: false,
        message: "Verification code expired.",
      });
    }

    pendingCodes.delete(uuid);

    const token = jwt.sign(
      {
        uuid,
        username: pending.username,
      },
      //process.env.JWT_SECRET,
      "123456",
      {
        expiresIn: "30d",
      },
    );

    // Assuming checkPlayer is async, which is common for DB operations.
    if (!(await checkPlayer(uuid))) {
      try {
        const skinUrl = await getSkin(pending.username);
        if (skinUrl) {
          // Correctly await the async skin processing function and fix the typo.
          await skinTo2D(skinUrl, path.join(__dirname, '..', 'uploads', 'Skins', `${uuid}.png`), {
            slim: false,
            view: "front",
            overlay: true,
            scale: 16,
          });
        }
      } catch (err) {
        console.error("Error getting or processing skin:", err);
      }
      await registerPlayer(uuid, {
        username: pending.username,
        skin: `/uploads/Skins/${uuid}.png`,
      });
    }

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Logged in successfully.",
      user: {
        uuid,
        username: pending.username,
      },
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

exports.logout = async (req, res) => {
  try {
    res.clearCookie("token");

    return res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
