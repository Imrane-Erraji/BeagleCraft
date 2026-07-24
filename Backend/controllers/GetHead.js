const sharp = require("sharp");

exports.getHeadBuffer = async (skinBuffer) => {
  const metadata = await sharp(skinBuffer).metadata();
  const width = metadata.width;

  const scale = width / 16;

  const headLeft = Math.round(4 * scale);
  const headTop = 0;
  const headWidth = Math.round(8 * scale);
  const headHeight = Math.round(8 * scale);

  const head = sharp(skinBuffer).extract({
    left: headLeft,
    top: headTop,
    width: headWidth,
    height: headHeight,
  });

  return head.png().toBuffer();
};
