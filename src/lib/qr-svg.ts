/**
 * Zero-dependency ISO/IEC 18004 QR Code encoder & compact single-<path> SVG renderer
 * for Cloudflare Workers (`<= 4 KB` output, no external APIs or runtime dependencies).
 *
 * Supports Versions 1–10 (21×21 to 57×57), UTF-8 Byte mode, Error Correction L & M,
 * GF(256) Reed-Solomon multi-block interleaving, (15,5) Format BCH, (18,6) Version BCH,
 * and full 8-mask evaluation across all 4 ISO penalty rules (N1–N4).
 */

export type QrEcLevel = 'L' | 'M';

export interface QrRenderOptions {
  ecLevel?: QrEcLevel;
  margin?: number;
}

export interface QrMatrix {
  version: number;
  size: number;
  ecLevel: QrEcLevel;
  mask: number;
  /** Row-major matrix (`size` rows of length `size`), `1` = dark, `0` = light. */
  modules: Uint8Array[];
  /** `1` where the cell is a fixed function module (finder, separator, timing, alignment, format/version, dark module). */
  isFunction: Uint8Array[];
  dataCodewords: Uint8Array;
  interleavedCodewords: Uint8Array;
}

interface VersionSpec {
  ecPerBlock: number;
  g1Blocks: number;
  g1DataCw: number;
  g2Blocks: number;
  g2DataCw: number;
}

/** ISO/IEC 18004 Table 9 specs for Versions 1–10 (1-indexed at `[version - 1]`). */
const VERSION_SPECS: Record<QrEcLevel, readonly VersionSpec[]> = {
  L: [
    { ecPerBlock: 7, g1Blocks: 1, g1DataCw: 19, g2Blocks: 0, g2DataCw: 0 }, // V1 (cap 17 B)
    { ecPerBlock: 10, g1Blocks: 1, g1DataCw: 34, g2Blocks: 0, g2DataCw: 0 }, // V2 (cap 32 B)
    { ecPerBlock: 15, g1Blocks: 1, g1DataCw: 55, g2Blocks: 0, g2DataCw: 0 }, // V3 (cap 53 B)
    { ecPerBlock: 20, g1Blocks: 1, g1DataCw: 80, g2Blocks: 0, g2DataCw: 0 }, // V4 (cap 78 B)
    { ecPerBlock: 26, g1Blocks: 1, g1DataCw: 108, g2Blocks: 0, g2DataCw: 0 }, // V5 (cap 106 B)
    { ecPerBlock: 18, g1Blocks: 2, g1DataCw: 68, g2Blocks: 0, g2DataCw: 0 }, // V6 (cap 134 B)
    { ecPerBlock: 20, g1Blocks: 2, g1DataCw: 78, g2Blocks: 0, g2DataCw: 0 }, // V7 (cap 154 B)
    { ecPerBlock: 24, g1Blocks: 2, g1DataCw: 97, g2Blocks: 0, g2DataCw: 0 }, // V8 (cap 192 B)
    { ecPerBlock: 30, g1Blocks: 2, g1DataCw: 116, g2Blocks: 0, g2DataCw: 0 }, // V9 (cap 230 B)
    { ecPerBlock: 18, g1Blocks: 2, g1DataCw: 68, g2Blocks: 2, g2DataCw: 69 } // V10 (cap 271 B)
  ],
  M: [
    { ecPerBlock: 10, g1Blocks: 1, g1DataCw: 16, g2Blocks: 0, g2DataCw: 0 }, // V1 (cap 14 B)
    { ecPerBlock: 16, g1Blocks: 1, g1DataCw: 28, g2Blocks: 0, g2DataCw: 0 }, // V2 (cap 26 B)
    { ecPerBlock: 26, g1Blocks: 1, g1DataCw: 44, g2Blocks: 0, g2DataCw: 0 }, // V3 (cap 42 B)
    { ecPerBlock: 18, g1Blocks: 2, g1DataCw: 32, g2Blocks: 0, g2DataCw: 0 }, // V4 (cap 62 B)
    { ecPerBlock: 24, g1Blocks: 2, g1DataCw: 43, g2Blocks: 0, g2DataCw: 0 }, // V5 (cap 84 B)
    { ecPerBlock: 16, g1Blocks: 4, g1DataCw: 27, g2Blocks: 0, g2DataCw: 0 }, // V6 (cap 106 B)
    { ecPerBlock: 18, g1Blocks: 4, g1DataCw: 31, g2Blocks: 0, g2DataCw: 0 }, // V7 (cap 122 B)
    { ecPerBlock: 22, g1Blocks: 2, g1DataCw: 38, g2Blocks: 2, g2DataCw: 39 }, // V8 (cap 152 B)
    { ecPerBlock: 22, g1Blocks: 3, g1DataCw: 36, g2Blocks: 2, g2DataCw: 37 }, // V9 (cap 180 B)
    { ecPerBlock: 26, g1Blocks: 4, g1DataCw: 43, g2Blocks: 1, g2DataCw: 44 } // V10 (cap 213 B)
  ]
};

