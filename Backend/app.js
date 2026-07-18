require("dotenv").config();
const express = require("express");
const path = require("path");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const ratelimiter = require("express-rate-limit");

// Route imports
const authRoutes = require("./routes/auth");
const statsRoutes = require("./routes/stats");
const leaderboardRoutes = require("./routes/leaderboard");
const newsRoutes = require("./routes/news"); // NEWS

const limiter = ratelimiter({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 100,
  message: "Bro chill, too many requests! 🐌",
});

const app = express();
app.use(
  cors({
    origin: "http://127.0.0.1:5500", // or the port your frontend uses
    credentials: true,
  }),
);
app.use(helmet());
app.use(cookieParser());
app.use(express.json());
app.use(limiter);

// Serve static files from the 'uploads' directory
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/news", newsRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something broke internally! 🛠️" });
});

module.exports = app;
