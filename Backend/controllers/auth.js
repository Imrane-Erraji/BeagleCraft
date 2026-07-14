const jwt = require("jsonwebtoken");
const GetUuid = require("../middleware/Player/GetUuid");
const CheckOnline = require("../middleware/Player/CheckOnline");
const SendMessage = require("../middleware/Player/SendMsg");
const { registerPlayer, checkPlayer } = require("../middleware/Db/db");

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
        message: "Username is required.",
      });

    const uuid = await GetUuid(username);
    const Online = await CheckOnline(uuid);
    const code = generateCode();

    if (!uuid) {
      return res.status(400).json({
        success: false,
        message: "Username not found.",
      });
    }

    if (!Online) {
      return res.status(400).json({
        success: false,
        message: "User is not online.",
      });
    }

    pendingCodes.set(uuid, {
      username,
      code,
      expires: Date.now() + 1000 * 60 * 5,
    });

    SendMessage(uuid, `Your login code is ${code}`);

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
      process.env.JWT_SECRET,
      {
        expiresIn: "30d",
      },
    );

    if (!checkPlayer(uuid)) {
      registerPlayer(uuid, pending.username);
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