/** Alignment pattern center coordinates for Versions 1–10 (ISO/IEC 18004 Annex E). */
const ALIGNMENT_COORDS: readonly (readonly number[])[] = [
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50]
];

// GF(256) lookup tables with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11d)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_EXP[i + 255] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  GF_EXP[510] = 1;
})();

export function gfMul(a: number, b: number): number {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

const GEN_CACHE = new Map<number, Uint8Array>();

export function reedSolomonGenerator(degree: number): Uint8Array {
  const cached = GEN_CACHE.get(degree);
  if (cached) return cached;
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const root = GF_EXP[i];
    const next = new Uint8Array(poly.length + 1);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  const tail = poly.subarray(1);
  GEN_CACHE.set(degree, tail);
  return tail;
}

export function reedSolomonEncode(data: Uint8Array, degree: number): Uint8Array {
  const gen = reedSolomonGenerator(degree);
  const rem = new Uint8Array(degree);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    rem.copyWithin(0, 1);
    rem[degree - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < degree; j++) {
        rem[j] ^= gfMul(gen[j], factor);
      }
    }
  }
  return rem;
}

/** Computes the 15-bit BCH Format Information word (XOR masked with 0x5412). */
export function computeFormatBits(ecLevel: QrEcLevel, mask: number): number {
  const ecBits = ecLevel === 'L' ? 0b01 : 0b00;
  const data = (ecBits << 3) | (mask & 0b111);
  let rem = data << 10;
  for (let bit = 14; bit >= 10; bit--) {
    if ((rem >> bit) & 1) rem ^= 0x537 << (bit - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

/** Computes the 18-bit Golay (18,6) Version Information word for Versions 7+. */
export function computeVersionBits(version: number): number {
  let rem = version << 12;
  for (let bit = 17; bit >= 12; bit--) {
    if ((rem >> bit) & 1) rem ^= 0x1f25 << (bit - 12);
  }
  return (version << 12) | rem;
}

function totalDataCodewords(spec: VersionSpec): number {
  return spec.g1Blocks * spec.g1DataCw + spec.g2Blocks * spec.g2DataCw;
}

function byteCapacity(version: number, spec: VersionSpec): number {
  const countBits = version <= 9 ? 8 : 16;
  return Math.floor((totalDataCodewords(spec) * 8 - 4 - countBits) / 8);
}

function selectVersionAndEc(byteLen: number, requestedEc?: QrEcLevel): { version: number; ecLevel: QrEcLevel; spec: VersionSpec } {
  const tryEc = (ec: QrEcLevel, maxVersion = 10): { version: number; ecLevel: QrEcLevel; spec: VersionSpec } | null => {
    const table = VERSION_SPECS[ec];
    for (let v = 1; v <= maxVersion; v++) {
      const spec = table[v - 1];
      if (byteLen <= byteCapacity(v, spec)) return { version: v, ecLevel: ec, spec };
    }
    return null;
  };

  if (requestedEc) {
    const found = tryEc(requestedEc, 10);
    if (!found) throw new RangeError(`QR payload (${byteLen} bytes) exceeds Version 10-${requestedEc} capacity`);
    return found;
  }

  // Prefer 15% EC Level M up through Version 5 (<= 84 bytes) for higher smudge resilience,
  // then switch to EC Level L for larger payloads (e.g. 140-byte EMVCo PIX BR Codes) so SVG stays <= 4 KB.
  return (
    tryEc('M', 5) ||
    tryEc('L', 10) ||
    (() => {
      throw new RangeError(`QR payload (${byteLen} bytes) exceeds maximum supported capacity (271 bytes)`);
    })()
  );
}

function buildDataCodewords(bytes: Uint8Array, version: number, spec: VersionSpec): Uint8Array {
  const totalCw = totalDataCodewords(spec);
  const totalBits = totalCw * 8;
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };

  // Byte mode indicator (0100) + character count (8 bits for V1-9, 16 bits for V10+)
  pushBits(0b0100, 4);
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

  // Terminator (up to 4 zero bits) + byte-alignment zero bits
  const term = Math.min(4, totalBits - bits.length);
  pushBits(0, term);
  while (bits.length % 8 !== 0) bits.push(0);

  const out = new Uint8Array(totalCw);
  const dataByteLen = bits.length >>> 3;
  for (let i = 0; i < dataByteLen; i++) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
    out[i] = b;
  }
  for (let i = dataByteLen, padIdx = 0; i < totalCw; i++, padIdx++) {
    out[i] = padIdx % 2 === 0 ? 0xec : 0x11;
  }
  return out;
}

function interleaveBlocks(dataCw: Uint8Array, spec: VersionSpec): Uint8Array {
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;
  for (let i = 0; i < spec.g1Blocks; i++) {
    const block = dataCw.subarray(offset, offset + spec.g1DataCw);
    offset += spec.g1DataCw;
    dataBlocks.push(block);
    ecBlocks.push(reedSolomonEncode(block, spec.ecPerBlock));
  }
  for (let i = 0; i < spec.g2Blocks; i++) {
    const block = dataCw.subarray(offset, offset + spec.g2DataCw);
    offset += spec.g2DataCw;
    dataBlocks.push(block);
    ecBlocks.push(reedSolomonEncode(block, spec.ecPerBlock));
  }

  const totalBlocks = dataBlocks.length;
  const maxDataLen = Math.max(spec.g1DataCw, spec.g2DataCw);
  const out = new Uint8Array(dataCw.length + totalBlocks * spec.ecPerBlock);
  let pos = 0;
  for (let col = 0; col < maxDataLen; col++) {
    for (let b = 0; b < totalBlocks; b++) {
      if (col < dataBlocks[b].length) out[pos++] = dataBlocks[b][col];
    }
  }
  for (let col = 0; col < spec.ecPerBlock; col++) {
    for (let b = 0; b < totalBlocks; b++) {
      out[pos++] = ecBlocks[b][col];
    }
  }
  return out;
}

function writeFormatModules(modules: Uint8Array[], isFunction: Uint8Array[], size: number, ecLevel: QrEcLevel, mask: number): void {
  const bits = computeFormatBits(ecLevel, mask);
  const set = (r: number, c: number, bitIdx: number) => {
    modules[r][c] = (bits >>> bitIdx) & 1;
    isFunction[r][c] = 1;
  };
  // Copy 1 around top-left finder
  for (let i = 0; i <= 5; i++) set(i, 8, i);
  set(7, 8, 6);
  set(8, 8, 7);
  set(8, 7, 8);
  for (let i = 9; i < 15; i++) set(8, 14 - i, i);

  // Copy 2 split across top-right and bottom-left
  for (let i = 0; i < 8; i++) set(8, size - 1 - i, i);
  for (let i = 8; i < 15; i++) set(size - 15 + i, 8, i);
  // Fixed dark module
  modules[size - 8][8] = 1;
  isFunction[size - 8][8] = 1;
}

function maskBit(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return ((r >>> 1) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function computePenalty(modules: Uint8Array[], size: number): number {
  let penalty = 0;

  // N1: 5+ consecutive same-color modules in rows and columns
  // N3: 1:1:3:1:1 finder-like ratio preceded or followed by 4 light modules (00001011101 or 10111010000)
  for (let r = 0; r < size; r++) {
    let runColor = modules[r][0];
    let runLen = 1;
    let hist = 0;
    for (let c = 0; c < size; c++) {
      const bit = modules[r][c];
      if (c > 0) {
        if (bit === runColor) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runColor = bit;
          runLen = 1;
        }
      }
      hist = ((hist << 1) & 0x7ff) | bit;
      if (c >= 10 && (hist === 0x05d || hist === 0x5d0)) penalty += 40;
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  for (let c = 0; c < size; c++) {
    let runColor = modules[0][c];
    let runLen = 1;
    let hist = 0;
    for (let r = 0; r < size; r++) {
      const bit = modules[r][c];
      if (r > 0) {
        if (bit === runColor) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runColor = bit;
          runLen = 1;
        }
      }
      hist = ((hist << 1) & 0x7ff) | bit;
      if (r >= 10 && (hist === 0x05d || hist === 0x5d0)) penalty += 40;
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  // N2: 2×2 blocks of identical modules
  for (let r = 0; r < size - 1; r++) {
    const row0 = modules[r];
    const row1 = modules[r + 1];
    for (let c = 0; c < size - 1; c++) {
      const v = row0[c];
      if (v === row0[c + 1] && v === row1[c] && v === row1[c + 1]) penalty += 3;
    }
  }

  // N4: dark/light balance deviation from 50%
  let dark = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) dark += modules[r][c];
  }
  const total = size * size;
  const k = Math.floor(Math.abs(dark * 20 - total * 10) / total);
  penalty += k * 10;

  return penalty;
}

/**
 * Encodes a UTF-8 string into an optimal ISO/IEC 18004 QR Code matrix.
 */
export function encodeQrMatrix(payload: string, options?: QrRenderOptions): QrMatrix {
  const bytes = new TextEncoder().encode(String(payload ?? ''));
  const { version, ecLevel, spec } = selectVersionAndEc(bytes.length, options?.ecLevel);
  const size = 17 + version * 4;

  const baseModules = Array.from({ length: size }, () => new Uint8Array(size));
  const isFunction = Array.from({ length: size }, () => new Uint8Array(size));

  const setFn = (r: number, c: number, dark: boolean) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    baseModules[r][c] = dark ? 1 : 0;
    isFunction[r][c] = 1;
  };

  // 1. Three 7×7 finder patterns + 1-module light separators
  const placeFinder = (r0: number, c0: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const in7 = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const dark =
          in7 && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setFn(r0 + dr, c0 + dc, dark);
      }
    }
  };
  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // 2. Alignment patterns (5×5, skipping the 3 finder corners)
  const align = ALIGNMENT_COORDS[version - 1];
  for (let i = 0; i < align.length; i++) {
    for (let j = 0; j < align.length; j++) {
      if (
        (i === 0 && j === 0) ||
        (i === 0 && j === align.length - 1) ||
        (i === align.length - 1 && j === 0)
      ) {
        continue;
      }
      const cr = align[i];
      const cc = align[j];
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFn(cr + dr, cc + dc, dist !== 1);
        }
      }
    }
  }

  // 3. Timing patterns on row 6 and column 6
  for (let i = 8; i < size - 8; i++) {
    if (!isFunction[6][i]) setFn(6, i, i % 2 === 0);
    if (!isFunction[i][6]) setFn(i, 6, i % 2 === 0);
  }

  // 4. Reserve Format Info & Dark Module (placeholder mask 0)
  writeFormatModules(baseModules, isFunction, size, ecLevel, 0);

  // 5. Version Information blocks for Versions 7+
  if (version >= 7) {
    const vBits = computeVersionBits(version);
    for (let k = 0; k < 18; k++) {
      const dark = ((vBits >>> k) & 1) === 1;
      const r = Math.floor(k / 3);
      const c = k % 3;
      setFn(r, size - 11 + c, dark);
      setFn(size - 11 + c, r, dark);
    }
  }

  // 6. Encode Byte-mode codewords + Reed-Solomon EC + interleave + zigzag placement
  const dataCodewords = buildDataCodewords(bytes, version, spec);
  const interleavedCodewords = interleaveBlocks(dataCodewords, spec);
  const totalStreamBits = interleavedCodewords.length * 8;
  let bitIdx = 0;
  let upward = true;
  for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
    if (rightCol === 6) rightCol = 5; // skip vertical timing line
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = rightCol - dx;
        if (isFunction[r][c]) continue;
        let bit = 0;
        if (bitIdx < totalStreamBits) {
          bit = (interleavedCodewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
          bitIdx++;
        }
        baseModules[r][c] = bit;
      }
    }
    upward = !upward;
  }

  // 7. Evaluate all 8 masks and pick the lowest-penalty matrix
  let bestMask = 0;
  let bestPenalty = Infinity;
  let bestModules = baseModules;

  for (let mask = 0; mask < 8; mask++) {
    const candidate = baseModules.map((row) => row.slice());
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFunction[r][c] && maskBit(mask, r, c)) {
          candidate[r][c] ^= 1;
        }
      }
    }
    writeFormatModules(candidate, isFunction, size, ecLevel, mask);
    const score = computePenalty(candidate, size);
    if (score < bestPenalty) {
      bestPenalty = score;
      bestMask = mask;
      bestModules = candidate;
    }
  }

  return {
    version,
    size,
    ecLevel,
    mask: bestMask,
    modules: bestModules,
    isFunction,
    dataCodewords,
    interleavedCodewords
  };
}

