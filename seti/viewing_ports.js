"use strict";
(function(root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./ephemeris_core.js"));
  else root.ProjectSETIPorts = factory(root.ProjectSETICore);
})(typeof globalThis !== "undefined" ? globalThis : this, function(core) {
  function utf8Enc(str) {
    const s = String(str || ""); const out = [];
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }
  function utf8Dec(u8, s, e) {
    let out = "";
    for (let i = s; i < e; i++) {
      const b = u8[i];
      if (b < 0x80) out += String.fromCharCode(b);
      else if ((b & 0xe0) === 0xc0 && i + 1 < e) out += String.fromCharCode(((b & 0x1f) << 6) | (u8[++i] & 0x3f));
      else if (i + 2 < e) { out += String.fromCharCode(((b & 0x0f) << 12) | ((u8[i + 1] & 0x3f) << 6) | (u8[i + 2] & 0x3f)); i += 2; }
    }
    return out;
  }
  function encVarLen(n) { const out = []; do { let b = n % 128; n = Math.floor(n / 128); if (n > 0) b |= 0x80; out.push(b); } while (n > 0); return out; }
  function encStr(s) { const b = utf8Enc(s); return [(b.length >>> 8) & 0xff, b.length & 0xff, ...b]; }
  function buildMqttConnect(clientId, user, pass) {
    let flags = 0x02; if (user) flags |= 0x80; if (pass) flags |= 0x40;
    const body = [0x00, 0x04, 0x4d, 0x51, 0x54, 0x54, 0x04, flags, 0x00, 0x1e, ...encStr(clientId)];
    if (user) body.push(...encStr(user));
    if (pass) body.push(...encStr(pass));
    return new Uint8Array([0x10, ...encVarLen(body.length), ...body]);
  }
  function buildMqttSub(pktId, topic) { const body = [(pktId >>> 8) & 0xff, pktId & 0xff, ...encStr(topic), 0x00]; return new Uint8Array([0x82, ...encVarLen(body.length), ...body]); }
  function toU8(buf) {
    if (buf instanceof Uint8Array) return buf;
    if (ArrayBuffer.isView(buf)) return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
    if (buf instanceof ArrayBuffer) return new Uint8Array(buf);
    return null;
  }
  function parseMqttFrames(buf, onPub) {
    const u8 = toU8(buf); if (!u8) return;
    let pos = 0;
    while (pos + 2 <= u8.length) {
      const hdr = u8[pos++];
      let mult = 1, rem = 0, byte = 0, g = 0;
      do { if (pos >= u8.length) return; byte = u8[pos++]; rem += (byte & 0x7f) * mult; mult *= 128; if (++g > 4) return; } while ((byte & 0x80) !== 0);
      if (pos + rem > u8.length) return;
      const end = pos + rem;
      if ((hdr & 0xf0) === 0x30 && pos + 2 <= end) {
        const qos = (hdr >>> 1) & 0x03;
        const tLen = (u8[pos] << 8) | u8[pos + 1];
        const pStart = pos + 2 + tLen + (qos > 0 ? 2 : 0);
        if (pStart <= end) onPub(utf8Dec(u8, pos + 2, pos + 2 + tLen), utf8Dec(u8, pStart, Math.min(end, pStart + 160)), end - pStart);
      }
      pos = end;
    }
  }
  function extractHighPorts(text) {
    const s = String(text || ""); const out = []; let cur = "";
    for (let i = 0; i <= s.length; i++) {
      const ch = i < s.length ? s.charCodeAt(i) : 0;
      if (ch >= 48 && ch <= 57) cur += s[i];
      else {
        if (cur.length === 5) { const p = Number(cur); if (p >= 32768 && p <= 65535) { out.push(p - 32768); if (out.length >= 2) break; } }
        cur = "";
      }
    }
    return out;
  }
  function mapSignalToOffsets(sKey, sPayload) {
    const hits = extractHighPorts(String(sKey || "") + " " + String(sPayload || ""));
    return hits.length > 0 ? hits : [core.fnv1a32(sKey) & 0x7fff];
  }
  function openViewingPort(sBand, oCfg, callbacks) {
    const WS = typeof WebSocket !== "undefined" ? WebSocket : null;
    const onHit = callbacks.onHit || function() {};
    const onStatus = callbacks.onStatus || function() {};
    const onOpen = callbacks.onOpen || function() {};
    if (!WS) { onStatus("NO_WS_RUNTIME"); return { send() {}, close() {} }; }
    let ws = null, pingTimer = null, closed = false;
    function handleMqttBinary(data) {
      if (!data) return;
      const cb = (t, p) => { const segs = t.split("/"); const rootSeg = segs[0] || t; const subSeg = segs[1] || p.slice(0, 12) || rootSeg; const b8 = core.fnv1a32(rootSeg) & 0xff; const b16 = ((b8 << 8) | (core.fnv1a32(rootSeg + "/" + subSeg) & 0xff)) >>> 0; onHit(mapSignalToOffsets(t, p), "mqtt:" + t.slice(0, 38), 1, 0, b8, undefined, 0, b16); };
      if (typeof data.arrayBuffer === "function") data.arrayBuffer().then(ab => { if (!closed) parseMqttFrames(ab, cb); }).catch(() => {});
      else parseMqttFrames(data, cb);
    }
    try {
      if (sBand === "MQTT_EMQX" || sBand === "MQTT_MOSQ") {
        const c = oCfg.viewingPorts[sBand];
        onStatus("DIALING " + sBand);
        ws = new WS(c.url, ["mqtt"]);
        try { ws.binaryType = "arraybuffer"; } catch (_) {}
        ws.onopen = () => {
          onStatus("LIVE // " + sBand); onOpen();
          const cid = "seti-" + Math.random().toString(16).slice(2, 10);
          ws.send(buildMqttConnect(cid, c.user, c.pass));
          setTimeout(() => { if (!closed && ws.readyState === 1) ws.send(buildMqttSub(1, c.topic)); }, 140);
          pingTimer = setInterval(() => { if (!closed && ws.readyState === 1) ws.send(new Uint8Array([0xc0, 0x00])); }, 20000);
        };
        ws.onmessage = (ev) => handleMqttBinary(ev.data);
      } else if (sBand === "NOSTR") {
        const c = oCfg.viewingPorts.NOSTR;
        onStatus("DIALING NOSTR");
        ws = new WS(c.url);
        ws.onopen = () => { onStatus("LIVE // NOSTR"); onOpen(); ws.send(JSON.stringify(["REQ", "seti-ephem", { kinds: c.kinds, limit: 35 }])); };
        ws.onmessage = (ev) => {
          try {
            const msg = JSON.parse(String(ev.data));
            if (msg[0] === "EVENT" && msg[2]) { const e = msg[2]; const pk = String(e.pubkey || ""); const b8 = core.fnv1a32(pk.slice(0, 6)) & 0xff; const b16 = ((b8 << 8) | (core.fnv1a32(pk.slice(0, 16)) & 0xff)) >>> 0; onHit(mapSignalToOffsets(pk + ":" + e.kind, e.content || ""), "nostr:k" + e.kind + ":" + pk.slice(0, 10), 1, 0, b8, undefined, 0, b16); }
          } catch (_) {}
        };
      } else if (sBand === "RIPE_BGP") {
        const c = oCfg.viewingPorts.RIPE_BGP;
        onStatus("DIALING RIPE_BGP");
        ws = new WS(c.url);
        ws.onopen = () => { onStatus("LIVE // RIPE_BGP"); onOpen(); ws.send(JSON.stringify({ type: "ris_subscribe", data: { host: c.host, type: c.type } })); };
        ws.onmessage = (ev) => {
          try {
            const msg = JSON.parse(String(ev.data));
            if (msg.type === "ris_message" && msg.data) {
              const d = msg.data;
              const pfx = (d.announcements && d.announcements[0] && d.announcements[0].prefixes && d.announcements[0].prefixes[0]) || d.peer || "bgp";
              const octs = String(pfx).split("."); const firstOct = parseInt(octs[0], 10); const secOct = parseInt((octs[1] || "0").split("/")[0], 10); const b8 = Number.isFinite(firstOct) ? (firstOct & 0xff) : (core.fnv1a32(String(d.peer)) & 0xff); const bSub = Number.isFinite(secOct) ? (secOct & 0xff) : (core.fnv1a32(String(pfx)) & 0xff); const b16 = ((b8 << 8) | bSub) >>> 0;
              onHit(mapSignalToOffsets(String(pfx), JSON.stringify(d.path || [])), "bgp:" + String(pfx).slice(0, 28), 1, 0, b8, undefined, 0, b16);
            }
          } catch (_) {}
        };
            }
      if (ws) {
        ws.onerror = () => { if (!closed) onStatus("WAIT/OFFLINE // " + sBand); };
        ws.onclose = () => { if (!closed) onStatus("CLOSED // " + sBand); };
      }
    } catch (err) { onStatus("ERR: " + err.message); }
    return {
      send(obj) { if (!closed && ws && ws.readyState === 1) { try { ws.send(JSON.stringify(obj)); } catch (_) {} } },
      close() { closed = true; if (pingTimer) clearInterval(pingTimer); if (ws) { try { ws.close(); } catch (_) {} } }
    };
  }
  return { buildMqttConnect, buildMqttSub, parseMqttFrames, mapSignalToOffsets, openViewingPort };
});
