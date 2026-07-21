const fs = require("fs");
const path = require("path");
const { pipeline } = require("stream/promises");

async function SaveFile(url, folder, fileName) {
  fs.mkdirSync(folder, { recursive: true });

  const fullPath = path.join(folder, fileName);

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Bro, fetch failed: ${res.status}`);

  await pipeline(res.body, fs.createWriteStream(fullPath));
}

module.exports = { SaveFile };
