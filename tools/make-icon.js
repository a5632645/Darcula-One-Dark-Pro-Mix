'use strict';

/**
 * Draws the extension icon (128x128 PNG) without any dependency:
 * Darcula grey chrome + One Dark Pro syntax bars.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const SIZE = 128;
const R = 22; // corner radius

const DAS = {
  editor: [0x2b, 0x2b, 0x2b],
  panel: [0x3c, 0x3f, 0x41],
  border: [0x32, 0x32, 0x32],
  lineNumber: [0x60, 0x63, 0x66],
};
const OD = {
  purple: [0xc6, 0x78, 0xdd],
  blue: [0x61, 0xaf, 0xef],
  green: [0x98, 0xc3, 0x79],
  orange: [0xd1, 0x9a, 0x66],
  gray: [0xab, 0xb2, 0xbf],
  yellow: [0xe5, 0xc0, 0x7b],
};

const px = Buffer.alloc(SIZE * SIZE * 4, 0);

function set(x, y, color, alpha = 255) {
  if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
  const i = (y * SIZE + x) * 4;
  px[i] = color[0];
  px[i + 1] = color[1];
  px[i + 2] = color[2];
  px[i + 3] = alpha;
}

function rect(x0, y0, w, h, color) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) set(x, y, color);
}

function roundedMask() {
  // 1 = inside, used to clear the corners
  const inside = new Uint8Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const cx = Math.min(x, SIZE - 1 - x);
      const cy = Math.min(y, SIZE - 1 - y);
      if (cx >= R || cy >= R) {
        inside[y * SIZE + x] = 1;
        continue;
      }
      const dx = R - cx;
      const dy = R - cy;
      inside[y * SIZE + x] = dx * dx + dy * dy <= R * R ? 1 : 0;
    }
  }
  return inside;
}

function draw() {
  const inside = roundedMask();

  // background: Darcula editor surface with a panel strip on the left
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (!inside[y * SIZE + x]) continue;
      set(x, y, x < 14 ? DAS.panel : DAS.editor);
    }
  }
  // left gutter separator
  rect(13, 0, 1, SIZE, DAS.border);

  // "code" rows: line number dot + syntax bar
  const rows = [
    { y: 30, num: OD.yellow, bars: [[26, 34, OD.purple]] },
    { y: 50, num: OD.gray, bars: [[26, 26, OD.blue], [56, 30, OD.green]] },
    { y: 70, num: OD.gray, bars: [[26, 46, OD.orange], [76, 18, OD.gray]] },
    { y: 90, num: OD.gray, bars: [[26, 22, OD.gray], [52, 44, OD.blue]] },
  ];

  for (const row of rows) {
    rect(4, row.y + 3, 6, 3, DAS.lineNumber);
    for (const [x, w, color] of row.bars) rect(x, row.y, w, 8, color);
  }

  // bottom status bar strip
  rect(0, 112, SIZE, 16, DAS.panel);
  rect(20, 119, 46, 3, OD.purple);
  rect(72, 119, 22, 3, OD.green);
}

/* ---------------- PNG encoding ---------------- */

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePng() {
  const raw = Buffer.alloc((SIZE * 4 + 1) * SIZE);
  for (let y = 0; y < SIZE; y++) {
    raw[y * (SIZE * 4 + 1)] = 0; // filter: none
    px.copy(raw, y * (SIZE * 4 + 1) + 1, y * SIZE * 4, (y + 1) * SIZE * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(SIZE, 0);
  ihdr.writeUInt32BE(SIZE, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

draw();
const out = path.join(__dirname, '..', 'darcula-onedark-mix', 'icon.png');
fs.writeFileSync(out, encodePng());
console.log(`icon written: ${path.relative(process.cwd(), out)}`);
