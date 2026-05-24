const fs = require('fs');
const path = require('path');
const { createCanvas } = require('@napi-rs/canvas');
const pngToIco = require('png-to-ico');

const BUILD_DIR = path.join(__dirname, 'build');
fs.mkdirSync(BUILD_DIR, { recursive: true });

function drawIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const cx = size / 2, cy = size / 2;

  // Transparent background (no fill)

  // Clock radius — matches original clock.png (near full-bleed)
  const R  = size * 0.44;
  const lw = size * 0.055;

  ctx.strokeStyle = '#fff';
  ctx.lineCap = 'round';

  // Outer ring
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.lineWidth = lw;
  ctx.stroke();

  // Minute hand → 12 o'clock (straight up)
  const minA = -Math.PI / 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minA) * R * 0.68, cy + Math.sin(minA) * R * 0.68);
  ctx.lineWidth = lw * 0.65;
  ctx.stroke();

  // Hour hand → ~4 o'clock (lower-right, matching original clock.png)
  const hourA = Math.PI / 5.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourA) * R * 0.52, cy + Math.sin(hourA) * R * 0.52);
  ctx.lineWidth = lw * 0.8;
  ctx.stroke();

  return canvas.toBuffer('image/png');
}

async function main() {
  const sizes = [16, 24, 32, 48, 64, 128, 256];
  const buffers = sizes.map(drawIcon);

  fs.writeFileSync(path.join(BUILD_DIR, 'icon.png'), buffers[buffers.length - 1]);

  const ico = await pngToIco(buffers);
  fs.writeFileSync(path.join(BUILD_DIR, 'icon.ico'), ico);
  console.log('Icon generated');
}

main().catch(e => { console.error(e.message); process.exit(1); });
