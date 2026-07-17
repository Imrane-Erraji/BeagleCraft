const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");

const JWT_SECRET = process.env.JWT_SECRET || "123456";

module.exports = (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authenticated.",
    });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);

    req.user = {
      uuid: payload.uuid,
      username: payload.username,
    };

    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid token.",
    });
  }
};
