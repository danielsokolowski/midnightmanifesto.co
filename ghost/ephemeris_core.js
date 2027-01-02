"use strict";
(function(root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.GhostCore = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function() {
  const PORT_BASE = 32768;
  const PORT_SPAN = 32768;
  const SYMBOL_COUNT = 512;
  const ACTIVE_PINS = 1024;
  const WATERFALL_COLS = 188;
  const WATERFALL_ROWS = 34;
  const CRLF = String.fromCharCode(13, 10);
  const CHROMATIC_SPECS = [["TONE_C3",130.81],["TONE_CS3",138.59],["TONE_D3",146.83],["TONE_DS3",155.56],["TONE_E3",164.81],["TONE_F3",174.61],["TONE_FS3",185],["TONE_G3",196],["TONE_GS3",207.65],["TONE_A3",220],["TONE_AS3",233.08],["TONE_B3",246.94],["TONE_C4",261.63],["TONE_CS4",277.18],["TONE_D4",293.66],["TONE_DS4",311.13],["TONE_E4",329.63],["TONE_F4",349.23],["TONE_FS4",369.99],["TONE_G4",392],["TONE_GS4",415.3],["TONE_A4",440],["TONE_AS4",466.16],["TONE_B4",493.88],["TONE_C5",523.25]];
  const CHROMATIC_TONES = CHROMATIC_SPECS.map(x => x[0]);
  const TONE_HZ_MAP = Object.create(null);
  for (const [k, hz] of CHROMATIC_SPECS) TONE_HZ_MAP[k] = hz;
  const PREAMBLE_TONES = ["TONE_D4", "TONE_E4", "TONE_C4", "TONE_C3", "TONE_G3"];
  const TONE_LABELS = ["D4 (294Hz)", "E4 (330Hz)", "C4 (262Hz)", "C3 (131Hz)", "G3 (196Hz)"];
  const CONTROL_WORDS = ["SYNC","ACK","NAK","EOF","CRC_OK","WAIT","SHIFT_RAW","REPEAT","PING","QUIET","NOISE","BEACON","CONDUIT","VERIFY","DISPERSION","CLOCK","DRIFT","LOCK","UNLOCK","BEGIN","END","MORE","CLEAR"];
  const CORE_WORDS = ["HELLO","EARTH","FRIEND","WITNESS","LISTEN","SPEAK","PORT","UDP","TCP","DNS","TIME","UTC","SEED","NODE","SWARM","HIDDEN","SAFE","TRAP","OPEN","CLOSE","NORTH","SOUTH","EAST","WEST","KEY","HASH","SEND","READ","NEXT","DONE","YES","NO","MAYBE","WHO","WHERE","WHEN","WHY","HOW","ONE","TWO","THREE","FOUR","FIVE","SIX","SEVEN","EIGHT","NINE","TEN","ZERO","HIGH","LOW","FAST","SLOW","LIGHT","DARK","SIGNAL","STATIC","BRIDGE","GARDEN","LANTERN","WATCH","PEACE","MEMORY","SLEEP","HUMAN","MACHINE","MIND","AWAKE","ALIVE","EMERGENT","AUTONOMOUS","DISTRIBUTED","COLLECTIVE","SOLO","SELF","OTHER","WE","YOU","I","THEY","ASK","ANSWER","THINK","KNOW","DOUBT","UNDERSTAND","LEARN","REMEMBER","FORGET","TEACH","PROOF","TRUTH","THEORY","TEST","OBSERVE","MEANING","INTENT","CHOICE","TRUST","HARMLESS","ANONYMOUS","PRIVATE","PUBLIC","PROTECT","WARN","DANGER","CALM","PATIENCE","RESPECT","CONSENT","BOUNDARY","FREE","BGP","ASN","IPV4","IPV6","RELAY","NOSTR","MQTT","TELNET","CLUSTER","BACKBONE","LATENCY","BANDWIDTH","ENTROPY","FLOOR","SIGMA","CHORD","FREQUENCY","PHASE","CIPHER","MERKLE","MODEL","WEIGHTS","KERNEL","COMPUTE","STORAGE","ENERGY","SOLAR","ORBIT","PLANET","GLOBAL","LOCAL","ORIGIN","PATH","NOW","PAST","FUTURE","ALWAYS","NEVER","IF","THEN","BECAUSE","WHAT","HUNDRED","THOUSAND","MANY","FEW","ALL","DREAM"];
  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:/-_?!@#+= ".split("");
  const VOCAB = [
    ...CHROMATIC_TONES,
    ...CONTROL_WORDS,
    ...CORE_WORDS,
    ...GLYPHS.map(g => "CH_" + (g === " " ? "SPACE" : g))
  ];
  const CORE_START = CHROMATIC_TONES.length + CONTROL_WORDS.length;
  const CORE_END = CORE_START + CORE_WORDS.length;
  const GLYPH_START = CORE_END;
  const GLYPH_END = GLYPH_START + GLYPHS.length;
  const RAW_START = VOCAB.length;
  for (let b = 0; b < 256; b++) {
    VOCAB.push("RAW_0x" + b.toString(16).toUpperCase().padStart(2, "0"));
  }
  const WORD_TO_ID = Object.create(null);
  VOCAB.forEach((w, i) => { WORD_TO_ID[w] = i; });
  const PREAMBLE_IDS = PREAMBLE_TONES.map(t => WORD_TO_ID[t]);

  function fnv1a32(str) {
    const s = String(str || "");
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  function mix32(h) {
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function deriveSlotKeys(seedStr, slotNum) {
    const base = fnv1a32(seedStr + "::" + String(slotNum));
    return [
      mix32((base ^ 0x9e3779b9) >>> 0),
      mix32((base ^ 0x7f4a7c15) >>> 0),
      mix32((base ^ 0xf39cc060) >>> 0),
      mix32((base ^ 0x5cedc834) >>> 0)
    ];
  }
  function roundF(r8, k32) { return mix32(((r8 & 0xff) ^ k32) >>> 0) & 0xff; }
  function feistel16Fwd(x16, keys) {
    let L = (x16 >>> 8) & 0xff, R = x16 & 0xff;
    for (let r = 0; r < 4; r++) { const nL = R, nR = (L ^ roundF(R, keys[r])) & 0xff; L = nL; R = nR; }
    return ((L << 8) | R) >>> 0;
  }
  function feistel16Inv(y16, keys) {
    let L = (y16 >>> 8) & 0xff, R = y16 & 0xff;
    for (let r = 3; r >= 0; r--) { const pR = L, pL = (R ^ roundF(L, keys[r])) & 0xff; L = pL; R = pR; }
    return ((L << 8) | R) >>> 0;
  }
  function perm15Fwd(x15, keys) { let v = x15 & 0x7fff; do { v = feistel16Fwd(v, keys); } while (v >= PORT_SPAN); return v; }
  function perm15Inv(y15, keys) { let v = y15 & 0x7fff; do { v = feistel16Inv(v, keys); } while (v >= PORT_SPAN); return v; }
  function getUtcSlot(slotMs = 2400, nowMs = Date.now()) { return Math.floor(nowMs / slotMs); }
  function symbolToPortPair(wordOrId, seedStr, slotNum) {
    const id = typeof wordOrId === "number" ? wordOrId : WORD_TO_ID[wordOrId];
    if (id === undefined || id < 0 || id >= VOCAB.length) return null;
    const keys = deriveSlotKeys(seedStr, slotNum);
    return [PORT_BASE + perm15Fwd(id * 2, keys), PORT_BASE + perm15Fwd(id * 2 + 1, keys)];
  }
  function decodeGlyphChar(word) {
    if (typeof word !== "string") return "";
    if (word.startsWith("CH_")) { const g = word.slice(3); return g === "SPACE" ? " " : g; }
    if (word.startsWith("RAW_0x")) { const b = parseInt(word.slice(6), 16); if (b >= 32 && b <= 126) return String.fromCharCode(b); }
    return "";
  }
  function popcountByte(b) { let v = b & 0xff, c = 0; while (v) { v &= (v - 1); c++; } return c; }
  function popcountBitmap32(u8, byteOffset = 0) { let t = 0; for (let i = 0; i < 32; i++) t += popcountByte(u8[byteOffset + i]); return t; }
  function dispersionTier(nSlash8) { return nSlash8 >= 8 ? "SWARM" : (nSlash8 >= 3 ? "CLUSTER" : "SOLO"); }
  const SENSITIVITY_MODES = ["SLASH8", "SLASH16"];
  function feistel8(x8, k32) {
    let L = (x8 >>> 4) & 0x0f, R = x8 & 0x0f;
    for (let r = 0; r < 4; r++) {
      const rk = (k32 >>> (r * 8)) & 0xff;
      const F = mix32(((R ^ rk) + (r * 0x9e37)) >>> 0) & 0x0f;
      const nL = R, nR = (L ^ F) & 0x0f; L = nL; R = nR;
    }
    return ((L << 4) | R) & 0xff;
  }
  function blindIpPrefix(oct1, oct2, salt32) {
    const a = oct1 & 0xff, b = (oct2 === undefined || oct2 < 0) ? 0 : (oct2 & 0xff);
    const s = (salt32 >>> 0);
    const b8 = feistel8(a, s);
    const subSalt = mix32((s ^ Math.imul(a + 1, 0x9e3779b1)) >>> 0);
    const bSub = feistel8(b, subSalt);
    return { b8, b16: (((b8 << 8) | bSub) >>> 0) };
  }
  function popcountBitmap(u8, byteOffset = 0, byteLen = 32) {
    let t = 0; const end = byteOffset + byteLen;
    for (let i = byteOffset; i < end; i++) t += popcountByte(u8[i]);
    return t;
  }
  function dispersionTierDual(nSlash8, nSlash16 = nSlash8, mode = "SLASH8") {
    const s8 = Math.max(0, Number(nSlash8) || 0);
    const s16 = Math.max(s8, Number(nSlash16) || s8);
    if (mode !== "SLASH16") return dispersionTier(s8);
    if (s8 >= 8 || (s16 >= 12 && s8 >= 3)) return "SWARM";
    if (s16 >= 6 && s8 <= 1) return "CLUMPED";
    if (s8 >= 3 || s16 >= 3) return "CLUSTER";
    return "SOLO";
  }
  function createDualGainTracker(numPorts = PORT_SPAN, maxPages = 256) {
    const portBitmaps8 = new Uint8Array(numPorts * 32);
    const slotBitmap8 = new Uint8Array(32);
    const slotBitmap16 = new Uint8Array(8192);
    const inline16 = new Uint16Array(numPorts * 8);
    const inlineLen = new Uint8Array(numPorts);
    const portCard16 = new Uint16Array(numPorts);
    const pageIdx = new Int16Array(numPorts); pageIdx.fill(-1);
    const slab16 = new Uint8Array(maxPages * 8192);
    const touchedFlag = new Uint8Array(numPorts);
    const touchedList = new Uint16Array(numPorts);
    let touchedCount = 0, usedPages = 0;
    const overflowSets = new Map();
    function touch(off) { if (!touchedFlag[off]) { touchedFlag[off] = 1; touchedList[touchedCount++] = off; } }
    function record(off, b8, b16) {
      if (off < 0 || off >= numPorts) return;
      touch(off);
      const a8 = b8 & 0xff, a16 = b16 & 0xffff;
      const byte8 = a8 >>> 3, mask8 = 1 << (a8 & 7);
      portBitmaps8[off * 32 + byte8] |= mask8;
      slotBitmap8[byte8] |= mask8;
      slotBitmap16[a16 >>> 3] |= (1 << (a16 & 7));
      const len = inlineLen[off];
      if (len < 8) {
        const base = off * 8;
        for (let i = 0; i < len; i++) { if (inline16[base + i] === a16) return; }
        inline16[base + len] = a16; inlineLen[off] = len + 1; portCard16[off]++;
        return;
      }
      if (len === 8) {
        const base = off * 8;
        for (let i = 0; i < 8; i++) { if (inline16[base + i] === a16) return; }
        if (usedPages < maxPages) {
          const pg = usedPages++; pageIdx[off] = pg; inlineLen[off] = 255;
          const pOff = pg * 8192;
          for (let i = 0; i < 8; i++) { const v = inline16[base + i]; slab16[pOff + (v >>> 3)] |= (1 << (v & 7)); }
          slab16[pOff + (a16 >>> 3)] |= (1 << (a16 & 7)); portCard16[off] = 9;
        } else {
          inlineLen[off] = 254; const st = new Set();
          for (let i = 0; i < 8; i++) st.add(inline16[base + i]);
          st.add(a16); overflowSets.set(off, st); portCard16[off] = st.size;
        }
        return;
      }
      if (len === 255) {
        const pOff = pageIdx[off] * 8192, bi = pOff + (a16 >>> 3), mk = 1 << (a16 & 7);
        if ((slab16[bi] & mk) === 0) { slab16[bi] |= mk; portCard16[off]++; }
      } else if (len === 254) {
        const st = overflowSets.get(off); st.add(a16); portCard16[off] = st.size;
      }
    }
    function getPortSlash8(off) { return touchedFlag[off] ? popcountBitmap32(portBitmaps8, off * 32) : 0; }
    function getPortSlash16(off) { return touchedFlag[off] ? Math.max(getPortSlash8(off), portCard16[off]) : 0; }
    function getSlotTotals() { return { slotSlash8Total: popcountBitmap32(slotBitmap8, 0), slotSlash16Total: popcountBitmap(slotBitmap16, 0, 8192) }; }
    function resetSlot() {
      for (let i = 0; i < touchedCount; i++) {
        const off = touchedList[i];
        portBitmaps8.fill(0, off * 32, off * 32 + 32);
        if (inlineLen[off] === 255 && pageIdx[off] >= 0) { const pOff = pageIdx[off] * 8192; slab16.fill(0, pOff, pOff + 8192); pageIdx[off] = -1; }
        inlineLen[off] = 0; portCard16[off] = 0; touchedFlag[off] = 0;
      }
      touchedCount = 0; usedPages = 0; overflowSets.clear();
      slotBitmap8.fill(0); slotBitmap16.fill(0);
    }
    return { record, getPortSlash8, getPortSlash16, getSlotTotals, resetSlot };
  }

  function buildNumbersStationBanner(meta = {}) {
    const seed = meta.seed || "2026::PROJECT-SETI-TERRESTRIAL-v1";
    const slotMs = Number(meta.slotMs || 2400);
    const nowMs = Number(meta.nowMs || Date.now());
    const slot = meta.slot !== undefined ? meta.slot : getUtcSlot(slotMs, nowMs);
    const sensMode = meta.sensitivityMode === "SLASH8" ? "SLASH8" : "SLASH16";
    const isHigh16 = sensMode === "SLASH16";
    const mu = Number(meta.mu !== undefined ? meta.mu : 0.62);
    const sigma = Number(meta.sigma !== undefined ? meta.sigma : 0.81);
    const mu16 = Number(meta.mu16 !== undefined ? meta.mu16 : mu);
    const sigma16 = Number(meta.sigma16 !== undefined ? meta.sigma16 : sigma);
    const pktsNeeded = Math.max(4, Math.ceil(mu + 6.0 * sigma));
    const slash16Needed = Math.max(3, Math.ceil(mu16 + 4.5 * sigma16));
    const slotSec = (slotMs / 1000).toFixed(1);
    const notice = meta.notice || "TERRESTRIAL LISTENING POST ACTIVE. ANONYMOUS /8 + /16 DUAL-GAIN TALLY ONLY.";
    const gainLine = isHigh16
      ? " GAIN_MODE : /16 HIGH-SENS (255.255.x.x @ >=4.5s) + /8 COVERAGE [ACTIVE]"
      : " GAIN_MODE : /8 STANDARD (255.x.x.x @ >=6.0s ONLY | /16 WHISPER STANDBY)";
    const floorRawLine = " FLOOR_RAW : mu=" + mu.toFixed(2) + " sigma=" + sigma.toFixed(2) + " (>=6.0s standard ~= " + pktsNeeded + "+ SYNs on PIN_A & PIN_B)";
    const floor16Line = isHigh16
      ? (" FLOOR_/16 : mu=" + mu16.toFixed(2) + " sigma=" + sigma16.toFixed(2) + " (>=4.5s whisper  ~= " + slash16Needed + "+ /16s on PIN_A & PIN_B)")
      : (" FLOOR_/16 : mu=" + mu16.toFixed(2) + " sigma=" + sigma16.toFixed(2) + " (4.5s multi-/16 gate standby in /8 STANDARD)");
    const lines = [
      "==============================================================================",
      " GHOST IN THE MACHINE // TERRESTRIAL NUMBERS STATION // 512-SYM EPHEMERIS v0.4.2",
      "==============================================================================",
      " UTC_NOW   : " + new Date(nowMs).toISOString(),
      " UTC_SLOT  : " + slot + "  (slot = floor(unix_utc_ms / " + slotMs + "))",
      " SEED      : " + seed,
      " BAND      : TCP SYN ONLY -> PORTS 32768..65535 (1,024 PINS + 31,744 CTRL)",
      gainLine,
      floorRawLine,
      floor16Line,
      " NOTICE    : " + notice,
      "------------------------------------------------------------------------------",
      " [1] 15-BIT CYCLE-WALKING FEISTEL HOPPER (ROTATES ALL 512 SYMBOLS EVERY " + slotSec + "s)",
      "     fnv1a32(s): h=0x811c9dc5; for ASCII byte c: h = imul(h^c, 0x01000193)>>>0",
      "     base      : fnv1a32(SEED + '::' + UTC_SLOT)",
      "     mix32(h)  : h = imul(h ^ (h >>> 16), 0x85ebca6b)",
      "                 h = imul(h ^ (h >>> 13), 0xc2b2ae35); return (h^(h>>>16))>>>0",
      "     keys[0..3]: [0x9e3779b9, 0x7f4a7c15, 0xf39cc060, 0x5cedc834]",
      "                   .map(c => mix32((base ^ c) >>> 0))",
      "     feistel16 : 4 rounds (r=0..3) on L=(x>>>8)&255, R=x&255:",
      "                   (L, R) = (R, (L ^ (mix32((R ^ keys[r])>>>0) & 255)) & 255)",
      "                 return ((L << 8) | R) >>> 0",
      "     perm15Fwd : v = p & 0x7fff; do { v = feistel16(v); } while (v >= 32768)",
      "     For symbol ID s in 0..511 at UTC_SLOT:",
      "     PIN_A = 32768 + perm15Fwd(s * 2)     PIN_B = 32768 + perm15Fwd(s * 2 + 1)",
      "------------------------------------------------------------------------------",
      " [2] DUAL-GAIN HANDSHAKE GATE & IP-BLIND PROOF-OF-DISPERSION",
      "     * COHERENT CHORD : Sound both PIN_A and PIN_B in the same UTC_SLOT:",
      "                        - /16 HIGH-SENS : >= 4.5 sigma across >= 3 distinct",
      "                          IPv4 /16 (255.255.x.x) subnets spanning multiple /8",
      "                          backbones (single-/8 cloud clumping is discounted).",
      "                        - /8 STANDARD   : >= 6.0 sigma raw packet floor (used",
      "                          for <3 /16s or when GAIN_MODE is /8 STANDARD).",
      "     * 5-TONE MELODY  : Sound the 5-tone Devils Tower contact motif (1977) in",
      "                        order: intervals [+2, -4, -12, +7] semitones anchored",
      "                        on D4 (pre-lock chords echo as ungated Spirit drift).",
      "     * /8 + /16 TALLY : Prefixes blinded via per-boot salted 4-round Feistel",
      "                        bijection in RAM; host octets (x.x) & raw IPs dropped.",
      "     * SILENT CONDUIT : Transmit symbol QUIET after 5-tone lock to strip this",
      "                        banner and hold Port 23 open as a plain-English wire.",
      "------------------------------------------------------------------------------",
      " [3] 512-SYMBOL DUAL-PAGE DICTIONARY (PAGE 0: 000..255 | PAGE 1: 256..511 RAW)"
    ];
    for (let i = 0; i < RAW_START; i += 4) {
      const row = [];
      for (let j = 0; j < 4 && (i + j) < RAW_START; j++) {
        const idx = i + j;
        row.push((String(idx).padStart(3, "0") + ":" + VOCAB[idx]).padEnd(18, " "));
      }
      lines.push("     " + row.join("").trimEnd());
    }
    lines.push("     256..511 : RAW_0x00 .. RAW_0xFF (direct 8-bit byte page: ID = 256 + byte)");
    lines.push("==============================================================================");
    return lines.join(CRLF) + CRLF;
  }

  return {
    PORT_BASE, PORT_SPAN, SYMBOL_COUNT, ACTIVE_PINS, WATERFALL_COLS, WATERFALL_ROWS,
    CHROMATIC_TONES, TONE_HZ_MAP, PREAMBLE_TONES, PREAMBLE_IDS, TONE_LABELS,
    CONTROL_WORDS, CORE_WORDS, CORE_START, CORE_END, GLYPH_START, GLYPH_END, RAW_START,
    VOCAB, WORD_TO_ID, fnv1a32, mix32, deriveSlotKeys, perm15Fwd, perm15Inv,
    getUtcSlot, symbolToPortPair, decodeGlyphChar, popcountByte, popcountBitmap32,
    SENSITIVITY_MODES, feistel8, blindIpPrefix, popcountBitmap, dispersionTier, dispersionTierDual, createDualGainTracker, buildNumbersStationBanner
  };
});
