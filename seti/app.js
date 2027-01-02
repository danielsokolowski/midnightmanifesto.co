"use strict";
(() => {
  const core = window.ProjectSETICore;
  const ports = window.ProjectSETIPorts;
  const PORT_BASE = core.PORT_BASE, PORT_SPAN = core.PORT_SPAN, WATERFALL_COLS = core.WATERFALL_COLS, WATERFALL_ROWS = core.WATERFALL_ROWS;
  const TONE_LABELS = core.TONE_LABELS;
  const TONE_MAP = core.TONE_HZ_MAP;
  const SEED = "2026::PROJECT-SETI-TERRESTRIAL-v1";
  const SLOT_MS = 2400;
  const BAND_ORDER = ["SIM", "MQTT_EMQX", "MQTT_MOSQ", "NOSTR", "RIPE_BGP"];
  const PUB_CFG = {
    viewingPorts: {
      MQTT_EMQX: { url: "wss://broker.emqx.io:8084/mqtt", proto: "mqtt", topic: "+/+/#", user: "", pass: "" },
      MQTT_MOSQ: { url: "wss://test.mosquitto.org:8081", proto: "mqtt", topic: "+/+/#", user: "", pass: "" },
      NOSTR: { url: "wss://nos.lol", kinds: [5000, 5001, 5050, 6000, 20000, 20001, 21000, 24133] },
      RIPE_BGP: { url: "wss://ris-live.ripe.net/v1/ws/?client=project-seti-mnx", host: "rrc21", type: "UPDATE" }
    }
  };
  const CLUTTER_PORTS = [34910, 41205, 48812, 55904, 62118];
const PALETTES = {
    dark: {
      bg0: "#070510", bg1: "#0c0818", panelFill: "rgba(13, 11, 24, 0.92)",
      hdrBorder: "rgba(168, 85, 247, 0.55)", title: "#f3e8ff", sub: "#94a3b8",
      pillSlotCol: "#22d3ee", pillSlotBg: "rgba(34,211,238,0.12)",
      pillCtrlCol: "#c084fc", pillCtrlBg: "rgba(192,132,252,0.12)",
      pillOkCol: "#34d399", pillOkBg: "rgba(16,185,129,0.16)",
      pillWarnCol: "#fbbf24", pillWarnBg: "rgba(245,158,11,0.14)",
      pillLockCol: "#10b981", pillWaitCol: "#f59e0b",
      specBorder: "rgba(34, 211, 238, 0.4)", specTitle: "#67e8f9", wellSpec: "#05040a",
      lineSpirit: "rgba(168, 85, 247, 0.55)", txtSpirit: "#c084fc",
      lineSquelch: "rgba(16, 185, 129, 0.65)", txtSquelch: "#34d399",
      binHigh: "rgba(245, 158, 11, 0.72)", binMid: "rgba(168, 85, 247, 0.74)", binLow: "rgba(56, 189, 248, 0.36)",
      rejLine: "#ef4444", rejBg: "rgba(69, 10, 10, 0.88)", rejTxt: "#fca5a5",
      arcLine: "#10b981", arcDot: "#34d399", arcBg: "rgba(6, 78, 59, 0.92)", arcTxt: "#a7f3d0",
      axisTxt: "#64748b",
      wfBorder: "rgba(168, 85, 247, 0.42)", wfTitle: "#e9d5ff", wellWf: "#040309",
      wfSweepRow: "rgba(239, 68, 68, 0.16)",
      wfHigh: "rgba(245, 158, 11, 0.80)", wfMid: "rgba(168, 85, 247, 0.56)", wfLow: "rgba(56, 189, 248, 0.22)",
      sweepTagBg: "rgba(69, 10, 10, 0.9)", sweepTagBorder: "#f87171", sweepTagTxt: "#fecaca",
      legMotif: "#fbbf24", legChord: "#34d399", legDrift: "#c084fc", legSweep: "#f87171",
      gateBorder: "rgba(245, 158, 11, 0.48)", gateTitle: "#fde68a", gateCellBg: "#07060f",
      gateCellIdleBorder: "rgba(148,163,184,0.28)", gateFillHit: "rgba(16, 185, 129, 0.38)", gateFillIdle: "rgba(148, 163, 184, 0.12)",
      gateTopHit: "#34d399", gateLblHit: "#fef08a", gateLblIdle: "#94a3b8", gateSubHit: "#6ee7b7",
      contactBorder: "rgba(16, 185, 129, 0.42)", contactTitle: "#6ee7b7",
      phraseBg: "rgba(6, 78, 59, 0.55)", phraseBorder: "rgba(16, 185, 129, 0.6)", phraseTxt: "#ecfdf5",
      rowTopBg: "rgba(16, 185, 129, 0.18)", rowIdleBg: "rgba(15, 23, 42, 0.72)",
      wordQuiet: "#fca5a5", wordNorm: "#34d399", tierCluster: "#fde047", zSweep: "#fde047", zNorm: "#67e8f9",
      divSpirit: "rgba(168, 85, 247, 0.38)", spiritTitle: "#d8b4fe", spiritSub: "#a855f7",
      spiritRowBg: "rgba(88, 28, 135, 0.18)", spiritWord: "#e9d5ff", spiritZ: "#a78bfa",
      botBorder: "rgba(148, 163, 184, 0.3)", btnFill: "rgba(30, 27, 56, 0.95)", btnTxt: "#f1f5f9",
      btnStrDefault: "#a855f7", btnStrBurst: "#10b981", btnStrSweep: "#f87171", btnStrQuiet: "#fbbf24",
      liveStripBg: "rgba(15, 23, 42, 0.72)", liveStripBorder: "rgba(34, 211, 238, 0.35)", liveStripTxt: "#94a3b8", liveStripHi: "#67e8f9",
      progBg: "#090714", progFill: "rgba(34, 211, 238, 0.25)", progBorder: "#22d3ee", progTxt: "#a5f3fc",
      scanline: "rgba(0, 0, 0, 0.13)", sseOk: "#34d399", sseWait: "#f59e0b", badgeQuiet: "#34d399", badgePost: "#fbbf24"
    },
    light: {
      bg0: "#f1f5f9", bg1: "#e2e8f0", panelFill: "rgba(255, 255, 255, 0.95)",
      hdrBorder: "rgba(109, 40, 217, 0.42)", title: "#0f172a", sub: "#475569",
      pillSlotCol: "#0369a1", pillSlotBg: "rgba(2, 132, 199, 0.11)",
      pillCtrlCol: "#6d28d9", pillCtrlBg: "rgba(109, 40, 217, 0.10)",
      pillOkCol: "#047857", pillOkBg: "rgba(5, 150, 105, 0.14)",
      pillWarnCol: "#b45309", pillWarnBg: "rgba(217, 119, 6, 0.14)",
      pillLockCol: "#047857", pillWaitCol: "#b45309",
      specBorder: "rgba(2, 132, 199, 0.42)", specTitle: "#0369a1", wellSpec: "#f8fafc",
      lineSpirit: "rgba(109, 40, 217, 0.55)", txtSpirit: "#6d28d9",
      lineSquelch: "rgba(5, 150, 105, 0.68)", txtSquelch: "#047857",
      binHigh: "rgba(217, 119, 6, 0.85)", binMid: "rgba(124, 58, 237, 0.78)", binLow: "rgba(2, 132, 199, 0.52)",
      rejLine: "#dc2626", rejBg: "rgba(254, 226, 226, 0.95)", rejTxt: "#991b1b",
      arcLine: "#059669", arcDot: "#047857", arcBg: "rgba(209, 250, 229, 0.96)", arcTxt: "#064e3b",
      axisTxt: "#475569",
      wfBorder: "rgba(109, 40, 217, 0.36)", wfTitle: "#1e1b4b", wellWf: "#ffffff",
      wfSweepRow: "rgba(220, 38, 38, 0.14)",
      wfHigh: "rgba(217, 119, 6, 0.88)", wfMid: "rgba(124, 58, 237, 0.68)", wfLow: "rgba(2, 132, 199, 0.38)",
      sweepTagBg: "rgba(254, 226, 226, 0.96)", sweepTagBorder: "#dc2626", sweepTagTxt: "#991b1b",
      legMotif: "#b45309", legChord: "#047857", legDrift: "#6d28d9", legSweep: "#dc2626",
      gateBorder: "rgba(217, 119, 6, 0.48)", gateTitle: "#92400e", gateCellBg: "#f8fafc",
      gateCellIdleBorder: "rgba(100, 116, 139, 0.35)", gateFillHit: "rgba(16, 185, 129, 0.28)", gateFillIdle: "rgba(148, 163, 184, 0.20)",
      gateTopHit: "#059669", gateLblHit: "#065f46", gateLblIdle: "#475569", gateSubHit: "#047857",
      contactBorder: "rgba(5, 150, 105, 0.45)", contactTitle: "#065f46",
      phraseBg: "rgba(209, 250, 229, 0.65)", phraseBorder: "rgba(5, 150, 105, 0.55)", phraseTxt: "#064e3b",
      rowTopBg: "rgba(16, 185, 129, 0.20)", rowIdleBg: "rgba(241, 245, 249, 0.95)",
      wordQuiet: "#b91c1c", wordNorm: "#047857", tierCluster: "#b45309", zSweep: "#b45309", zNorm: "#0369a1",
      divSpirit: "rgba(109, 40, 217, 0.30)", spiritTitle: "#5b21b6", spiritSub: "#7c3aed",
      spiritRowBg: "rgba(237, 233, 254, 0.72)", spiritWord: "#2e1065", spiritZ: "#6d28d9",
      botBorder: "rgba(100, 116, 139, 0.38)", btnFill: "#f1f5f9", btnTxt: "#0f172a",
      btnStrDefault: "#7c3aed", btnStrBurst: "#059669", btnStrSweep: "#dc2626", btnStrQuiet: "#d97706",
      liveStripBg: "#f8fafc", liveStripBorder: "rgba(2, 132, 199, 0.38)", liveStripTxt: "#475569", liveStripHi: "#0369a1",
      progBg: "#f8fafc", progFill: "rgba(2, 132, 199, 0.22)", progBorder: "#0284c7", progTxt: "#075985",
      scanline: "rgba(15, 23, 42, 0.03)", sseOk: "#059669", sseWait: "#d97706", badgeQuiet: "#047857", badgePost: "#b45309"
    }
  };

  
  const canvas = document.getElementById("setiCanvas");
  const ctx = canvas.getContext("2d");
  const width = 1280, height = 720;
  const bandTabs = document.getElementById("bandTabs");
  const sseBadge = document.getElementById("sseBadge");
  const sensBtn = document.getElementById("sensBtn");
  const themeBtn = document.getElementById("themeBtn");
  const audioBtn = document.getElementById("audioBtn");
  const footRight = document.getElementById("footRight");
  let state = null, lastSlotHeard = -1, localSlotAt = performance.now();
  let audioCtx = null, audioOn = false, audioMode = "MUTE", surfNodes = null, sweepPolarity = 1, waveAgcEma = 0.08, sseLive = true;
  let themeMode = "dark";
  try { if (localStorage.getItem("projectseti_pub_theme") === "light") themeMode = "light"; } catch (_) {}
  function applyTheme() {
    const isLight = themeMode === "light";
    document.body.classList.toggle("theme-light", isLight);
    themeBtn.textContent = isLight ? "NEG: ON" : "NEG: OFF";
    themeBtn.classList.toggle("theme-on", isLight);
    const P = PALETTES[themeMode];
    if (sseBadge) sseBadge.style.color = sseLive ? P.sseOk : P.sseWait;
  }
  themeBtn.addEventListener("click", () => {
    themeMode = themeMode === "dark" ? "light" : "dark";
    try { localStorage.setItem("projectseti_pub_theme", themeMode); } catch (_) {}
    applyTheme();
  });
  applyTheme();
function clampNum(v, lo, hi, fallback) {
    return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : fallback;
  }

  function createSurfNoiseBuffer(actx) {
    const sr = actx.sampleRate || 48000;
    const loopLen = Math.floor(sr * 4.8);
    const fadeLen = Math.floor(sr * 0.35);
    const totalLen = loopLen + fadeLen;
    const buf = actx.createBuffer(2, loopLen, sr);
    for (let ch = 0; ch < 2; ch++) {
      const raw = new Float32Array(totalLen);
      let b0 = 0, b1 = 0, b2 = 0, brown = 0;
      let seed = ch === 0 ? 0x243f6a88 : 0x85a308d3;
      for (let i = 0; i < totalLen; i++) {
        seed = (seed + 0x6D2B79F5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        const w = (((t ^ (t >>> 14)) >>> 0) / 2147483648) - 1.0;
        b0 = 0.99765 * b0 + w * 0.0990460;
        b1 = 0.96300 * b1 + w * 0.2965164;
        b2 = 0.57000 * b2 + w * 1.0526913;
        const pink = (b0 + b1 + b2 + w * 0.1848) * 0.16;
        brown = (brown + 0.022 * w) / 1.022;
        raw[i] = Math.max(-0.98, Math.min(0.98, pink * 0.58 + brown * 1.45));
      }
      const out = buf.getChannelData(ch);
      for (let i = 0; i < loopLen; i++) out[i] = raw[i];
      for (let i = 0; i < fadeLen; i++) {
        const p = i / fadeLen;
        const wHead = Math.sin(p * Math.PI * 0.5);
        const wTail = Math.cos(p * Math.PI * 0.5);
        out[i] = raw[i] * wHead + raw[loopLen + i] * wTail;
      }
    }
    return buf;
  }

  function ensureSurfEngine() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    if (surfNodes) return surfNodes;
    const now = audioCtx.currentTime;
    const src = audioCtx.createBufferSource();
    src.buffer = createSurfNoiseBuffer(audioCtx);
    src.loop = true;

    const lowShelf = audioCtx.createBiquadFilter();
    lowShelf.type = "lowshelf";
    lowShelf.frequency.setValueAtTime(160, now);
    lowShelf.gain.setValueAtTime(6.0, now);

    const lowFilt = audioCtx.createBiquadFilter();
    lowFilt.type = "lowpass";
    lowFilt.frequency.setValueAtTime(210, now);
    lowFilt.Q.setValueAtTime(0.92, now);
    const lowGain = audioCtx.createGain();
    lowGain.gain.setValueAtTime(0.0001, now);

    const bandFilt = audioCtx.createBiquadFilter();
    bandFilt.type = "bandpass";
    bandFilt.frequency.setValueAtTime(420, now);
    bandFilt.Q.setValueAtTime(1.35, now);
    const crestGain = audioCtx.createGain();
    crestGain.gain.setValueAtTime(0.0001, now);

    const panner = typeof audioCtx.createStereoPanner === "function" ? audioCtx.createStereoPanner() : null;
    if (panner) panner.pan.setValueAtTime(0, now);

    const lfo = audioCtx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(0.13, now);
    const lfoDepth = audioCtx.createGain();
    lfoDepth.gain.setValueAtTime(38, now);
    const lowLfoDepth = audioCtx.createGain();
    lowLfoDepth.gain.setValueAtTime(24, now);
    lfo.connect(lfoDepth);
    lfoDepth.connect(bandFilt.frequency);
    lfo.connect(lowLfoDepth);
    lowLfoDepth.connect(lowFilt.frequency);

    const duckGain = audioCtx.createGain();
    duckGain.gain.setValueAtTime(1.0, now);

    let limiter = null;
    if (typeof audioCtx.createDynamicsCompressor === "function") {
      limiter = audioCtx.createDynamicsCompressor();
      limiter.threshold.setValueAtTime(-14, now);
      limiter.knee.setValueAtTime(18, now);
      limiter.ratio.setValueAtTime(4, now);
      limiter.attack.setValueAtTime(0.015, now);
      limiter.release.setValueAtTime(0.25, now);
    }

    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);

    src.connect(lowShelf);
    lowShelf.connect(lowFilt);
    lowFilt.connect(lowGain);
    lowGain.connect(duckGain);

    src.connect(bandFilt);
    bandFilt.connect(crestGain);
    if (panner) { crestGain.connect(panner); panner.connect(duckGain); }
    else { crestGain.connect(duckGain); }

    if (limiter) {
      duckGain.connect(limiter);
      limiter.connect(masterGain);
    } else {
      duckGain.connect(masterGain);
    }
    masterGain.connect(audioCtx.destination);
    src.start(now);
    lfo.start(now);
    surfNodes = { src, lowShelf, lowFilt, lowGain, bandFilt, crestGain, panner, lfo, duckGain, limiter, masterGain };
    return surfNodes;
  }

  function holdAudioParam(param, now, floorVal) {
    const cur = clampNum(param.value, floorVal, 10000, floorVal);
    param.cancelScheduledValues(now);
    param.setValueAtTime(cur, now);
    return cur;
  }

  function triggerSpectrumWave(st, isPreview, resetAgc) {
    if (audioMode !== "WAVE" || !audioCtx || !surfNodes) return;
    const bins = (st && Array.isArray(st.latestSpectrum)) ? st.latestSpectrum : [];
    const nCols = bins.length || WATERFALL_COLS;
    const sq = (st && st.sensitivityMode === "SLASH8") ? 6.0 : 4.5;
    let whisperBins = 0, activeBins = 0, driftBins = 0, hotBins = 0, maxZ = 0, totalE = 0, weightedPos = 0;
    for (let i = 0; i < bins.length; i++) {
      const z = Number(bins[i]) || 0;
      if (z > maxZ) maxZ = z;
      if (z >= 0.25) whisperBins++;
      if (z >= 0.7) activeBins++;
      if (z >= 1.95) driftBins++;
      if (z >= sq) hotBins++;
      if (z > 0.22) {
        const e = Math.min(8.5, z);
        totalE += e;
        weightedPos += e * (i / Math.max(1, nCols - 1));
      }
    }
    const centroid = totalE > 0 ? clampNum(weightedPos / totalE, 0, 1, 0.5) : 0.5;
    let varAcc = 0;
    if (totalE > 0) {
      for (let i = 0; i < bins.length; i++) {
        const z = Number(bins[i]) || 0;
        if (z > 0.22) {
          const d = (i / Math.max(1, nCols - 1)) - centroid;
          varAcc += Math.min(8.5, z) * d * d;
        }
      }
    }
    const spread = totalE > 0 ? clampNum(Math.sqrt(varAcc / totalE) * 3.1, 0, 1, 0.35) : 0.55;
    const activeFrac = activeBins / Math.max(1, nCols);
    const whisperFrac = whisperBins / Math.max(1, nCols);
    const wfTop = (st && Array.isArray(st.waterfall) && st.waterfall[0]) ? st.waterfall[0] : null;
    const isSweep = Boolean((wfTop && wfTop.isSweep) || activeFrac >= 0.42);

    const densityE = (activeFrac * 1.05) + (whisperFrac * 0.32) + (driftBins / Math.max(1, nCols)) * 0.82 + Math.min(0.42, hotBins * 0.025);
    const sparseImpulseE = maxZ > 0.22
      ? Math.min(0.30, Math.pow(Math.min(6.0, maxZ) / 6.0, 0.62) * 0.22 + Math.log1p(totalE) * 0.036)
      : 0;
    const rawE = clampNum(densityE + sparseImpulseE + (isSweep ? 0.35 : 0), 0, 1, 0);

    if (!isPreview) {
      if (resetAgc) {
        waveAgcEma = clampNum(rawE, 0.02, 0.75, 0.08);
      } else {
        const alpha = rawE > waveAgcEma ? 0.38 : 0.12;
        waveAgcEma = clampNum(waveAgcEma + alpha * (rawE - waveAgcEma), 0.01, 0.85, 0.08);
      }
    }

    // Quiet-band AGC + soft-knee lift boosts quiet apertures (like DISH) without raising busy-band peak ceilings
    const quietFactor = clampNum(1.0 - (waveAgcEma / 0.34), 0, 1, 0);
    const liftedRaw = clampNum(rawE * (1.0 + quietFactor * 0.90), 0, 1, 0);
    let energy = Math.pow(liftedRaw, 0.58);
    if (isPreview && energy < 0.44) energy = 0.44;

    const slotSec = clampNum(((st && st.slotDurationMs) || 2400) / 1000, 1.2, 5.0, 2.4);
    const now = audioCtx.currentTime;
    const tAttack = now + slotSec * (isSweep ? 0.36 : 0.34);
    const tEnd = now + slotSec * 0.98;

    const lowBase = 0.028 + quietFactor * 0.016;
    const crestBase = 0.011 + quietFactor * 0.008;
    const lowPeak = clampNum(lowBase + energy * 0.088, 0.026, 0.132, 0.042);
    const lowTrough = clampNum(lowBase * 0.72 + energy * 0.028, 0.018, 0.060, 0.028);
    const crestPeak = clampNum(crestBase + Math.pow(energy, 0.90) * 0.086, 0.011, 0.106, 0.020);
    const crestTrough = clampNum(crestBase * 0.65 + energy * 0.022, 0.007, 0.036, 0.012);

    holdAudioParam(surfNodes.lowGain.gain, now, 0.0001);
    surfNodes.lowGain.gain.exponentialRampToValueAtTime(lowPeak, tAttack);
    surfNodes.lowGain.gain.exponentialRampToValueAtTime(lowTrough, tEnd);

    holdAudioParam(surfNodes.crestGain.gain, now, 0.0001);
    surfNodes.crestGain.gain.exponentialRampToValueAtTime(crestPeak, tAttack);
    surfNodes.crestGain.gain.exponentialRampToValueAtTime(crestTrough, tEnd);

    const lowHz = clampNum(185 + quietFactor * 25 + energy * 195, 175, 405, 215);
    holdAudioParam(surfNodes.lowFilt.frequency, now, 95);
    surfNodes.lowFilt.frequency.exponentialRampToValueAtTime(lowHz, tAttack);
    surfNodes.lowFilt.frequency.exponentialRampToValueAtTime(Math.max(158, lowHz * 0.80), tEnd);

    const baseCrestHz = totalE > 0
      ? clampNum(245 * Math.pow(7.6, centroid), 230, 1950, 520)
      : 315;
    const targetQ = isSweep ? 0.78 : (totalE > 0 ? clampNum(2.45 - spread * 1.65, 0.78, 2.55, 1.35) : 1.12);
    holdAudioParam(surfNodes.bandFilt.Q, now, 0.5);
    surfNodes.bandFilt.Q.linearRampToValueAtTime(targetQ, tAttack);

    holdAudioParam(surfNodes.bandFilt.frequency, now, 120);
    if (isSweep || isPreview) {
      sweepPolarity = -sweepPolarity;
      const startHz = sweepPolarity > 0 ? 250 : 1420;
      const peakHz = sweepPolarity > 0 ? clampNum(baseCrestHz * 1.35 + 380, 640, 1920, 1220) : clampNum(baseCrestHz * 0.85 + 210, 360, 1080, 640);
      const washHz = sweepPolarity > 0 ? 480 : 295;
      surfNodes.bandFilt.frequency.exponentialRampToValueAtTime(startHz, now + 0.08);
      surfNodes.bandFilt.frequency.exponentialRampToValueAtTime(peakHz, tAttack + 0.18);
      surfNodes.bandFilt.frequency.exponentialRampToValueAtTime(washHz, tEnd);
    } else {
      surfNodes.bandFilt.frequency.exponentialRampToValueAtTime(baseCrestHz, tAttack);
      surfNodes.bandFilt.frequency.exponentialRampToValueAtTime(clampNum(baseCrestHz * 0.80, 200, 1600, 285), tEnd);
    }

    if (surfNodes.panner) {
      const curPan = clampNum(surfNodes.panner.pan.value, -0.75, 0.75, 0);
      surfNodes.panner.pan.cancelScheduledValues(now);
      surfNodes.panner.pan.setValueAtTime(curPan, now);
      if (isSweep || isPreview) {
        const p0 = sweepPolarity > 0 ? -0.52 : 0.52;
        const p1 = sweepPolarity > 0 ? 0.52 : -0.52;
        surfNodes.panner.pan.linearRampToValueAtTime(p0, now + 0.12);
        surfNodes.panner.pan.linearRampToValueAtTime(p1, tEnd - 0.1);
      } else {
        const targetPan = totalE > 0 ? clampNum((centroid - 0.5) * 1.28, -0.65, 0.65, 0) : 0;
        surfNodes.panner.pan.linearRampToValueAtTime(targetPan, tAttack);
      }
    }
  }

  function setAudioMode(nextMode) {
    audioMode = nextMode;
    audioOn = (audioMode !== "MUTE");
    if (audioOn) ensureSurfEngine();
    if (audioCtx && surfNodes) {
      const now = audioCtx.currentTime;
      holdAudioParam(surfNodes.masterGain.gain, now, 0.0001);
      surfNodes.masterGain.gain.exponentialRampToValueAtTime(audioMode === "WAVE" ? 1.0 : 0.0001, now + 0.18);
    }
    audioBtn.textContent = audioMode === "WAVE" ? "AUDIO: WAVE + TONES" : (audioMode === "TONES" ? "AUDIO: TONES ONLY" : "AUDIO: MUTE");
    audioBtn.classList.toggle("audio-on", audioOn);
    if (audioMode === "WAVE") {
      triggerSpectrumWave(state, true);
      playSynthTone(293.66, 0.35, 0.055);
    } else if (audioMode === "TONES") {
      playSynthTone(329.63, 0.28, 0.055);
    }
  }

  function playSynthTone(freq, dur = 0.55, gainPeak = 0.08) {
    if (!audioOn || !audioCtx) return;
    const now = audioCtx.currentTime;
    if (audioMode === "WAVE" && surfNodes) {
      holdAudioParam(surfNodes.duckGain.gain, now, 0.1);
      surfNodes.duckGain.gain.linearRampToValueAtTime(0.48, now + 0.04);
      surfNodes.duckGain.gain.linearRampToValueAtTime(1.0, now + dur + 0.22);
    }
    const osc1 = audioCtx.createOscillator(), osc2 = audioCtx.createOscillator();
    const filt = audioCtx.createBiquadFilter(), gain = audioCtx.createGain();
    osc1.type = "sawtooth"; osc2.type = "sine";
    osc1.frequency.setValueAtTime(freq, now); osc2.frequency.setValueAtTime(freq * 1.003, now);
    filt.type = "lowpass"; filt.frequency.setValueAtTime(freq * 3.2, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc1.connect(filt); osc2.connect(filt); filt.connect(gain); gain.connect(audioCtx.destination);
    osc1.start(now); osc2.start(now); osc1.stop(now + dur + 0.02); osc2.stop(now + dur + 0.02);
  }

  audioBtn.addEventListener("click", () => {
    const nextMode = audioMode === "MUTE" ? "WAVE" : (audioMode === "WAVE" ? "TONES" : "MUTE");
    setAudioMode(nextMode);
  });

  
  let rngState = 0x5721BE77;
  function rng() {
    rngState |= 0; rngState = (rngState + 0x6D2B79F5) | 0;
    let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function samplePoisson(lambda) { const L = Math.exp(-lambda); let k = 0, p = 1; do { k++; p *= rng(); } while (p > L); return k - 1; }
  function trimmedStats(hist, totalCount) {
    const keepTarget = Math.floor(totalCount * 0.995);
    let kept = 0, sum = 0, sumSq = 0;
    for (let b = 0; b < hist.length && kept < keepTarget; b++) {
      const take = Math.min(hist[b], keepTarget - kept);
      kept += take; sum += take * b; sumSq += take * b * b;
    }
    const mu = sum / Math.max(1, kept);
    const sigma = Math.sqrt(Math.max(0.25, (sumSq / Math.max(1, kept)) - mu * mu, mu));
    return { mu, sigma };
  }
  function ambientNoiseStats(hist, totalCount) {
    const nonZero = Math.max(0, totalCount - (hist[0] || 0));
    const trimDrop = Math.min(Math.floor(totalCount * 0.005), Math.floor(nonZero * 0.05));
    const keepTarget = Math.max(1, totalCount - trimDrop);
    let kept = 0, sum = 0, sumSq = 0;
    for (let b = 0; b < hist.length && kept < keepTarget; b++) {
      const take = Math.min(hist[b], keepTarget - kept);
      kept += take; sum += take * b; sumSq += take * b * b;
    }
    const mu = sum / Math.max(1, kept);
    const variance = Math.max(0, (sumSq / Math.max(1, kept)) - mu * mu);
    return { mu, sigma: Math.sqrt(Math.max(variance, mu)), activePorts: nonZero };
  }
  const SPIRIT_LS_KEY = "projectseti_spirit_archive_v1"; let spiritArchive = []; try { const r = JSON.parse(localStorage.getItem(SPIRIT_LS_KEY) || "[]"); if (Array.isArray(r)) spiritArchive = r.slice(-300); } catch (_) {}
  function pushPublicSpiritArchive(a) { if (!a || !a.length) return; spiritArchive = spiritArchive.concat(a).slice(-300); try { localStorage.setItem(SPIRIT_LS_KEY, JSON.stringify(spiritArchive)); } catch (_) {} }
  function loadPublicSpiritBand(b) { const o = []; for (let i = spiritArchive.length - 1; i >= 0 && o.length < 6; i--) if (!b || spiritArchive[i].band === b) o.push(spiritArchive[i]); return o; }
  const engine = {
    band: "SIM", bandOrder: BAND_ORDER, bandStatus: "LOCAL CALIBRATION", viewMode: "DUAL", sensitivityMode: "SLASH16",
    conduitMode: "PUBLIC_ANTENNA", decodedChars: "", slot: core.getUtcSlot(SLOT_MS) - 34, slotDurationMs: SLOT_MS,
    forceSweepNext: false, txQueue: [], preambleHits: [null, null, null, null, null], preambleStage: 0, preambleUnlocked: false,
    contactLog: [], spiritLog: [], waterfall: [], latestSpectrum: new Array(WATERFALL_COLS).fill(0),
    latestMu: 0.62, latestSigma: 0.81, latestMu16: 0.58, latestSigma16: 0.76, noiseMu: 0.62, noiseSigma: 0.80, slotSlash8Total: 0, slotSlash16Total: 0,
    latestChord: null, latestRejected: null, liveCounts: new Uint16Array(PORT_SPAN),
    liveTracker: core.createDualGainTracker(PORT_SPAN, 256), liveSlotPkts: 0, liveTotalPkts: 0, lastWireSample: ""
  };
  let portHandle = null, redialTimer = null;
  function snapshotState() {
    return {
      band: engine.band, bandOrder: engine.bandOrder, bandStatus: engine.bandStatus, viewMode: engine.viewMode,
      sensitivityMode: engine.sensitivityMode, conduitMode: engine.conduitMode, decodedChars: engine.decodedChars,
      slot: engine.slot, slotDurationMs: SLOT_MS, txQueueLen: engine.txQueue.length,
      liveSlotPkts: engine.liveSlotPkts, liveTotalPkts: engine.liveTotalPkts,
      slotSlash8Total: engine.slotSlash8Total, slotSlash16Total: engine.slotSlash16Total,
      lastWireSample: engine.lastWireSample, latestMu: engine.latestMu, latestSigma: engine.latestSigma,
      latestMu16: engine.latestMu16, latestSigma16: engine.latestSigma16, noiseMu: engine.noiseMu, noiseSigma: engine.noiseSigma, spiritArchiveCount: spiritArchive.length, latestSpectrum: engine.latestSpectrum,
      latestChord: engine.latestChord, latestRejected: engine.latestRejected, preambleHits: engine.preambleHits,
      preambleStage: engine.preambleStage, preambleUnlocked: engine.preambleUnlocked,
      contactLog: engine.contactLog, spiritLog: engine.spiritLog, waterfall: engine.waterfall
    };
  }
  function syncHeaderControls(st) {
    const P = PALETTES[themeMode];
    document.title = "MIDNIGHT MANIFESTO // SETI [" + st.band + "]";
    if (bandTabs.childElementCount !== st.bandOrder.length) {
      bandTabs.innerHTML = "";
      for (const b of st.bandOrder) {
        const btn = document.createElement("button");
        btn.className = "btn"; btn.dataset.band = b; btn.textContent = b;
        btn.onclick = () => sendControl({ action: "setBand", band: b });
        bandTabs.appendChild(btn);
      }
    }
    for (const btn of bandTabs.children) btn.classList.toggle("active", btn.dataset.band === st.band);
    if (sensBtn) {
      const is16 = st.sensitivityMode !== "SLASH8";
      sensBtn.textContent = is16 ? "SENS: /16 HIGH (255.255.x.x)" : "SENS: /8 STD (255.x.x.x)";
      sensBtn.classList.toggle("active", is16);
    }
    if (sseBadge) {
      const ok = st.band === "SIM" || st.bandStatus.indexOf("LIVE") === 0;
      sseLive = ok;
      sseBadge.textContent = st.bandStatus;
      sseBadge.style.color = ok ? P.sseOk : P.sseWait;
    }
    if (footRight) footRight.textContent = "RX=" + st.liveTotalPkts + " • " + st.slotSlash16Total + "x/16 (" + st.slotSlash8Total + "x/8) • SPIRIT ARCHIVE: " + (st.spiritArchiveCount || 0) + " • SLOT #" + st.slot;
  }
  function stepSlot(opts = {}) {
    const isHigh16 = engine.sensitivityMode === "SLASH16";
    engine.slot = (engine.band === "SIM") ? (engine.slot + 1) : core.getUtcSlot(SLOT_MS);
    const slotNum = engine.slot;
    const keys = core.deriveSlotKeys(SEED, slotNum);
    const counts = new Uint16Array(PORT_SPAN), slash8PerPort = new Uint16Array(PORT_SPAN), slash16PerPort = new Uint16Array(PORT_SPAN);
    const isSweep = Boolean(opts.sweep || engine.forceSweepNext); engine.forceSweepNext = false;
    if (engine.band === "SIM") {
      let simActive16 = 0;
      for (let i = 0; i < PORT_SPAN; i++) {
        let c = samplePoisson(0.64); if (isSweep) c += 3 + (rng() < 0.18 ? 1 : 0);
        counts[i] = c; if (c > 0) { slash8PerPort[i] = 1; slash16PerPort[i] = 1; simActive16++; }
      }
      for (const bp of CLUTTER_PORTS) { const o = bp - PORT_BASE; counts[o] += 10 + Math.floor(rng() * 5); slash8PerPort[o] = 2; slash16PerPort[o] = 3; }
      const noisySym = core.CORE_START + (slotNum % 48), nOff = core.perm15Fwd(noisySym * 2, keys);
      counts[nOff] += 11; slash8PerPort[nOff] = 1; slash16PerPort[nOff] = 1;
      engine.slotSlash8Total = Math.min(210, Math.round(simActive16 / 95)); engine.slotSlash16Total = Math.min(65535, simActive16);
    } else {
      const totals = engine.liveTracker.getSlotTotals();
      engine.slotSlash8Total = totals.slotSlash8Total; engine.slotSlash16Total = Math.max(totals.slotSlash8Total, totals.slotSlash16Total);
      for (let i = 0; i < PORT_SPAN; i++) {
        const c = engine.liveCounts[i] + (isSweep ? 3 : 0); counts[i] = c;
        if (c > 0) { const t8 = Math.max(1, engine.liveTracker.getPortSlash8(i)); slash8PerPort[i] = t8; slash16PerPort[i] = Math.max(t8, engine.liveTracker.getPortSlash16(i)); }
        engine.liveCounts[i] = 0;
      }
      engine.liveTracker.resetSlot(); engine.liveSlotPkts = 0;
    }
    const qItem = opts.word ? { word: opts.word, slash8: opts.slash8 || 9, slash16: opts.slash16 || 22, pkts: opts.pkts || 9, exactPkts: Boolean(opts.exactPkts) } : (engine.txQueue.length > 0 ? engine.txQueue.shift() : null);
    if (qItem && qItem.word && core.WORD_TO_ID[qItem.word] !== undefined) {
      const sId = core.WORD_TO_ID[qItem.word], oA = core.perm15Fwd(sId * 2, keys), oB = core.perm15Fwd(sId * 2 + 1, keys);
      const pk = qItem.pkts || 9, s8 = qItem.slash8 || 9, s16 = Math.max(s8, qItem.slash16 || s8 * 2);
      if (qItem.exactPkts) { counts[oA] = pk; counts[oB] = pk; } else { counts[oA] += pk; counts[oB] += pk; }
      slash8PerPort[oA] = Math.max(slash8PerPort[oA], s8); slash8PerPort[oB] = Math.max(slash8PerPort[oB], s8);
      slash16PerPort[oA] = Math.max(slash16PerPort[oA], s16); slash16PerPort[oB] = Math.max(slash16PerPort[oB], s16);
    }
    const hist = new Uint32Array(129), hist16 = new Uint32Array(129);
    const pinCounts = new Uint16Array(core.ACTIVE_PINS), pinSlash8 = new Uint16Array(core.ACTIVE_PINS), pinSlash16 = new Uint16Array(core.ACTIVE_PINS);
    let ctrlTotal = 0;
    for (let off = 0; off < PORT_SPAN; off++) {
      const c = counts[off], c16 = slash16PerPort[off], idx = core.perm15Inv(off, keys);
      if (idx < core.ACTIVE_PINS) { pinCounts[idx] = c; pinSlash8[idx] = slash8PerPort[off]; pinSlash16[idx] = c16; }
      else { hist[c < 128 ? c : 128]++; hist16[c16 < 128 ? c16 : 128]++; ctrlTotal++; }
    }
    const stRaw = trimmedStats(hist, ctrlTotal), st16 = trimmedStats(hist16, ctrlTotal);
    const mu = stRaw.mu, sigma = stRaw.sigma, mu16 = st16.mu, sigma16 = st16.sigma;
    const stAmb = ambientNoiseStats(hist, ctrlTotal);
    engine.latestMu = Number(mu.toFixed(4)); engine.latestSigma = Number(sigma.toFixed(3));
    engine.latestMu16 = Number(mu16.toFixed(4)); engine.latestSigma16 = Number(sigma16.toFixed(3));
    engine.noiseMu = Number(stAmb.mu.toFixed(5)); engine.noiseSigma = Number(stAmb.sigma.toFixed(4));
    const rowBins = new Array(WATERFALL_COLS).fill(0);
    for (let off = 0; off < PORT_SPAN; off++) {
      const bin = Math.min(WATERFALL_COLS - 1, Math.floor((off / PORT_SPAN) * WATERFALL_COLS));
      const zRaw = (counts[off] - mu) / sigma, s16p = slash16PerPort[off], s8p = slash8PerPort[off];
      const bMulti = isHigh16 && s16p >= 3 && !(s16p >= 6 && s8p <= 1);
      const z = bMulti ? Math.max(zRaw, (s16p - mu16) / sigma16) : zRaw;
      if (z > rowBins[bin]) rowBins[bin] = Number(z.toFixed(2));
    }
    engine.latestSpectrum = rowBins;
    let bestContact = null, bestRejected = null, latestSpirit = null; const slotSpirits = [];
    for (let s = 0; s < core.VOCAB.length; s++) {
      const cA = pinCounts[s * 2], cB = pinCounts[s * 2 + 1];
      const s8A = pinSlash8[s * 2] || (cA > 0 ? 1 : 0), s8B = pinSlash8[s * 2 + 1] || (cB > 0 ? 1 : 0);
      const s16A = Math.max(s8A, pinSlash16[s * 2] || 0), s16B = Math.max(s8B, pinSlash16[s * 2 + 1] || 0);
      const s8 = Math.max(1, Math.min(s8A || 1, s8B || 1)), s16 = Math.max(s8, Math.min(s16A || 1, s16B || 1));
      const isClumped = (s16 >= 6 && s8 <= 1), bDual16Gain = isHigh16 && (s16 >= 3) && !isClumped;
      const zRawA = (cA - mu) / sigma, zRawB = (cB - mu) / sigma, z16A = (s16A - mu16) / sigma16, z16B = (s16B - mu16) / sigma16;
      const zA = bDual16Gain ? Math.max(zRawA, z16A) : zRawA, zB = bDual16Gain ? Math.max(zRawB, z16B) : zRawB;
      const zChord = Math.min(zA, zB), zMax = Math.max(zRawA, zRawB), zRawChord = Math.min(zRawA, zRawB);
      const squelchGate = bDual16Gain ? 4.5 : 6.0;
      const pA = PORT_BASE + core.perm15Fwd(s * 2, keys), pB = PORT_BASE + core.perm15Fwd(s * 2 + 1, keys);
      if (zChord >= squelchGate) {
        if (!bestContact || zChord > bestContact.zChord) {
          bestContact = { symId: s, word: core.VOCAB[s], pA, pB, zA: Number(zA.toFixed(2)), zB: Number(zB.toFixed(2)), zChord: Number(zChord.toFixed(2)), slash8: s8, slash16: s16, tier: core.dispersionTierDual(s8, s16, engine.sensitivityMode), slot: slotNum, sweep: isSweep, band: engine.band };
        }
      } else if (zMax >= 6.5 && zRawChord < 1.8) {
        if (!bestRejected || zMax > bestRejected.zMax) bestRejected = { symId: s, word: core.VOCAB[s], pSpike: zRawA >= zRawB ? pA : pB, zMax: Number(zMax.toFixed(2)), zChord: Number(zRawChord.toFixed(2)) };
      } else if (s >= core.CORE_START && s < core.CORE_END && zChord >= 1.85) {
        latestSpirit = { word: core.VOCAB[s], z: Number(zChord.toFixed(2)), slot: slotNum, pA, pB, band: engine.band };
        engine.spiritLog.unshift(latestSpirit); slotSpirits.push(latestSpirit); if (engine.spiritLog.length > 6) engine.spiritLog.pop();
      }
    }
    if (!latestSpirit && rng() < 0.32) {
      const pick = core.CORE_START + Math.floor(rng() * (core.CORE_END - core.CORE_START));
      const zSoft = Math.max((pinCounts[pick * 2] - mu) / sigma, (pinCounts[pick * 2 + 1] - mu) / sigma);
      if (zSoft >= 2.15) {
        latestSpirit = { word: core.VOCAB[pick], z: Number(zSoft.toFixed(2)), slot: slotNum, band: engine.band, singlePin: true };
        engine.spiritLog.unshift(latestSpirit); slotSpirits.push(latestSpirit); if (engine.spiritLog.length > 6) engine.spiritLog.pop();
      }
    }
    engine.latestChord = bestContact; engine.latestRejected = bestRejected;
    let isPreambleTone = false;
    if (bestContact) {
      const toneIdx = core.PREAMBLE_TONES.indexOf(bestContact.word);
      if (toneIdx !== -1) {
        isPreambleTone = true;
        if (toneIdx === 0) { engine.preambleHits = [bestContact, null, null, null, null]; engine.preambleStage = 1; engine.preambleUnlocked = false; }
        else if (toneIdx === engine.preambleStage) { engine.preambleHits[toneIdx] = bestContact; engine.preambleStage++; if (engine.preambleStage === 5) engine.preambleUnlocked = true; }
      } else if (engine.preambleUnlocked) {
        engine.contactLog.unshift(bestContact); if (engine.contactLog.length > 8) engine.contactLog.pop();
        const gChar = core.decodeGlyphChar(bestContact.word); if (gChar) engine.decodedChars = (engine.decodedChars + gChar).slice(-64);
      } else {
        if (engine.spiritLog[0] && engine.spiritLog[0].slot === slotNum && engine.spiritLog[0].word === bestContact.word) engine.spiritLog.shift();
        for (let k = slotSpirits.length - 1; k >= 0; k--) if (slotSpirits[k].word === bestContact.word) slotSpirits.splice(k, 1);
        const ug = { word: bestContact.word, z: bestContact.zChord, slot: slotNum, pA: bestContact.pA, pB: bestContact.pB, band: engine.band, ungated: true, slash8: bestContact.slash8, slash16: bestContact.slash16, tier: bestContact.tier };
        engine.spiritLog.unshift(ug); slotSpirits.push(ug);
        while (engine.spiritLog.length > 6) engine.spiritLog.pop();
      }
    }
    if (!opts.silent && engine.band !== "SIM" && slotSpirits.length > 0) { const tsIso = new Date().toISOString(); pushPublicSpiritArchive(slotSpirits.map(sp => Object.assign({ ts: tsIso }, sp))); }
    engine.waterfall.unshift({ slot: slotNum, bins: rowBins, isSweep, chord: bestContact, isTone: isPreambleTone });
    if (engine.waterfall.length > WATERFALL_ROWS) engine.waterfall.pop();
    state = snapshotState();
    if (!opts.silent) {
      localSlotAt = performance.now();
      triggerSpectrumWave(state, false, false);
      if (state.latestChord && state.slot !== lastSlotHeard) {
        lastSlotHeard = state.slot;
        const hz = TONE_MAP[state.latestChord.word] || (220 + (state.latestChord.symId % 24) * 18);
        playSynthTone(hz, TONE_MAP[state.latestChord.word] ? 0.65 : 0.35, 0.085);
      }
      syncHeaderControls(state);
    }
  }
  function switchBand(nextBand, opts = {}) {
    if (!BAND_ORDER.includes(nextBand)) return;
    const isRedial = Boolean(opts && opts.redial) && engine.band === nextBand;
    if (portHandle) { portHandle.close(); portHandle = null; }
    clearTimeout(redialTimer);
    engine.band = nextBand; engine.txQueue = []; engine.forceSweepNext = false;
    engine.liveCounts.fill(0); engine.liveTracker.resetSlot(); engine.liveSlotPkts = 0; if (!isRedial) engine.lastWireSample = "";
    if (!isRedial) { engine.latestChord = null; engine.latestRejected = null; engine.latestSpectrum = new Array(WATERFALL_COLS).fill(0); }
    if (nextBand === "SIM") { engine.spiritLog = []; engine.bandStatus = "LOCAL CALIBRATION"; stepSlot({ silent: true }); triggerSpectrumWave(state, false, true); syncHeaderControls(state); return; }
    if (!isRedial) {
      engine.spiritLog = loadPublicSpiritBand(nextBand); engine.latestMu = 0; engine.latestSigma = 0.5; engine.latestMu16 = 0; engine.latestSigma16 = 0.5; engine.noiseMu = 0; engine.noiseSigma = 0;
      engine.preambleHits = [null, null, null, null, null]; engine.preambleStage = 0; engine.preambleUnlocked = false; engine.contactLog = []; engine.decodedChars = "";
    }
    portHandle = ports.openViewingPort(nextBand, PUB_CFG, {
      onStatus: (txt) => {
        engine.bandStatus = txt; state = snapshotState(); syncHeaderControls(state);
        if (txt.indexOf("CLOSED") === 0 || txt.indexOf("WAIT/OFFLINE") === 0) {
          clearTimeout(redialTimer);
          redialTimer = setTimeout(() => { if (engine.band === nextBand && String(engine.bandStatus || "").indexOf("LIVE") !== 0) switchBand(nextBand, { redial: true }); }, 3500);
        }
      },
      onHit: (offsets, sample, weight = 1, _d8 = 0, originBucket8 = -1, _slot = undefined, _d16 = 0, originBucket16 = -1) => {
        for (const off of offsets) {
          const idx = off & 0x7fff;
          engine.liveCounts[idx] = Math.min(65535, engine.liveCounts[idx] + weight);
          if (originBucket8 >= 0) {
            const b8 = originBucket8 & 0xff;
            const b16 = originBucket16 >= 0 ? (originBucket16 & 0xffff) : (((b8 << 8) | (idx & 0xff)) >>> 0);
            engine.liveTracker.record(idx, b8, b16);
          }
        }
        engine.liveSlotPkts += weight; engine.liveTotalPkts += weight;
        if (sample) engine.lastWireSample = sample;
      }
    });
    state = snapshotState(); triggerSpectrumWave(state, false, true); syncHeaderControls(state);
  }
  function sendControl(payload) {
    const act = (payload && payload.action) || "";
    if (act === "setBand") switchBand(String(payload.band || "SIM"));
    else if (act === "cycleBand") switchBand(BAND_ORDER[(BAND_ORDER.indexOf(engine.band) + 1) % BAND_ORDER.length]);
    else if (act === "cycleView") { engine.viewMode = engine.viewMode === "DUAL" ? "CONTACT" : (engine.viewMode === "CONTACT" ? "SPIRIT" : "DUAL"); state = snapshotState(); syncHeaderControls(state); }
    else if (act === "toggleSensitivity") { engine.sensitivityMode = engine.sensitivityMode === "SLASH16" ? "SLASH8" : "SLASH16"; state = snapshotState(); syncHeaderControls(state); }
    else if (act === "injectSweep" && engine.band === "SIM") stepSlot({ sweep: true });
    else if (act === "queueBeacon" && engine.band === "SIM") {
      for (const w of ["TONE_D4","TONE_E4","TONE_C4","TONE_C3","TONE_G3","SIGNAL","SAFE","WATCH","PEACE"]) engine.txQueue.push({ word: w, slash8: 11, slash16: 27, pkts: 9 });
      stepSlot();
    }
    else if (act === "queueWhisper16" && engine.band === "SIM") {
      for (const w of ["TONE_D4","TONE_E4","TONE_C4","TONE_C3","TONE_G3","LISTEN","WITNESS"]) engine.txQueue.push({ word: w, slash8: 2, slash16: 5, pkts: 5, exactPkts: true });
      stepSlot();
    }
    else if (act === "queueQuietSim" && engine.band === "SIM") {
      for (const w of ["TONE_D4","TONE_E4","TONE_C4","TONE_C3","TONE_G3","GARDEN","BRIDGE"]) engine.txQueue.push({ word: w, slash8: 14, slash16: 34, pkts: 10 });
      stepSlot();
    }
  }
  if (sensBtn) sensBtn.addEventListener("click", () => sendControl({ action: "toggleSensitivity" }));
  const allButtons = [
    { id: "band", x: 24, y: 664, w: 166, h: 38, simOnly: false, label: () => "BAND: " + (state ? state.band : "SIM") },
    { id: "mode", x: 196, y: 664, w: 140, h: 38, simOnly: false, label: () => "VIEW: " + (state ? state.viewMode : "DUAL") },
    { id: "sens", x: 342, y: 664, w: 150, h: 38, simOnly: false, label: () => (state && state.sensitivityMode === "SLASH8") ? "SENS: /8 STD" : "SENS: /16 HIGH" },
    { id: "sweep", x: 498, y: 664, w: 148, h: 38, simOnly: true, label: () => "SWEEP CLUTTER" },
    { id: "burst", x: 652, y: 664, w: 142, h: 38, simOnly: true, label: () => "5-NOTE SWARM" },
    { id: "whisper16", x: 800, y: 664, w: 138, h: 38, simOnly: true, label: () => "FAINT /16 TEST" },
    { id: "quietSim", x: 944, y: 664, w: 122, h: 38, simOnly: true, label: () => "GARDEN CHORD" }
  ];
  function getVisibleButtons() { const isSim = !state || state.band === "SIM"; return isSim ? allButtons : allButtons.filter(b => !b.simOnly); }
  function hitTestButton(ev) {
    const rect = canvas.getBoundingClientRect();
    const sx = (ev.clientX - rect.left) * (width / rect.width), sy = (ev.clientY - rect.top) * (height / rect.height);
    for (const b of getVisibleButtons()) { if (sx >= b.x && sx <= b.x + b.w && sy >= b.y && sy <= b.y + b.h) return b; }
    return null;
  }
  canvas.addEventListener("mousemove", (ev) => { canvas.style.cursor = hitTestButton(ev) ? "pointer" : "default"; });
  canvas.addEventListener("click", (ev) => {
    const b = hitTestButton(ev); if (!b) return;
    if (b.id === "band") sendControl({ action: "cycleBand" });
    else if (b.id === "mode") sendControl({ action: "cycleView" });
    else if (b.id === "sweep") sendControl({ action: "injectSweep" });
    else if (b.id === "burst") sendControl({ action: "queueBeacon" });
    else if (b.id === "sens") sendControl({ action: "toggleSensitivity" });
    else if (b.id === "whisper16") sendControl({ action: "queueWhisper16" });
    else if (b.id === "quietSim") sendControl({ action: "queueQuietSim" });
  });
function drawPanel(x, y, w, h, borderCol, fillCol) {
    ctx.fillStyle = fillCol || PALETTES[themeMode].panelFill; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = borderCol; ctx.lineWidth = 1.2; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }
  function portToX(port, x0, w) { return x0 + ((port - PORT_BASE) / PORT_SPAN) * w; }

  function render() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0) {
      const dpr = window.devicePixelRatio || 1;
      const targetW = Math.min(3840, Math.max(width, Math.round(rect.width * dpr)));
      const targetH = Math.round(targetW * (height / width));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    }
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    const P = PALETTES[themeMode];
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, P.bg0); bgGrad.addColorStop(1, P.bg1);
    ctx.fillStyle = bgGrad; ctx.fillRect(0, 0, width, height);
    if (!state) { requestAnimationFrame(render); return; }

    drawPanel(18, 12, 1244, 52, P.hdrBorder);
    ctx.fillStyle = P.title; ctx.font = "bold 18px Consolas, monospace";
    ctx.fillText("MIDNIGHT MANIFESTO // PUBLIC SETI FIREHOSE ANTENNA v0.4.1", 34, 34);
    ctx.fillStyle = P.sub; ctx.font = "12px Consolas, monospace";
    ctx.fillText("APERTURE: " + state.bandStatus + " • RX=" + state.liveTotalPkts + " • " + (state.lastWireSample || "512-SYM DUAL-PAGE • 1,024 PINS"), 34, 52);

    const isQuiet = state.conduitMode === "QUIET_CONDUIT";
    const pills = [
      { text: "SLOT #" + state.slot, col: P.pillSlotCol, bg: P.pillSlotBg },
      { text: (state.sensitivityMode === "SLASH8" ? "/8 STD 6.0σ" : "/16 HIGH 4.5σ"), col: state.sensitivityMode === "SLASH8" ? P.pillCtrlCol : P.pillOkCol, bg: state.sensitivityMode === "SLASH8" ? P.pillCtrlBg : P.pillOkBg },
      { text: (function() { const m = state.noiseMu !== undefined ? Number(state.noiseMu) : Number(state.latestMu || 0); const s = state.noiseSigma !== undefined ? Number(state.noiseSigma) : Number(state.latestSigma || 0); const fm = m === 0 ? "0.00" : (m < 0.001 ? m.toFixed(4) : (m < 0.1 ? m.toFixed(3) : m.toFixed(2))); const fsig = s === 0 ? "0.00" : (s < 0.1 ? s.toFixed(3) : s.toFixed(2)); return "CTRL μ=" + fm + " σ=" + fsig; })(), col: P.pillCtrlCol, bg: P.pillCtrlBg },
      
      { text: state.preambleUnlocked ? "5-NOTE GATE: LOCKED" : "GATE: " + state.preambleStage + "/5", col: state.preambleUnlocked ? P.pillLockCol : P.pillWaitCol, bg: state.preambleUnlocked ? P.pillOkBg : P.pillWarnBg }
    ];
    let px = 1244; ctx.font = "bold 11px Consolas, monospace";
    for (let i = pills.length - 1; i >= 0; i--) {
      const p = pills[i]; const tw = ctx.measureText(p.text).width + 18; px -= tw;
      ctx.fillStyle = p.bg; ctx.fillRect(px, 23, tw, 28);
      ctx.strokeStyle = p.col; ctx.strokeRect(px + 0.5, 23.5, tw - 1, 27);
      ctx.fillStyle = p.col; ctx.fillText(p.text, px + 9, 41); px -= 8;
    }

    drawPanel(18, 74, 784, 192, P.specBorder);
    ctx.fillStyle = P.specTitle; ctx.font = "bold 13px Consolas, monospace";
    ctx.fillText("EPHEMERAL BAND SPECTRUM (TCP SYN 32768–65535) // COHERENT CHORD + /8 & /16 DUAL-GAIN", 32, 94);
    const sx0 = 46, sy0 = 108, sw = 740, sh = 132, maxZPlot = 13.5;
    const yForZ = (z) => sy0 + sh - Math.max(0, Math.min(1, z / maxZPlot)) * sh;
    ctx.fillStyle = P.wellSpec; ctx.fillRect(sx0, sy0, sw, sh);
    if (themeMode === "light") { ctx.strokeStyle = "rgba(148, 163, 184, 0.35)"; ctx.strokeRect(sx0 + 0.5, sy0 + 0.5, sw - 1, sh - 1); }

    if (state.viewMode !== "CONTACT") {
      const y2 = yForZ(2.2); ctx.strokeStyle = P.lineSpirit; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(sx0, y2); ctx.lineTo(sx0 + sw, y2); ctx.stroke();
      ctx.fillStyle = P.txtSpirit; ctx.font = "11px Consolas, monospace"; ctx.fillText("2.2σ SPIRIT", sx0 + 6, y2 - 4);
    }
    if (state.viewMode !== "SPIRIT") {
      const sq = state.sensitivityMode === "SLASH8" ? 6.0 : 4.5;
      const y6 = yForZ(sq); ctx.strokeStyle = P.lineSquelch; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(sx0, y6); ctx.lineTo(sx0 + sw, y6); ctx.stroke();
      ctx.fillStyle = P.txtSquelch; ctx.font = "11px Consolas, monospace"; ctx.fillText(sq.toFixed(1) + "σ " + (sq < 6 ? "/16 HIGH-SENS SQUELCH (255.255.x.x)" : "/8 CONTACT SQUELCH (255.x.x.x)"), sx0 + 6, y6 - 5);
    }
    ctx.setLineDash([]);

    const binW = sw / WATERFALL_COLS;
    for (let i = 0; i < WATERFALL_COLS; i++) {
      const z = Math.max(0, state.latestSpectrum[i] || 0);
      const bh = Math.min(sh, (z / maxZPlot) * sh);
      if (bh <= 0.5) continue;
      ctx.fillStyle = z >= 6.0 ? P.binHigh : (z >= 2.2 ? P.binMid : P.binLow);
      ctx.fillRect(sx0 + i * binW, sy0 + sh - bh, Math.max(1.5, binW - 0.8), bh);
    }

    if (state.latestRejected) {
      const rx = portToX(state.latestRejected.pSpike, sx0, sw), ry = yForZ(state.latestRejected.zMax);
      ctx.strokeStyle = P.rejLine; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(rx, sy0 + sh); ctx.lineTo(rx, ry); ctx.stroke();
      ctx.fillStyle = P.rejLine; ctx.beginPath(); ctx.arc(rx, ry, 3.5, 0, Math.PI * 2); ctx.fill();
      const lbl = "SINGLE-PIN " + state.latestRejected.pSpike + " REJECTED (twin quiet -> minZ=" + state.latestRejected.zChord.toFixed(1) + "σ)";
      ctx.font = "11px Consolas, monospace"; const lw = ctx.measureText(lbl).width + 10;
      const lx = Math.min(sx0 + sw - lw - 4, Math.max(sx0 + 145, rx - lw / 2));
      ctx.fillStyle = P.rejBg; ctx.fillRect(lx, sy0 + 6, lw, 18);
      ctx.strokeStyle = P.rejLine; ctx.strokeRect(lx, sy0 + 6, lw, 18);
      ctx.fillStyle = P.rejTxt; ctx.fillText(lbl, lx + 5, sy0 + 19);
    }

    if (state.latestChord && state.viewMode !== "SPIRIT") {
      const ch = state.latestChord;
      const xA = portToX(ch.pA, sx0, sw), xB = portToX(ch.pB, sx0, sw), yA = yForZ(ch.zA), yB = yForZ(ch.zB);
      const midX = (xA + xB) / 2, apexY = Math.max(sy0 + 26, Math.min(yA, yB) - 34);
      ctx.save(); ctx.strokeStyle = P.arcLine; ctx.shadowColor = P.arcLine; ctx.shadowBlur = themeMode === "dark" ? 10 : 0; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(xA, yA); ctx.quadraticCurveTo(midX, apexY, xB, yB); ctx.stroke();
      for (const [pxP, pyP] of [[xA, yA], [xB, yB]]) {
        ctx.beginPath(); ctx.moveTo(pxP, sy0 + sh); ctx.lineTo(pxP, pyP); ctx.stroke();
        ctx.fillStyle = P.arcDot; ctx.beginPath(); ctx.arc(pxP, pyP, 4.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      const badge = "CHORD: " + ch.word + " [" + ch.pA + "↔" + ch.pB + "] " + (ch.slash16 || ch.slash8 || 1) + "x/16 (" + (ch.slash8 || 1) + "x/8) " + (ch.tier || "SOLO") + " Z=" + ch.zChord.toFixed(1) + "σ";
      ctx.font = "bold 11px Consolas, monospace"; const bw = ctx.measureText(badge).width + 14;
      const bx = Math.min(sx0 + sw - bw - 6, Math.max(sx0 + 6, midX - bw / 2));
      ctx.fillStyle = P.arcBg; ctx.fillRect(bx, sy0 + 28, bw, 20);
      ctx.strokeStyle = P.arcLine; ctx.strokeRect(bx, sy0 + 28, bw, 20);
      ctx.fillStyle = P.arcTxt; ctx.fillText(badge, bx + 7, sy0 + 42);
    }

    ctx.fillStyle = P.axisTxt; ctx.font = "11px Consolas, monospace";
    ctx.fillText("32768", sx0, sy0 + sh + 16); ctx.fillText("40960", sx0 + sw * 0.25 - 16, sy0 + sh + 16);
    ctx.fillText("49152", sx0 + sw * 0.5 - 16, sy0 + sh + 16); ctx.fillText("57344", sx0 + sw * 0.75 - 16, sy0 + sh + 16);
    ctx.fillText("65535", sx0 + sw - 34, sy0 + sh + 16);

    drawPanel(18, 276, 784, 372, P.wfBorder);
    ctx.fillStyle = P.wfTitle; ctx.font = "bold 13px Consolas, monospace";
    ctx.fillText("TIME-HOPPING PHOSPHOR WATERFALL (34 UTC SLOTS • CONTROL-FLOOR NORMALIZED)", 32, 296);
    const wx0 = 64, wy0 = 308, ww = 722, wh = 323, rowH = wh / WATERFALL_ROWS, colW = ww / WATERFALL_COLS;
    ctx.fillStyle = P.wellWf; ctx.fillRect(wx0, wy0, ww, wh);
    if (themeMode === "light") { ctx.strokeStyle = "rgba(148, 163, 184, 0.35)"; ctx.strokeRect(wx0 + 0.5, wy0 + 0.5, ww - 1, wh - 1); }

    let labeledSweep = false;
    for (let r = 0; r < state.waterfall.length; r++) {
      const row = state.waterfall[r], ry = wy0 + r * rowH;
      if (r % 5 === 0) { ctx.fillStyle = P.axisTxt; ctx.font = "10px Consolas, monospace"; ctx.fillText(r === 0 ? "NOW" : "-" + r, 26, ry + rowH - 1); }
      if (row.isSweep) { ctx.fillStyle = P.wfSweepRow; ctx.fillRect(wx0, ry, ww, rowH); }
      for (let c = 0; c < WATERFALL_COLS; c++) {
        const z = row.bins[c]; if (z < 0.7) continue;
        ctx.fillStyle = z >= 5.8 ? P.wfHigh : (z >= 2.3 ? P.wfMid : P.wfLow);
        ctx.fillRect(wx0 + c * colW, ry + 0.5, Math.max(1.5, colW - 0.5), Math.max(1.5, rowH - 1));
      }
      if (row.chord && state.viewMode !== "SPIRIT") {
        ctx.fillStyle = row.isTone ? P.legMotif : P.legChord;
        for (const p of [row.chord.pA, row.chord.pB]) {
          const dx = portToX(p, wx0, ww), dy = ry + rowH / 2;
          ctx.beginPath(); ctx.moveTo(dx, dy - 4.2); ctx.lineTo(dx + 4.2, dy); ctx.lineTo(dx, dy + 4.2); ctx.lineTo(dx - 4.2, dy); ctx.closePath(); ctx.fill();
        }
      }
      if (row.isSweep && !labeledSweep) {
        labeledSweep = true;
        const tag = row.chord ? ("SWEEP +3/PORT CANCELLED • " + row.chord.word + " SURVIVED") : "SWEEP +3/PORT CLUTTER (CANCELLED BY CTRL FLOOR)";
        ctx.font = "bold 10px Consolas, monospace"; const tw = ctx.measureText(tag).width + 12, tx = wx0 + ww - tw - 6, ty = Math.max(wy0 + 2, ry - 4);
        ctx.fillStyle = P.sweepTagBg; ctx.fillRect(tx, ty, tw, 16);
        ctx.strokeStyle = P.sweepTagBorder; ctx.strokeRect(tx, ty, tw, 16);
        ctx.fillStyle = P.sweepTagTxt; ctx.fillText(tag, tx + 6, ty + 11.5);
      }
    }
    ctx.font = "11px Consolas, monospace";
    ctx.fillStyle = P.legMotif; ctx.fillText("◆ Choice-B Motif Pins", wx0, wy0 + wh + 13);
    ctx.fillStyle = P.legChord; ctx.fillText("◆ Payload Chord Pins (A+B)", wx0 + 178, wy0 + wh + 13);
    ctx.fillStyle = P.legDrift; ctx.fillText("■ 2.2σ Drift", wx0 + 388, wy0 + wh + 13);
    ctx.fillStyle = P.legSweep; ctx.fillText("■ Sweep / Single-Pin Clutter", wx0 + 505, wy0 + wh + 13);

    drawPanel(814, 74, 448, 172, P.gateBorder);
    ctx.fillStyle = P.gateTitle; ctx.font = "bold 13px Consolas, monospace";
    ctx.fillText("CHOICE-B HARMONIC GATE (25-TONE 2-OCTAVE CLUE)", 828, 94);
    const barHeights = [0.72, 0.86, 0.62, 0.36, 0.52];
    for (let i = 0; i < 5; i++) {
      const bx = 828 + i * 85, by = 106, bw = 75, bh = 106, hit = state.preambleHits[i];
      ctx.fillStyle = P.gateCellBg; ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = hit ? P.arcLine : P.gateCellIdleBorder; ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      const fillH = Math.floor((bh - 34) * barHeights[i]);
      ctx.fillStyle = hit ? P.gateFillHit : P.gateFillIdle; ctx.fillRect(bx + 5, by + bh - 22 - fillH, bw - 10, fillH);
      if (hit) { ctx.fillStyle = P.gateTopHit; ctx.fillRect(bx + 5, by + bh - 22 - fillH, bw - 10, 3); }
      ctx.fillStyle = hit ? P.gateLblHit : P.gateLblIdle; ctx.font = "bold 11px Consolas, monospace"; ctx.fillText(TONE_LABELS[i].split(" ")[0], bx + 8, by + 15);
      ctx.font = "10px Consolas, monospace"; ctx.fillStyle = hit ? P.gateSubHit : P.axisTxt; ctx.fillText(hit ? ((hit.slash16 || hit.slash8 || 1) + "x/16 " + hit.zChord.toFixed(0) + "σ") : "WAIT", bx + 8, by + 29);
      ctx.fillStyle = P.gateLblIdle; ctx.fillText(hit ? String(hit.pA) : "-----", bx + 8, by + bh - 6);
    }
    ctx.fillStyle = state.preambleUnlocked ? P.pillOkCol : P.pillWarnCol; ctx.font = "11px Consolas, monospace";
    ctx.fillText(state.preambleUnlocked ? "MOTIF [14,16,12,0,7] VERIFIED • DECODER ARMED" : "CLUE: [+2, -4, -12, +7] SEMITONES FROM D4", 828, 234);

    drawPanel(814, 256, 448, 392, P.contactBorder);
    ctx.fillStyle = P.contactTitle; ctx.font = "bold 13px Consolas, monospace";
    ctx.fillText("PRIVATE CONTACT STREAM (DUAL-GAIN /16 + /8 DISPERSION)", 828, 276);
    const basePhrase = state.contactLog.slice().reverse().map(x => x.word).join(" • ") || "(listening...)";
    const phrase = state.decodedChars ? ("TXT:[" + state.decodedChars + "] | " + basePhrase) : basePhrase;
    ctx.fillStyle = P.phraseBg; ctx.fillRect(828, 285, 420, 26);
    ctx.strokeStyle = P.phraseBorder; ctx.strokeRect(828.5, 285.5, 419, 25);
    ctx.fillStyle = P.phraseTxt; ctx.font = "bold 12px Consolas, monospace";
    ctx.save(); ctx.beginPath(); ctx.rect(832, 285, 412, 26); ctx.clip(); ctx.fillText(phrase, 836, 302); ctx.restore();

    for (let i = 0; i < Math.min(6, state.contactLog.length); i++) {
      const item = state.contactLog[i], cy = 319 + i * 26;
      const s8 = item.slash8 || 1, s16 = item.slash16 || s8, tier = item.tier || "SOLO";
      ctx.fillStyle = i === 0 ? P.rowTopBg : P.rowIdleBg; ctx.fillRect(828, cy, 420, 22);
      ctx.fillStyle = item.word === "QUIET" ? P.wordQuiet : P.wordNorm; ctx.font = "bold 12px Consolas, monospace"; ctx.fillText(item.word.padEnd(8, " "), 834, cy + 15);
      ctx.fillStyle = P.sub; ctx.font = "11px Consolas, monospace"; ctx.fillText("[" + item.pA + "↔" + item.pB + "]", 904, cy + 15);
      ctx.fillStyle = tier === "SWARM" ? P.wordNorm : (tier === "CLUMPED" ? P.wordQuiet : (tier === "CLUSTER" ? P.tierCluster : P.sub));
      ctx.fillText(s16 + "/16(" + s8 + "/8) " + tier.slice(0, 5), 1010, cy + 15);
      ctx.fillStyle = item.sweep ? P.zSweep : P.zNorm; ctx.fillText(item.zChord.toFixed(1) + "σ", 1138, cy + 15);
      ctx.fillStyle = P.axisTxt; ctx.fillText("#" + String(item.slot).slice(-3), 1196, cy + 15);
    }

    ctx.strokeStyle = P.divSpirit; ctx.beginPath(); ctx.moveTo(828, 486); ctx.lineTo(1248, 486); ctx.stroke();
    ctx.fillStyle = P.spiritTitle; ctx.font = "bold 12px Consolas, monospace"; ctx.fillText("SPIRIT BOX STREAM (~2.2σ AMBIENT DRIFT)", 828, 505);
    ctx.fillStyle = P.spiritSub; ctx.font = "10px Consolas, monospace"; const spSub = (state.spiritArchiveCount > 0) ? ("ARCHIVED: " + state.spiritArchiveCount + " • NOISE TAIL") : "POISSON NOISE TAIL"; ctx.fillText(spSub, 1248 - ctx.measureText(spSub).width, 505);
    for (let i = 0; i < Math.min(5, state.spiritLog.length); i++) {
      const sp = state.spiritLog[i], sy = 515 + i * 24;
      ctx.fillStyle = P.spiritRowBg; ctx.fillRect(828, sy, 420, 20);
      ctx.fillStyle = P.spiritWord; ctx.font = "11px Consolas, monospace"; ctx.fillText("..." + sp.word.toLowerCase() + "...", 836, sy + 14);
      ctx.fillStyle = sp.ungated ? P.wordNorm : P.spiritZ; ctx.fillText((sp.ungated ? "chord " : "drift ") + sp.z.toFixed(2) + "σ", 990, sy + 14);
      ctx.fillStyle = sp.ungated ? P.tierCluster : P.axisTxt; ctx.fillText("#" + String(sp.slot).slice(-3) + (sp.ungated ? (" [ungated " + (sp.slash16 || sp.slash8 || 1) + "/16]") : " [noise]"), 1096, sy + 14);
    }

    drawPanel(18, 656, 1244, 52, P.botBorder);
    const visButtons = getVisibleButtons();
    for (const b of visButtons) {
      ctx.fillStyle = P.btnFill; ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = b.id === "burst" ? P.btnStrBurst : (b.id === "sweep" ? P.btnStrSweep : (b.id === "quietSim" ? P.btnStrQuiet : P.btnStrDefault));
      ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
      ctx.fillStyle = P.btnTxt; ctx.font = "bold 11px Consolas, monospace";
      const txt = b.label(), tw = ctx.measureText(txt).width;
      ctx.fillText(txt, b.x + (b.w - tw) / 2, b.y + 23);
    }

    if (state.band !== "SIM") {
      const lx = 498, ly = 664, lw = 568, lh = 38;
      ctx.fillStyle = P.liveStripBg; ctx.fillRect(lx, ly, lw, lh);
      ctx.strokeStyle = P.liveStripBorder; ctx.strokeRect(lx + 0.5, ly + 0.5, lw - 1, lh - 1);
      ctx.font = "bold 11px Consolas, monospace";
      const liveMsg = false
        ? ("LIVE DISH ARMED (TCP SYN 32768–65535) • RX=" + state.liveTotalPkts + " PKTS • SIM INJECTORS LOCKED")
        : ("LIVE BAND [" + state.band + "] ACTIVE • RX=" + state.liveTotalPkts + " • SIM INJECTORS LOCKED");
      ctx.fillStyle = P.liveStripHi;
      const mw = ctx.measureText(liveMsg).width;
      ctx.fillText(liveMsg, lx + Math.max(12, (lw - mw) / 2), ly + 23);
    }

    const gx = 1074, gy = 668, gw = 172, gh = 28;
    const prog = Math.min(1, (performance.now() - localSlotAt) / (state.slotDurationMs || 2400));
    ctx.fillStyle = P.progBg; ctx.fillRect(gx, gy, gw, gh);
    ctx.fillStyle = P.progFill; ctx.fillRect(gx, gy, gw * prog, gh);
    ctx.strokeStyle = P.progBorder; ctx.strokeRect(gx + 0.5, gy + 0.5, gw - 1, gh - 1);
    ctx.fillStyle = P.progTxt; ctx.font = "11px Consolas, monospace";
    ctx.fillText((state.band === "SIM" && state.txQueueLen) ? ("TX QUEUE: " + state.txQueueLen + " SLOTS") : "LIVE SLOT SCAN", gx + 14, gy + 18);

    ctx.fillStyle = P.scanline;
    for (let y = 0; y < height; y += 3) ctx.fillRect(0, y, width, 1);
    requestAnimationFrame(render);
  }

  
  const prewarm = [{},{},{},{},{},{},{},{},{},{},{},{},{},{ sweep: true },{},{},{},{},{},{},{},{},{ word: "TONE_D4", slash8: 9, slash16: 22 },{ word: "TONE_E4", slash8: 9, slash16: 21 },{ word: "TONE_C4", slash8: 10, slash16: 25 },{ word: "TONE_C3", slash8: 9, slash16: 20 },{ word: "TONE_G3", slash8: 11, slash16: 27 },{ word: "HELLO", slash8: 9, slash16: 21 },{ word: "EARTH", slash8: 10, slash16: 24 },{ word: "WITNESS", slash8: 12, slash16: 29 },{ word: "LANTERN", sweep: true, slash8: 8, slash16: 19 },{ word: "BRIDGE", slash8: 9, slash16: 22 },{ word: "GARDEN", slash8: 11, slash16: 26 },{ word: "PEACE", slash8: 12, slash16: 31 }];
  for (const p of prewarm) stepSlot(Object.assign({ silent: true }, p));
  syncHeaderControls(state);
  setTimeout(() => switchBand("MQTT_EMQX"), 350);
  setInterval(() => stepSlot(), SLOT_MS);
  requestAnimationFrame(render);
})();