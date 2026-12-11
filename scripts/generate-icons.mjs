import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0;
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", idat),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
}

function clamp(v, lo = 0, hi = 1) {
  return Math.min(hi, Math.max(lo, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function blendOver(dst, sr, sg, sb, sa) {
  const a = clamp(sa);
  dst[0] = dst[0] * (1 - a) + sr * a;
  dst[1] = dst[1] * (1 - a) + sg * a;
  dst[2] = dst[2] * (1 - a) + sb * a;
}

function renderLiquidGlassIcon(size) {
  const buf = Buffer.alloc(size * size * 4);
  const half = size / 2;
  const px = 1 / size;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;
      const v = (y + 0.5) / size;

      // Deep night gradient base
      const dBase = Math.hypot(u - 0.28, v - 0.18);
      const tBase = clamp(dBase / 1.05);
      const col = [
        mix(20, 5, tBase),
        mix(56, 8, tBase),
        mix(78, 17, tBase),
      ];

      // Aurora teal orb (top-left)
      const dA = Math.hypot(u - 0.28, v - 0.26);
      const aA = (1 - smoothstep(0, 0.52, dA)) * 0.68;
      blendOver(col, 45, 212, 191, aA);

      // Violet orb (bottom-right)
      const dB = Math.hypot(u - 0.76, v - 0.74);
      const aB = (1 - smoothstep(0, 0.54, dB)) * 0.68;
      blendOver(col, 139, 92, 246, aB);

      // Liquid Glass center sphere
      const dx = (x + 0.5 - half) / size;
      const dy = (y + 0.5 - half) / size;
      const r = Math.hypot(dx, dy);

      const sphereR = 0.335;
      const sphereAlpha = 1 - smoothstep(sphereR - px * 1.2, sphereR + px * 1.2, r);
      if (sphereAlpha > 0) {
        const glassT = clamp((u + v) * 0.5);
        const fillA = mix(0.28, 0.11, glassT) * sphereAlpha;
        blendOver(col, 255, 255, 255, fillA);

        // Specular catchlight near top-left of sphere
        const sx = (dx + 0.085) / 0.14;
        const sy = (dy + 0.145) / 0.065;
        const spec = (1 - smoothstep(0, 1, Math.hypot(sx, sy))) * 0.28 * sphereAlpha;
        blendOver(col, 255, 255, 255, spec);
      }

      // Crisp specular sphere rim
      const rimDist = Math.abs(r - sphereR);
      const rimAlpha = (1 - smoothstep(0, px * 2.2, rimDist)) * 0.45;
      blendOver(col, 255, 255, 255, rimAlpha);

      // Progress track ring
      const ringR = 0.246;
      const ringHalfW = 0.02;
      const ringDist = Math.abs(r - ringR);
      const trackAlpha =
        (1 - smoothstep(ringHalfW - px, ringHalfW + px, ringDist)) * 0.2;
      blendOver(col, 255, 255, 255, trackAlpha);

      // Active 270-degree luminous arc (from 12 o'clock clockwise to 9 o'clock)
      let angle = Math.atan2(dy, dx) + Math.PI / 2;
      if (angle < 0) angle += Math.PI * 2;
      const inArc = angle <= Math.PI * 1.5;

      let arcCoverage = 0;
      if (inArc) {
        arcCoverage = 1 - smoothstep(ringHalfW - px, ringHalfW + px, ringDist);
      }
      // Rounded endcaps at 0 (top) and 1.5*PI (left)
      const capStart = Math.hypot(dx, dy + ringR);
      const capEnd = Math.hypot(dx + ringR, dy);
      const capAlpha = Math.max(
        1 - smoothstep(ringHalfW - px, ringHalfW + px, capStart),
        1 - smoothstep(ringHalfW - px, ringHalfW + px, capEnd)
      );
      arcCoverage = Math.max(arcCoverage, capAlpha);

      if (arcCoverage > 0) {
        const gT = clamp(angle / (Math.PI * 1.5));
        const ar = mix(56, 167, gT);
        const ag = mix(189, 139, gT);
        const ab = mix(248, 250, gT);
        blendOver(col, ar, ag, ab, arcCoverage);
      }

      // Glowing white droplet at leading tip (9 o'clock)
      const dropAlpha = 1 - smoothstep(0.022 - px, 0.022 + px, capEnd);
      if (dropAlpha > 0) {
        blendOver(col, 255, 255, 255, dropAlpha);
      }

      const idx = (y * size + x) * 4;
      buf[idx] = Math.round(clamp(col[0], 0, 255));
      buf[idx + 1] = Math.round(clamp(col[1], 0, 255));
      buf[idx + 2] = Math.round(clamp(col[2], 0, 255));
      buf[idx + 3] = 255;
    }
  }

  return encodePNG(size, size, buf);
}

const publicDir = path.resolve(process.cwd(), "public");
const targets = [
  { name: "icon-512.png", size: 512 },
  { name: "icon-192.png", size: 192 },
  { name: "apple-touch-icon.png", size: 180 },
];

for (const t of targets) {
  const png = renderLiquidGlassIcon(t.size);
  fs.writeFileSync(path.join(publicDir, t.name), png);
  console.log(`Generated public/${t.name} (${t.size}x${t.size}, ${png.length} bytes)`);
}
