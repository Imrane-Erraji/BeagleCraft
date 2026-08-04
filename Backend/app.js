// Imports dependencies
const dotenv = require("dotenv").config();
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
const getHeadRoutes = require("./routes/GetHead");
const GetOnline = require("./routes/GetOnline");
const adminRoutes = require("./routes/admin");
const GetRank = require("./routes/GetRank");

// Imports middleware
const limiter = ratelimiter({
  windowMs: 5 * 60 * 1000,
  max: 1000,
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
app.use("/css", express.static(path.join(__dirname, "..", "frontend", "css")));
app.use(
  "/scripts",
  express.static(path.join(__dirname, "..", "frontend", "scripts")),
);
app.use(
  "/assets",
  express.static(path.join(__dirname, "..", "frontend", "assets")),
);
app.use(
  "/webfonts",
  express.static(path.join(__dirname, "..", "frontend", "webfonts")),
);
app.use(
  express.static(path.join(__dirname, "..", "frontend", "pages"), {
    extensions: ["html", "htm"],
    index: "news.html",
  }),
);

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "pages", "news.html"));
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/gethead", getHeadRoutes);
app.use("/api/GetOnline", GetOnline);
app.use("/admin", adminRoutes);
app.use("/api/GetRank", GetRank);

// Debug
console.log(
  "[DEBUGGER] ENVIRONMENT: ",
  process.env.PORT,
  process.env.JWT_SECRET,
  process.env.SERVERTAP_URL,
  process.env.SERVERTAP_KEY,
);
console.log("[DEBUGGER] ENVIRONMENT VARIABLES CHECK: ", dotenv);
console.log("[DEBUGGER] location: ", process.cwd());
console.log("[DEBUGGER] env path: ", __dirname);

//Not found handler
app.use((req, res, next) => {
  res.status(404);
  res.sendFile(path.join(__dirname, "..", "frontend", "errors", "404.html"));
});

// Error handler
app.use((err, req, res, next) => {
  console.error("[Error] " + err.stack);
  res.sendFile(path.join(__dirname, "..", "frontend", "errors", "500.html"));
});

module.exports = app;
