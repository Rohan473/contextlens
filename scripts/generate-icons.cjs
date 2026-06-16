const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const iconsDir = path.join(__dirname, '..', 'src-tauri', 'icons');

if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

async function generateIcons() {
  const svg = `<svg width="256" height="256" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:#7aa2f7;stop-opacity:1" />
        <stop offset="100%" style="stop-color:#414868;stop-opacity:1" />
      </linearGradient>
    </defs>
    <rect width="256" height="256" rx="32" fill="url(#bg)"/>
    <circle cx="128" cy="100" r="40" fill="white" opacity="0.9"/>
    <circle cx="128" cy="128" r="25" fill="white" opacity="0.9"/>
    <circle cx="128" cy="150" r="15" fill="white" opacity="0.9"/>
    <rect x="88" y="170" width="80" height="60" rx="8" fill="white" opacity="0.9"/>
    <circle cx="108" cy="190" r="8" fill="#7aa2f7"/>
    <circle cx="148" cy="190" r="8" fill="#7aa2f7"/>
  </svg>`;

  const sizes = [
    { name: '32x32.png', size: 32 },
    { name: '128x128.png', size: 128 },
    { name: '128x128@2x.png', size: 256 },
    { name: 'icon.png', size: 256 },
  ];

  console.log('Generating icons...');

  for (const { name, size } of sizes) {
    await sharp(Buffer.from(svg))
      .resize(size, size)
      .png()
      .toFile(path.join(iconsDir, name));
    console.log(`Created ${name}`);
  }

  // Build a real ICO container (ICONDIR + ICONDIRENTRY headers) embedding
  // PNG-compressed frames, which is the format Windows has supported since Vista.
  const icoSizes = [16, 32, 48, 256];
  const pngBuffers = await Promise.all(
    icoSizes.map((size) => sharp(Buffer.from(svg)).resize(size, size).png().toBuffer())
  );

  const headerSize = 6 + 16 * icoSizes.length;
  let offset = headerSize;
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(icoSizes.length, 4); // image count

  icoSizes.forEach((size, i) => {
    const entryOffset = 6 + 16 * i;
    const png = pngBuffers[i];
    header.writeUInt8(size >= 256 ? 0 : size, entryOffset); // width
    header.writeUInt8(size >= 256 ? 0 : size, entryOffset + 1); // height
    header.writeUInt8(0, entryOffset + 2); // color count
    header.writeUInt8(0, entryOffset + 3); // reserved
    header.writeUInt16LE(1, entryOffset + 4); // planes
    header.writeUInt16LE(32, entryOffset + 6); // bit count
    header.writeUInt32LE(png.length, entryOffset + 8); // bytes in resource
    header.writeUInt32LE(offset, entryOffset + 12); // offset
    offset += png.length;
  });

  const ico = Buffer.concat([header, ...pngBuffers]);
  fs.writeFileSync(path.join(iconsDir, 'icon.ico'), ico);
  console.log('Created icon.ico (real ICO container)');

  console.log('All icons generated successfully!');
}

generateIcons().catch(console.error);