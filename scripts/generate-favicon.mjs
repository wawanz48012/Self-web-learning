import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";

const SIZE = 512;
const SCALE = 2.2;
const OFFSET_X = 256 - 110 * SCALE;
const OFFSET_Y = 256 - 97 * SCALE;
const STROKE = 10 * SCALE;

const COLORS = {
  yellow: [250, 204, 21],
  blue: [56, 189, 248],
  violet: [139, 92, 246],
  orange: [249, 115, 22],
  background: [31, 36, 48],
};

function hexagon(cx, cy, r) {
  const points = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = (-90 + i * 60) * (Math.PI / 180);
    points.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
  }
  return points;
}

function segments(points, color) {
  return points.map((point, i) => [point, points[(i + 1) % points.length], color]);
}

const drawList = [
  ...segments(hexagon(65, 136, 52), COLORS.violet),
  ...segments(hexagon(155, 136, 52), COLORS.blue),
  ...segments(hexagon(110, 58, 52), COLORS.yellow),
  [[155, 84], [110, 110], COLORS.yellow],
  [[110, 110], [110, 162], COLORS.blue],
  [[65, 84], [110, 110], COLORS.violet],
  ...segments(hexagon(110, 110, 38), COLORS.orange),
];

function distanceToSegment(px, py, [x1, y1], [x2, y2]) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSq = dx * dx + dy * dy;
  let t = lengthSq === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / lengthSq;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return Math.hypot(px - cx, py - cy);
}

const pixels = new Uint8Array(SIZE * SIZE * 4);
for (let y = 0; y < SIZE; y += 1) {
  for (let x = 0; x < SIZE; x += 1) {
    let [r, g, b] = COLORS.background;
    const vx = (x + 0.5 - OFFSET_X) / SCALE;
    const vy = (y + 0.5 - OFFSET_Y) / SCALE;
    for (const [start, end, color] of drawList) {
      const dist = distanceToSegment(vx, vy, start, end) * SCALE;
      const alpha = Math.max(0, Math.min(1, STROKE / 2 + 0.5 - dist));
      if (alpha > 0) {
        r = r * (1 - alpha) + color[0] * alpha;
        g = g * (1 - alpha) + color[1] * alpha;
        b = b * (1 - alpha) + color[2] * alpha;
      }
    }
    const i = (y * SIZE + x) * 4;
    pixels[i] = Math.round(r);
    pixels[i + 1] = Math.round(g);
    pixels[i + 2] = Math.round(b);
    pixels[i + 3] = 255;
  }
}

const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(SIZE, 0);
ihdr.writeUInt32BE(SIZE, 4);
ihdr[8] = 8;
ihdr[9] = 6;

const raw = Buffer.alloc(SIZE * (SIZE * 4 + 1));
for (let y = 0; y < SIZE; y += 1) {
  raw[y * (SIZE * 4 + 1)] = 0;
  Buffer.from(pixels.buffer, y * SIZE * 4, SIZE * 4).copy(raw, y * (SIZE * 4 + 1) + 1);
}

const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);

writeFileSync(new URL("../public/favicon.png", import.meta.url), png);
console.log(`Generated public/favicon.png (${png.length} bytes)`);
