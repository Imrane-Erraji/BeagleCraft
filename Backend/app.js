// Imports dependencies

require("dotenv").config();
const express = require("express");
const path = require("path");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const ratelimiter = require("express-rate-limit");

// Imports routes
const authRoutes = require("./routes/auth");
const statsRoutes = require("./routes/stats");
const leaderboardRoutes = require("./routes/leaderboard");
const newsRoutes = require("./routes/news");

// Imports middleware
const limiter = ratelimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Bro chill, too many requests! 🐌",
});

// Initializes the app and sets up helpers
const app = express();
app.use(
  cors({
    origin: "http://127.0.0.1:5500",
    credentials: true,
  }),
);
app.use(helmet());
app.use(cookieParser());
app.use(express.json());
app.use(limiter);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(
  express.static(path.join(__dirname, "frontend"), {
    extensions: ["html", "htm"],
    index: "home.html", // default page
  }),
);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/news", newsRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error("[Error] " + err.stack);
  res.status(500).json({ error: "Something broke internally! 🛠️" });
});

module.exports = app;