/**
 * Renders an ISO/IEC 18004 QR Code as a crisp, self-contained SVG (`<= 4 KB`)
 * using a single compact `<path d="..."/>` of horizontal 1-module strokes.
 */
export function renderQrSvg(payload: string, options?: QrRenderOptions): string {
  const margin = Math.max(0, Math.floor(options?.margin ?? 4));
  const { size, modules } = encodeQrMatrix(payload, options);
  const dim = size + margin * 2;

  let d = '';
  let penX = 0;
  let penY = 0;
  let first = true;

  for (let r = 0; r < size; r++) {
    const row = modules[r];
    let c = 0;
    while (c < size) {
      if (row[c] === 0) {
        c++;
        continue;
      }
      let w = 1;
      while (c + w < size && row[c + w] === 1) w++;
      const x = c + margin;
      const y = r + margin;
      const absCmd = `M${x} ${y}`;
      const dx = x - penX;
      const dy = y - penY;
      const relCmd = `m${dx}${dy < 0 ? dy : ` ${dy}`}`;
      d += `${first || absCmd.length <= relCmd.length ? absCmd : relCmd}h${w}`;
      penX = x + w;
      penY = y;
      first = false;
      c += w;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges"><rect width="${dim}" height="${dim}" fill="#fff"/><path stroke="#000" transform="translate(0 .5)" d="${d}"/></svg>`;
}
