const { Jimp, ResizeStrategy } = require("jimp");
const fs = require("fs");
const path = require("path");

function buildUV(slim) {
  const armW = slim ? 3 : 4;
  return {
    head: {
      base: [8, 8, 8, 8],
      overlay: [40, 8, 8, 8],
      baseBack: [24, 8, 8, 8],
      overlayBack: [56, 8, 8, 8],
    },
    body: {
      base: [20, 20, 8, 12],
      overlay: [20, 36, 8, 12],
      baseBack: [32, 20, 8, 12],
      overlayBack: [32, 36, 8, 12],
    },
    armR: {
      base: [44, 20, armW, 12],
      overlay: [44, 36, armW, 12],
      baseBack: [48, 20, armW, 12],
      overlayBack: [48, 36, armW, 12],
    },
    armL64: {
      base: [36, 52, armW, 12],
      overlay: [52, 52, armW, 12],
      baseBack: [44, 52, armW, 12],
      overlayBack: [60, 52, armW, 12],
    },
    legR: {
      base: [4, 20, 4, 12],
      overlay: [4, 36, 4, 12],
      baseBack: [12, 20, 4, 12],
      overlayBack: [12, 36, 4, 12],
    },
    legL64: {
      base: [20, 52, 4, 12],
      overlay: [4, 52, 4, 12],
      baseBack: [28, 52, 4, 12],
      overlayBack: [12, 52, 4, 12],
    },
  };
}

/**
 * Render a raw Minecraft skin (64x64 or 64x32) into a flat 2D body PNG.
 * @param {string} inputPath  path to the skin PNG
 * @param {string} outputPath path to write the rendered PNG (must end in .png)
 * @param {object} opts       { slim=false, view='front'|'back', overlay=true, scale=14 }
 */
async function skinTo2D(inputPath, outputPath, opts = {}) {
  const { slim = false, view = "front", overlay = true, scale = 14 } = opts;

  const outputDir = path.dirname(outputPath);
  fs.mkdirSync(outputDir, { recursive: true });

  const skin = await Jimp.read(inputPath);
  const isLegacy = skin.bitmap.height === 32;
  const uv = buildUV(slim);
  const armW = slim ? 3 : 4;
  const back = view === "back";

  const pick = (part, layer) =>
    back
      ? layer === "base"
        ? part.baseBack
        : part.overlayBack
      : layer === "base"
        ? part.base
        : part.overlay;

  const crop = ([x, y, w, h]) => {
    if (x + w > skin.bitmap.width || y + h > skin.bitmap.height) return null;
    return skin.clone().crop({ x, y, w, h });
  };

  const bodyW = 8,
    headH = 8,
    bodyH = 12,
    legH = 12;
  const totalW = armW * 2 + bodyW;
  const totalH = headH + bodyH + legH;
  const pad = 2;

  const canvas = new Jimp({
    width: (totalW + pad * 2) * scale,
    height: (totalH + pad * 2) * scale,
    color: 0x00000000,
  });

  const paste = (uvDef, dx, dy, w, h, mirror = false) => {
    const piece = crop(uvDef);
    if (!piece) return;
    piece.resize({
      w: w * scale,
      h: h * scale,
      mode: ResizeStrategy.NEAREST_NEIGHBOR,
    });
    if (mirror) piece.flip({ horizontal: true, vertical: false });
    canvas.composite(piece, (dx + pad) * scale, (dy + pad) * scale);
  };

  const headX = armW,
    bodyX = armW,
    armLX = 0,
    armRX = armW + bodyW;
  const legLX = armW,
    legRX = armW + bodyW / 2;
  const headY = 0,
    bodyY = headH,
    legY = headH + bodyH;

  // legs
  paste(pick(uv.legR, "base"), legLX, legY, 4, legH);
  if (isLegacy) paste(pick(uv.legR, "base"), legRX, legY, 4, legH, true);
  else paste(pick(uv.legL64, "base"), legRX, legY, 4, legH);

  // arms
  paste(pick(uv.armR, "base"), armLX, bodyY, armW, bodyH);
  if (isLegacy) paste(pick(uv.armR, "base"), armRX, bodyY, armW, bodyH, true);
  else paste(pick(uv.armL64, "base"), armRX, bodyY, armW, bodyH);

  // body + head
  paste(pick(uv.body, "base"), bodyX, bodyY, bodyW, bodyH);
  paste(pick(uv.head, "base"), headX, headY, 8, 8);

  // overlay layer (hat/jacket/sleeves/pants)
  if (overlay) {
    if (!isLegacy) {
      paste(pick(uv.legR, "overlay"), legLX, legY, 4, legH);
      paste(pick(uv.legL64, "overlay"), legRX, legY, 4, legH);
      paste(pick(uv.armR, "overlay"), armLX, bodyY, armW, bodyH);
      paste(pick(uv.armL64, "overlay"), armRX, bodyY, armW, bodyH);
      paste(pick(uv.body, "overlay"), bodyX, bodyY, bodyW, bodyH);
    }
    paste(pick(uv.head, "overlay"), headX, headY, 8, 8);
  }

  await canvas.write(outputPath);
}

module.exports = { skinTo2D };
