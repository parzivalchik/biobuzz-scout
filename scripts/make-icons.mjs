// Draws the app icon (amber honeycomb hexagon on dark) as PNGs with no dependencies.
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};

// Point-in-pointy-topped regular hexagon test, radius r centred at (0,0).
const inHex = (x, y, r) => {
  const ax = Math.abs(x), ay = Math.abs(y);
  const w = (Math.sqrt(3) / 2) * r;
  return ax <= w && ay <= r - ax / Math.sqrt(3);
};

function icon(size) {
  const bg = [11, 13, 18], amber = [255, 183, 3], dark = [30, 24, 8];
  const rows = [];
  const ss = 3; // supersampling for smooth edges
  for (let py = 0; py < size; py++) {
    const row = Buffer.alloc(1 + size * 3);
    for (let px = 0; px < size; px++) {
      const acc = [0, 0, 0];
      for (let sy = 0; sy < ss; sy++)
        for (let sx = 0; sx < ss; sx++) {
          const x = (px + (sx + 0.5) / ss) / size - 0.5;
          const y = (py + (sy + 0.5) / ss) / size - 0.5;
          let c = bg;
          if (inHex(x, y, 0.36)) c = amber;
          if (inHex(x, y, 0.27)) c = dark;
          if (inHex(x, y, 0.15)) c = amber;
          acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2];
        }
      for (let i = 0; i < 3; i++) row[1 + px * 3 + i] = Math.round(acc[i] / (ss * ss));
    }
    rows.push(row);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(Buffer.concat(rows))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

writeFileSync('public/icon-192.png', icon(192));
writeFileSync('public/icon-512.png', icon(512));
writeFileSync('public/apple-touch-icon.png', icon(180));
console.log('icons written');
