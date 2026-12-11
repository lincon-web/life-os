
import sharp from "sharp";

const source = "public/life-os-icon.svg";

for (const size of [192, 512]) {
  const radius = Math.round(size * 0.22);

  const mask = Buffer.from(`
    <svg width="${size}" height="${size}">
      <rect
        width="${size}"
        height="${size}"
        rx="${radius}"
        ry="${radius}"
        fill="white"
      />
    </svg>
  `);

  await sharp(source)
    .resize(size, size)
    .composite([
      {
        input: await sharp(mask).png().toBuffer(),
        blend: "dest-in",
      },
    ])
    .png()
    .toFile(`public/icon-${size}.png`);

  console.log(`Generated rounded icon-${size}.png`);
}
