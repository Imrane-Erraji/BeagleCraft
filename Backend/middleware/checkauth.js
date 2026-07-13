const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const token = req.cookies.token;

  console.log("Cookie header:", req.headers.cookie);
  console.log("Parsed cookies:", req.cookies);

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authenticated.",
    });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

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
