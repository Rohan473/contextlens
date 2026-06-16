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

  // Create ICO file (simplified - just a PNG renamed)
  // For proper ICO, you'd need a more complex solution
  await sharp(Buffer.from(svg))
    .resize(256, 256)
    .png()
    .toFile(path.join(iconsDir, 'icon.ico'));
  console.log('Created icon.ico (PNG format)');

  console.log('All icons generated successfully!');
}

generateIcons().catch(console.error);