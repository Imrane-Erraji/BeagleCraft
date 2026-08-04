const express = require("express");
const multer = require("multer");
const path = require("path");
const JSONdb = require("simple-json-db");
const fs = require("fs");

const router = express.Router();
const db = new JSONdb("news.json");

const uploadsDir = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("This's not an image!"));
  },
});

router.post("/", upload.single("photo"), (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content || !req.file) {
      return res
        .status(400)
        .json({ seccess: false, error: "Missing fields or photo!" });
    }

    const id = Date.now().toString();
    const newsItem = {
      id,
      title,
      content,
      photo: `/uploads/${req.file.filename}`,
      date: new Date().toISOString(),
    };

    db.set(id, newsItem);

    res
      .status(201)
      .json({ success: true, Message: "New post created successfully !" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, Message: "something went wrong !" });
  }
});

router.get("/", (req, res) => {
  try {
    const allNewsObj = db.JSON() || {};

    const allNewsArray = Object.values(allNewsObj);

    allNewsArray.sort((a, b) => new Date(b.date) - new Date(a.date));

    const latestNews = allNewsArray.slice(0, 5);

    res.json(latestNews);
  } catch (err) {
    res.status(500).json({ success: false, Message: "something went wrong !" });
  }
});

router.get("/:id", (req, res) => {
  try {
    const { id } = req.params;
    const newsItem = db.get(id);
    if (!newsItem) {
      return res.status(404).json({ success: false, Message: "not found !" });
    }
    res.json(newsItem);
  } catch (err) {
    res.status(500).json({ success: false, Message: "something went wrong !" });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const { id } = req.params;
    const newsItem = db.get(id);
    if (!newsItem) {
      return res.status(404).json({ success: false, Message: "not found !" });
    }
    db.delete(id);
    res.json({ success: true, Message: "news deleted successfully !" });
  } catch (err) {
    res.status(500).json({ success: false, Message: "something went wrong !" });
  }
});

module.exports = router;
