// ============================================================================
// oMMCC Upgrade Module: 3D Moon Toggle, 2-Tap IG Modal, OPSEC RAM Scrubber & Sight-Lines
// ============================================================================
(function() {
  if (!window.oMMCC) return;
  oMMCC.oConfig.oCatColors.LUNAR = '#38bdf8'; oMMCC.oConfig.oCatColors.MARS = '#f97316'; oMMCC.oConfig.oCatColors.SOLAR = '#fbbf24';
  oMMCC.oState.sActiveBody = 'EARTH';
  oMMCC.oState.sPickedDist = '';
  oMMCC.oState.sPickedDir = '';
  oMMCC.oState.nPickedDirDeg = null;
  oMMCC.oState.aScrubbedFiles = null;

  // --- 1. Real NASA LROC 2K Color Mosaic + LOLA Laser Altimeter Elevation Relief ---
  oMMCC.oMoon = {
    sMoonTexUrl: './vendor/moon-lroc.jpg?v=lroc2k',
    sMoonBumpUrl: './vendor/moon-bump.jpg?v=lroc2k',
    sMarsTexUrl: './vendor/mars-2k.jpg?v=mars2k',
    sMarsBumpUrl: './vendor/mars-bump.jpg?v=mars2k',
    sSunTexUrl: './vendor/sun-2k.jpg?v=sun2k',
    sSunBumpUrl: './vendor/sun-bump.jpg?v=sun2k',
    fGetTextureUrl: function(sBody) { return sBody === 'SUN' ? oMMCC.oMoon.sSunTexUrl : (sBody === 'MARS' ? oMMCC.oMoon.sMarsTexUrl : oMMCC.oMoon.sMoonTexUrl); },
    fGetBumpUrl: function(sBody) { return sBody === 'SUN' ? oMMCC.oMoon.sSunBumpUrl : (sBody === 'MARS' ? oMMCC.oMoon.sMarsBumpUrl : oMMCC.oMoon.sMoonBumpUrl); },
    fTuneMaterial: function(oW, sMode, nTry) {
      try {
        if (!oW || typeof oW.globeMaterial !== "function") return;
        const mat = oW.globeMaterial();
        if (!mat) return;
        const bSun = (sMode === 'SUN');
        const bMars = (sMode === 'MARS');
        const bMoon = (sMode === true || sMode === 'MOON');
        if (mat.bumpScale !== undefined) mat.bumpScale = bSun ? 1.8 : (bMars ? 6.0 : (bMoon ? 5.5 : 3.0));
        if (mat.shininess !== undefined) mat.shininess = bSun ? 18 : (bMars ? 4 : (bMoon ? 2 : 12));
        if (mat.emissive && typeof mat.emissive.setHex === "function") {
          if (bSun) {
            const sMapSrc = (mat.map && mat.map.image && (mat.map.image.currentSrc || mat.map.image.src)) ? String(mat.map.image.currentSrc || mat.map.image.src) : "";
            if (sMapSrc.indexOf("sun-2k") !== -1) { mat.emissiveMap = mat.map; mat.emissive.setHex(0xffffff); if (mat.emissiveIntensity !== undefined) mat.emissiveIntensity = 0.84; }
            else { mat.emissiveMap = null; mat.emissive.setHex(0xd97706); if (mat.emissiveIntensity !== undefined) mat.emissiveIntensity = 0.42; const k = (nTry || 0) + 1; if (k <= 16) setTimeout(function() { if (oMMCC.oState.sActiveBody === "SUN") oMMCC.oMoon.fTuneMaterial(oW, "SUN", k); }, 350); }
          } else { mat.emissiveMap = null; mat.emissive.setHex(0x000000); if (mat.emissiveIntensity !== undefined) mat.emissiveIntensity = 0; }
        }
        mat.needsUpdate = true;
      } catch (e) {}
    }
  };

  // --- 2. OPSEC Client-Side GPS Extractor + ~10km Ring Fuzzer + Binary Metadata Scrubber ---
  oMMCC.oOpsec = {
    fFuzz10Km: function(nLat, nLng) {
      const nJitLat = (Math.random() - 0.5) * 0.08;
      const nJitLng = (Math.random() - 0.5) * 0.08;
      return {
        lat: Number((Math.round(nLat * 10) / 10 + nJitLat).toFixed(3)),
        lng: Number((Math.round(nLng * 10) / 10 + nJitLng).toFixed(3))
      };
    },
    fReadJpegAndScrub: function(u8) {
      if (u8.length < 16 || u8[0] !== 0xFF || u8[1] !== 0xD8) return { gps: null, bytes: u8, scrubbed: false };
      const out = new Uint8Array(u8);
      let pos = 2, foundGps = null, scrubbed = false;
      const dv = new DataView(out.buffer, out.byteOffset, out.byteLength);
      while (pos + 4 < out.length) {
        if (out[pos] !== 0xFF) break;
        const marker = out[pos + 1];
        if (marker === 0xDA || marker === 0xD9) break;
        const segLen = dv.getUint16(pos + 2, false);
        if (segLen < 2 || pos + 2 + segLen > out.length) break;
        if (marker === 0xE1 && segLen > 14 && out[pos+4]===0x45 && out[pos+5]===0x78 && out[pos+6]===0x69 && out[pos+7]===0x66) {
          const tiff = pos + 10;
          const le = (out[tiff] === 0x49 && out[tiff+1] === 0x49);
          const u16 = function(o) { return dv.getUint16(tiff + o, le); };
          const u32 = function(o) { return dv.getUint32(tiff + o, le); };
          if (tiff + 8 <= out.length) {
            const ifd0 = u32(4);
            if (tiff + ifd0 + 2 <= out.length) {
              const cnt0 = u16(ifd0);
              for (let i = 0; i < cnt0; i++) {
                const ent = ifd0 + 2 + i * 12;
                if (tiff + ent + 12 > out.length) break;
                if (u16(ent) === 0x8825) {
                  const gpsIfd = u32(ent + 8);
                  if (gpsIfd && tiff + gpsIfd + 2 <= out.length) {
                    const gCnt = u16(gpsIfd);
                    let latRef = 'N', lngRef = 'E', latOff = 0, lngOff = 0;
                    for (let j = 0; j < gCnt; j++) {
                      const gEnt = gpsIfd + 2 + j * 12;
                      if (tiff + gEnt + 12 > out.length) break;
                      const gTag = u16(gEnt);
                      if (gTag === 1) latRef = String.fromCharCode(out[tiff + gEnt + 8]);
                      if (gTag === 2) latOff = u32(gEnt + 8);
                      if (gTag === 3) lngRef = String.fromCharCode(out[tiff + gEnt + 8]);
                      if (gTag === 4) lngOff = u32(gEnt + 8);
                    }
                    const fDms = function(o) {
                      return (u32(o)/(u32(o+4)||1)) + (u32(o+8)/(u32(o+12)||1))/60 + (u32(o+16)/(u32(o+20)||1))/3600;
                    };
                    if (latOff && lngOff && tiff + latOff + 24 <= out.length && tiff + lngOff + 24 <= out.length) {
                      let lat = fDms(latOff), lng = fDms(lngOff);
                      if (latRef === 'S') lat = -lat;
                      if (lngRef === 'W') lng = -lng;
                      if (Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0)) foundGps = { lat, lng };
                      out.fill(0, tiff + latOff, tiff + latOff + 24);
                      out.fill(0, tiff + lngOff, tiff + lngOff + 24);
                    }
                    out.fill(0, tiff + gpsIfd + 2, Math.min(out.length, tiff + gpsIfd + 2 + gCnt * 12));
                  }
                  // Neutralize GPS IFD pointer tag in-place without changing JPEG DCT bytes (preserves ELA!)
                  dv.setUint16(tiff + ent, 0x0000, le);
                  dv.setUint32(tiff + ent + 8, 0, le);
                  scrubbed = true;
                }
              }
            }
          }
        }
        pos += 2 + segLen;
      }
      return { gps: foundGps, bytes: out, scrubbed };
    },
    fReadMp4AndScrub: function(u8) {
      const out = new Uint8Array(u8);
      let foundGps = null, scrubbed = false;
      const scanRegions = u8.length <= 1048576 ? [[0, u8.length]] : [[0, 524288], [u8.length - 524288, u8.length]];
      const rx = /([+-]d{2}.d{3,8})([+-]d{3}.d{3,8})(?:[+-]d+(?:.d+)?)?//g;
      for (const [start, end] of scanRegions) {
        let s = '';
        for (let i = start; i < end; i++) s += String.fromCharCode(out[i]);
        let m;
        while ((m = rx.exec(s)) !== null) {
          const lat = parseFloat(m[1]), lng = parseFloat(m[2]);
          if (!foundGps && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
            foundGps = { lat, lng };
          }
          // Overwrite exact ISO-6709 string in-place with '+00.0000+000.0000/' of identical byte length
          const absIdx = start + m.index;
          const len = m[0].length;
          const mask = ('+00.0000+000.0000/').padEnd(len, ' ').slice(0, len);
          for (let k = 0; k < len; k++) out[absIdx + k] = mask.charCodeAt(k);
          scrubbed = true;
        }
      }
      return { gps: foundGps, bytes: out, scrubbed };
    },
    faProcessFiles: async function(fileList) {
      const cleaned = [];
      let firstGps = null;
      let anyScrubbed = false;
      for (const f of Array.from(fileList || [])) {
        const ext = (f.name.match(/.[^.]+$/) || [''])[0].toLowerCase();
        if (['.jpg', '.jpeg', '.mp4', '.mov', '.m4v', '.3gp'].includes(ext) && f.size <= 250 * 1024 * 1024) {
          const buf = await f.arrayBuffer();
          const u8 = new Uint8Array(buf);
          const res = (ext === '.jpg' || ext === '.jpeg') ? oMMCC.oOpsec.fReadJpegAndScrub(u8) : oMMCC.oOpsec.fReadMp4AndScrub(u8);
          if (res.gps && !firstGps) firstGps = res.gps;
          if (res.scrubbed) anyScrubbed = true;
          cleaned.push(new File([res.bytes], f.name, { type: f.type || 'application/octet-stream', lastModified: Date.now() }));
        } else {
          cleaned.push(f);
        }
      }
      return { files: cleaned, gps: firstGps, anyScrubbed };
    }
  };
})();

(function() {
  if (!window.oMMCC) return;
  oMMCC.oGitHub = {
    fLoadCfg: function() { try { return JSON.parse(localStorage.getItem("mmcc_gh_crew") || "null"); } catch (e) { return null; } },
    fSaveCfg: function(oCfg) { if (!oCfg || !oCfg.token || !oCfg.repo) localStorage.removeItem("mmcc_gh_crew"); else localStorage.setItem("mmcc_gh_crew", JSON.stringify(oCfg)); oMMCC.oGitHub.fSyncBtnLabel(); },
    fSyncBtnLabel: function() { const elBtn = document.getElementById("btnCrewSync"); if (!elBtn) return; const cfg = oMMCC.oGitHub.fLoadCfg(); elBtn.textContent = (cfg && cfg.token && cfg.repo) ? "🔑 GitHub: ARMED" : "🔑 GitHub Key"; elBtn.className = (cfg && cfg.token && cfg.repo) ? "btn-cyan" : ""; },
    fToBase64: function(u8) { let bin = ""; const chunk = 32768; for (let i = 0; i < u8.length; i += chunk) bin += String.fromCharCode.apply(null, u8.subarray(i, Math.min(u8.length, i + chunk))); return btoa(bin); },
    faPutFile: async function(cfg, relPath, u8Bytes, msg) {
      let cleanRepo = String(cfg.repo || "").trim(); while (cleanRepo.startsWith("/")) cleanRepo = cleanRepo.slice(1); while (cleanRepo.endsWith("/")) cleanRepo = cleanRepo.slice(0, -1);
      const branch = String(cfg.branch || "main").trim() || "main";
      const apiUrl = "https://api.github.com/repos/" + cleanRepo + "/contents/" + relPath.split("/").map(encodeURIComponent).join("/");
      const hdrs = { "Authorization": "Bearer " + cfg.token.trim(), "Accept": "application/vnd.github+json", "Content-Type": "application/json" };
      let sha = undefined;
      try { const rGet = await fetch(apiUrl + "?ref=" + encodeURIComponent(branch), { headers: hdrs }); if (rGet.ok) { const j = await rGet.json(); if (j && j.sha) sha = j.sha; } } catch (e) {}
      const body = { message: msg, content: oMMCC.oGitHub.fToBase64(u8Bytes), branch: branch }; if (sha) body.sha = sha;
      const rPut = await fetch(apiUrl, { method: "PUT", headers: hdrs, body: JSON.stringify(body) }); return rPut.ok;
    },
    faSyncSighting: async function(folderName, oMetaObj, aFiles) {
      const cfg = oMMCC.oGitHub.fLoadCfg(); if (!cfg || !cfg.token || !cfg.repo) return false;
      const enc = new TextEncoder();
      await oMMCC.oGitHub.faPutFile(cfg, "sightings/" + folderName + "/sightinglocation.json", enc.encode(JSON.stringify(oMetaObj, null, 2) + "\n"), "MNX Sighting: " + folderName);
      for (const f of Array.from(aFiles || [])) { if (f.size > 65 * 1024 * 1024) continue; const u8 = new Uint8Array(await f.arrayBuffer()); await oMMCC.oGitHub.faPutFile(cfg, "sightings/" + folderName + "/" + f.name, u8, "MNX Evidence: " + f.name); }
      return true;
    }
  };
  const fProjectPoint = function(lat, lng, brgDeg, distKm, sBodyMode) {
    const R = (sBodyMode === "SUN") ? 696340.0 : ((sBodyMode === "MARS") ? 3389.5 : ((sBodyMode === true || sBodyMode === "MOON") ? 1737.4 : 6371.0)); const dR = ((sBodyMode === "SUN") ? (distKm * 120.0) : distKm) / R; const brng = (brgDeg * Math.PI) / 180; const lat1 = (lat * Math.PI) / 180; const lon1 = (lng * Math.PI) / 180;
    const lat2 = Math.asin(Math.sin(lat1) * Math.cos(dR) + Math.cos(lat1) * Math.sin(dR) * Math.cos(brng));
    const lon2 = lon1 + Math.atan2(Math.sin(brng) * Math.sin(dR) * Math.cos(lat1), Math.cos(dR) - Math.sin(lat1) * Math.sin(lat2));
    return { lat: (lat2 * 180) / Math.PI, lng: ((((lon2 * 180) / Math.PI) + 540) % 360) - 180 };
  };
  const fOrigGetFiltered = oMMCC.oSightings.fGetFiltered;
  const fResolveItemBody = function(oItem) { if (oItem && oItem.body) { const sB = String(oItem.body).toUpperCase(); if (sB === "SUN" || sB === "MARS" || sB === "MOON" || sB === "EARTH") return sB; } const sC = String((oItem && oItem.category) || "").toUpperCase(); if (sC === "LUNAR") return "MOON"; if (sC === "MARS") return "MARS"; if (sC === "SOLAR" && oItem && oItem.isFolder) return "SUN"; return "EARTH"; }; oMMCC.oSightings.fGetFiltered = function() { const aBase = fOrigGetFiltered.call(oMMCC.oSightings); const sTargetBody = oMMCC.oState.sActiveBody || "EARTH"; return aBase.filter(function(oItem) { return fResolveItemBody(oItem) === sTargetBody; }); };
  let aCachedEarthPolys = null;
  const fOrigUpdateLayers = oMMCC.oGlobe.fUpdateLayers;
  oMMCC.oGlobe.fUpdateLayers = function(aPlotted) {
    const oW = oMMCC.oGlobe.oWorld; if (!oW) return; fOrigUpdateLayers.call(oMMCC.oGlobe, aPlotted);
    oW.ringsData(aPlotted.slice(0, 60)).ringMaxRadius(function(oD) { return oD.opsecScrubbed ? 1.85 : 2.35; }).ringPropagationSpeed(1.35).ringRepeatPeriod(1050);
    const aWaveArcs = (location.search.indexOf("waves=1") !== -1) ? oMMCC.oWaves.fBuildCorridorArcs(aPlotted) : []; const bMoon = (oMMCC.oState.sActiveBody || "EARTH");
    for (const oS of aPlotted) {
      if (oS.bearingDeg !== null && oS.bearingDeg !== undefined && Number.isFinite(Number(oS.bearingDeg))) {
        const nKm = oS.distanceEst === "Under 500m" ? 45 : (oS.distanceEst === "1-5 miles" ? 110 : 260);
        const oEnd = fProjectPoint(oS.lat, oS.lng, Number(oS.bearingDeg), nKm, bMoon);
        aWaveArcs.push({ waveId: "SIGHTLINE", waveName: "WITNESS SIGHT-LINE (" + (oS.bearing || Math.round(oS.bearingDeg) + " deg") + (oS.distanceEst ? " • " + oS.distanceEst : "") + ")", fromId: oS.id, toId: oS.id, fromTitle: oS.title, toTitle: "Projected Sight-Line", startLat: oS.lat, startLng: oS.lng, endLat: oEnd.lat, endLng: oEnd.lng, distKm: nKm, bearingDeg: Number(oS.bearingDeg), cardinal: oS.bearing || oMMCC.oWaves.fCardinal(Number(oS.bearingDeg)), deltaHours: 0, speedKmh: 0, mach: 0, color: "#22d3ee" });
      }
    }
    oW.arcsData(aWaveArcs);
  };
  const fSyncPlanetBtns = function(sActive) {
    document.querySelectorAll(".planet-btn").forEach(function(btn) {
      btn.classList.toggle("btn-primary", String(btn.dataset.body || "").toUpperCase() === sActive);
    });
  };
  const fApplyNonEarthSurface = function(oW, sBody) {
    if (!oW) return;
    if (!aCachedEarthPolys && typeof oW.polygonsData === "function") {
      const curP = oW.polygonsData();
      if (Array.isArray(curP) && curP.length > 0) aCachedEarthPolys = curP;
    }
    oW.polygonsData([]);
    if (sBody === "SUN") {
      oW.globeImageUrl(oMMCC.oMoon.fGetTextureUrl("SUN")).bumpImageUrl(oMMCC.oMoon.fGetBumpUrl("SUN")).atmosphereColor("#fbbf24").atmosphereAltitude(0.26);
      oMMCC.oMoon.fTuneMaterial(oW, "SUN");
      [350, 900, 1750].forEach(function(ms) { setTimeout(function() { if (oMMCC.oState.sActiveBody === "SUN") oMMCC.oMoon.fTuneMaterial(oW, "SUN"); }, ms); });
    } else if (sBody === "MARS") {
      oW.globeImageUrl(oMMCC.oMoon.fGetTextureUrl("MARS")).bumpImageUrl(oMMCC.oMoon.fGetBumpUrl("MARS")).atmosphereColor("#ea580c").atmosphereAltitude(0.085);
      oMMCC.oMoon.fTuneMaterial(oW, "MARS");
      setTimeout(function() { if (oMMCC.oState.sActiveBody === "MARS") oMMCC.oMoon.fTuneMaterial(oW, "MARS"); }, 350);
    } else {
      oW.globeImageUrl(oMMCC.oMoon.fGetTextureUrl("MOON")).bumpImageUrl(oMMCC.oMoon.fGetBumpUrl("MOON")).atmosphereColor("#94a3b8").atmosphereAltitude(0.045);
      oMMCC.oMoon.fTuneMaterial(oW, "MOON");
      setTimeout(function() { oMMCC.oMoon.fTuneMaterial(oW, "MOON"); }, 350);
    }
  };
  const fOrigApplySkin = oMMCC.oGlobe.faApplySkin;
  oMMCC.oGlobe.faApplySkin = async function(sSkinMode) {
    await fOrigApplySkin.call(oMMCC.oGlobe, sSkinMode);
    if ((oMMCC.oState.sActiveBody === "MOON" || oMMCC.oState.sActiveBody === "MARS" || oMMCC.oState.sActiveBody === "SUN") && oMMCC.oGlobe.oWorld) {
      fApplyNonEarthSurface(oMMCC.oGlobe.oWorld, oMMCC.oState.sActiveBody);
    }
  };
  oMMCC.oGlobe.fToggleBody = async function(sForceBody) {
    const oW = oMMCC.oGlobe.oWorld;
    const aCycle = ["EARTH", "MOON", "MARS", "SUN"];
    const sCur = String(oMMCC.oState.sActiveBody || "EARTH").toUpperCase();
    const sNext = sForceBody ? String(sForceBody).toUpperCase() : aCycle[(aCycle.indexOf(sCur) + 1) % aCycle.length];
    oMMCC.oState.sActiveBody = sNext;
    /*MOON_RESET_ALL_PILL*/
    if (sNext !== "EARTH" && oMMCC.oState.sActiveCategory !== "ALL") {
      oMMCC.oState.sActiveCategory = "ALL";
      document.querySelectorAll(".pill").forEach(function(elP) { elP.classList.toggle("active", elP.dataset.cat === "ALL"); });
    }
    fSyncPlanetBtns(sNext);
    if (oW) {
      if (sNext === "MOON") {
        fApplyNonEarthSurface(oW, "MOON");
        oW.pointOfView({ lat: 18.0, lng: -25.0, altitude: 2.0 }, 900);
      } else if (sNext === "MARS") {
        fApplyNonEarthSurface(oW, "MARS");
        oW.pointOfView({ lat: 14.0, lng: -35.0, altitude: 2.05 }, 900);
      } else if (sNext === "SUN") {
        fApplyNonEarthSurface(oW, "SUN");
        oW.pointOfView({ lat: -14.0, lng: 25.0, altitude: 2.08 }, 900);
      } else {
        oW.bumpImageUrl("./vendor/earth-topology.png").atmosphereAltitude(0.18);
        oMMCC.oMoon.fTuneMaterial(oW, "EARTH");
        if (aCachedEarthPolys) oW.polygonsData(aCachedEarthPolys);
        await oMMCC.oGlobe.faApplySkin(oMMCC.oState.sSkin || "night", true);
        oW.pointOfView({ lat: 39.5, lng: -88.0, altitude: 2.05 }, 900);
      }
    }
    oMMCC.oUI.fRenderAll();
    oMMCC.oGlobe.fSyncViewOffset();
    if (!sForceBody && oMMCC.oDom.elDrawer && !oMMCC.oDom.elDrawer.classList.contains("hidden")) {
      const aCur = oMMCC.oSightings.fGetFiltered();
      if (aCur.length) oMMCC.oSightings.fSelect(aCur[0], true);
      else { oMMCC.oSightings.oSelected = null; oMMCC.oDom.elDrawer.classList.add("hidden"); document.body.classList.remove("drawer-open"); oMMCC.oGlobe.fSyncViewOffset(); }
    }
  };
  const fOrigSelect = oMMCC.oSightings.fSelect;
  oMMCC.oSightings.fSelect = function(oItem, bFlyTo) {
    const sNeedBody = fResolveItemBody(oItem); if (sNeedBody !== oMMCC.oState.sActiveBody) oMMCC.oGlobe.fToggleBody(sNeedBody);
    fOrigSelect.call(oMMCC.oSightings, oItem, bFlyTo);
    const aExtra = []; if (oItem.opsecScrubbed) aExtra.push("🛡️ ~" + (oItem.radiusKm || 10) + "KM OPSEC RING"); if (oItem.distanceEst) aExtra.push("DIST: " + oItem.distanceEst); if (oItem.bearing) aExtra.push("LOOKING: " + oItem.bearing);
    if (aExtra.length && oMMCC.oDom.elCoords && oItem.hasCoords !== false) oMMCC.oDom.elCoords.textContent = "SECTOR " + Number(oItem.lat).toFixed(2) + ", " + Number(oItem.lng).toFixed(2) + " • " + aExtra.join(" • ");
  };
  const fWireUpgrades = function() {
    const d = oMMCC.oDom; if (location.search.indexOf("waves=1") !== -1 && d.elWaveSelect) { d.elWaveSelect.hidden = false; d.elWaveSelect.style.display = ""; } const aPlanetBtns = document.querySelectorAll(".planet-btn"); if (aPlanetBtns.length) { aPlanetBtns.forEach(function(btn) { btn.onclick = function() { const sTarget = String(btn.dataset.body || "EARTH").toUpperCase(); if (oMMCC.oState.sActiveBody !== sTarget) oMMCC.oGlobe.fToggleBody(sTarget); }; }); } else { const elBtnBody = document.getElementById("btnBody"); if (elBtnBody) elBtnBody.onclick = function() { oMMCC.oGlobe.fToggleBody(); }; }
    const fBindPillGroup = function(sId, fnSet) { const elWrap = document.getElementById(sId); if (!elWrap) return; elWrap.querySelectorAll(".tpill").forEach(function(btn) { btn.onclick = function() { const bWas = btn.classList.contains("active"); elWrap.querySelectorAll(".tpill").forEach(function(x) { x.classList.remove("active"); }); if (!bWas) { btn.classList.add("active"); fnSet(btn.dataset.val || "", btn.dataset.deg); } else fnSet("", null); }; }); };
    fBindPillGroup("distPills", function(val) { oMMCC.oState.sPickedDist = val; });
    fBindPillGroup("dirPills", function(val, deg) { oMMCC.oState.sPickedDir = val; oMMCC.oState.nPickedDirDeg = (deg !== null && deg !== undefined && deg !== "") ? Number(deg) : null; });
    const elDropMain = document.getElementById("igDropMain"); const elDropSub = document.getElementById("igDropSub"); const elBodySel = document.getElementById("mBody");
    const fReset2TapState = function(nLat, nLng) { oMMCC.oState.sPickedDist = ""; oMMCC.oState.sPickedDir = ""; oMMCC.oState.nPickedDirDeg = null; oMMCC.oState.aScrubbedFiles = null; document.querySelectorAll(".tpill.active").forEach(function(b) { b.classList.remove("active"); }); if (d.elModalFilesWrap) d.elModalFilesWrap.classList.remove("has-files"); if (elDropMain) elDropMain.textContent = "Tap to Add Video or Photo"; if (elDropSub) elDropSub.textContent = "Auto-pins ~10km sector & scrubs exact home GPS in browser RAM"; if (elBodySel) elBodySel.value = oMMCC.oState.sActiveBody || "EARTH"; if (d.elModalCat) d.elModalCat.value = (oMMCC.oState.sActiveBody === "MOON") ? "LUNAR" : ((oMMCC.oState.sActiveBody === "SUN") ? "SOLAR" : "UAP"); if (typeof nLat === "number" && typeof nLng === "number") { const oFuzz = oMMCC.oOpsec.fFuzz10Km(nLat, nLng); d.elModalLat.value = oFuzz.lat; d.elModalLng.value = oFuzz.lng; } };
    const bShowLegacyForm = (location.search.indexOf("workbench=1") !== -1); const elLegSec = document.getElementById("legacyLocalPostSection"); if (elLegSec && bShowLegacyForm) { elLegSec.removeAttribute("hidden"); elLegSec.style.cssText = "display:flex;flex-direction:column;gap:10px;"; }
    const elPinBd = document.getElementById("pinModal"); if (elPinBd && !elPinBd._bdWired) { elPinBd._bdWired = true; elPinBd.addEventListener("click", function(ev) { if (ev.target === elPinBd) elPinBd.classList.add("hidden"); }); }
    const fOrigOpenCreate = oMMCC.oUI.fOpenCreateModal; oMMCC.oUI.fOpenCreateModal = function(nLat, nLng) { fOrigOpenCreate.call(oMMCC.oUI, nLat, nLng); d.elModalHeading.textContent = "＋ Post Sighting"; d.elBtnSavePin.textContent = "🚀 Post Sighting"; fReset2TapState(nLat, nLng); };
    const fOrigGeo = oMMCC.oUI.faRunGeoLookup; oMMCC.oUI.faRunGeoLookup = async function() { await fOrigGeo.call(oMMCC.oUI); const nLat = parseFloat(d.elModalLat.value), nLng = parseFloat(d.elModalLng.value); if (Number.isFinite(nLat) && Number.isFinite(nLng)) { const oFuzz = oMMCC.oOpsec.fFuzz10Km(nLat, nLng); d.elModalLat.value = oFuzz.lat; d.elModalLng.value = oFuzz.lng; if (d.elModalRegion.value && !d.elModalRegion.value.includes("Ring")) d.elModalRegion.value = "Near " + d.elModalRegion.value + " (~10km Ring)"; } };
    if (d.elModalFiles) {
      d.elModalFiles.addEventListener("change", async function() {
        const files = d.elModalFiles.files; if (!files || !files.length) return; if (d.elModalFilesWrap) d.elModalFilesWrap.classList.add("has-files");
        if (elDropMain) elDropMain.textContent = "Scrubbing Metadata (" + files.length + " file(s))...";
        const oRes = await oMMCC.oOpsec.faProcessFiles(files); oMMCC.oState.aScrubbedFiles = oRes.files;
        if (elDropMain) elDropMain.textContent = "✅ " + oRes.files.map(function(f) { return f.name; }).join(", ");
        if (oRes.gps) { const oFuzz = oMMCC.oOpsec.fFuzz10Km(oRes.gps.lat, oRes.gps.lng); d.elModalLat.value = oFuzz.lat; d.elModalLng.value = oFuzz.lng; if (elDropSub) elDropSub.textContent = "🛡️ Exact GPS wiped in RAM -> Snapped to ~10km sector (" + oFuzz.lat + ", " + oFuzz.lng + ")"; try { const r = await fetch("/api/reverse-fuzzy?lat=" + oFuzz.lat + "&lng=" + oFuzz.lng); const j = await r.json(); if (j && j.ok && j.region) { d.elModalRegion.value = j.region; d.elModalGeoQuery.value = j.region; } } catch (e) {} }
        else { if (elDropSub) elDropSub.textContent = oRes.anyScrubbed ? "🛡️ Metadata scrubbed clean" : "🛡️ No embedded home GPS detected"; }
      });
    }
    const fOrigUpload = oMMCC.oEvidence.faUploadFiles; oMMCC.oEvidence.faUploadFiles = async function(sFolderName, oFileList) { const aClean = (Array.isArray(oFileList) && oFileList._alreadyScrubbed) ? oFileList : (await oMMCC.oOpsec.faProcessFiles(oFileList)).files; return fOrigUpload.call(oMMCC.oEvidence, sFolderName, aClean); };
    d.elBtnSavePin.onclick = async function() {
      const st = oMMCC.oState; const sLatRaw = d.elModalLat.value.trim(); const sLngRaw = d.elModalLng.value.trim(); const sBodyVal = elBodySel ? elBodySel.value : (st.sActiveBody || "EARTH");
      if (st.sModalEditFolder) { await oMMCC.oSightings.faSaveLocation({ folderName: st.sModalEditFolder, body: sBodyVal, category: d.elModalCat.value, region: d.elModalRegion.value.trim(), lat: sLatRaw === "" ? "" : Number(sLatRaw), lng: sLngRaw === "" ? "" : Number(sLngRaw), distanceEst: st.sPickedDist || "", bearing: st.sPickedDir || "", bearingDeg: st.nPickedDirDeg, waveId: d.elModalWave.value.trim(), summary: d.elModalSummary.value.trim(), coordSource: "OPSEC ~10km Sector Editor" }); d.elPinModal.classList.add("hidden"); return; }
      const sOrigBtn = d.elBtnSavePin.textContent; d.elBtnSavePin.textContent = "Posting & Scrubbing...";
      const sAutoTitle = d.elModalTitle.value.trim() || ((sBodyVal === "SUN" ? "Solar Anomaly " : (sBodyVal === "MARS" ? "Martian Anomaly " : (sBodyVal === "MOON" ? "Lunar Anomaly " : (d.elModalCat.value + " Sighting ")))) + new Date().toISOString().replace("T", " ").slice(0, 16));
      const aNoteParts = []; if (st.sPickedDist) aNoteParts.push("Est. Distance: " + st.sPickedDist); if (st.sPickedDir) aNoteParts.push("Looking: " + st.sPickedDir + " (" + st.nPickedDirDeg + " deg)");
      const sFinalSummary = [aNoteParts.join(" • "), d.elModalSummary.value.trim()].filter(Boolean).join(" — ");
      const oBody = { title: sAutoTitle, body: sBodyVal, category: d.elModalCat.value, region: d.elModalRegion.value.trim() || d.elModalGeoQuery.value.trim() || (sLatRaw ? ("Near Sector " + Number(sLatRaw).toFixed(2) + ", " + Number(sLngRaw).toFixed(2) + " (~10km Ring)") : ""), lat: sLatRaw === "" ? "" : Number(sLatRaw), lng: sLngRaw === "" ? "" : Number(sLngRaw), radiusKm: 10, distanceEst: st.sPickedDist || "", bearing: st.sPickedDir || "", bearingDeg: st.nPickedDirDeg, opsecScrubbed: true, waveId: d.elModalWave.value.trim(), summary: sFinalSummary };
      const oRes = await fetch("/api/sightings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(oBody) }); const oJson = await oRes.json();
      let aUploadFiles = st.aScrubbedFiles; if (!aUploadFiles && d.elModalFiles.files && d.elModalFiles.files.length) aUploadFiles = (await oMMCC.oOpsec.faProcessFiles(d.elModalFiles.files)).files;
      if (oJson.ok && oJson.folderName && aUploadFiles && aUploadFiles.length) { aUploadFiles._alreadyScrubbed = true; await oMMCC.oEvidence.faUploadFiles(oJson.folderName, aUploadFiles); d.elModalFiles.value = ""; }
      if (oJson.ok && oJson.folderName && oMMCC.oGitHub.fLoadCfg()) { d.elBtnSavePin.textContent = "Syncing to GitHub..."; try { await oMMCC.oGitHub.faSyncSighting(oJson.folderName, oBody, aUploadFiles || []); } catch (e) {} }
      d.elBtnSavePin.textContent = sOrigBtn; d.elPinModal.classList.add("hidden"); await oMMCC.oSightings.faRefresh(false);
      const oTarget = (oJson.folderName && oMMCC.oSightings.aAll.find(function(oS) { return oS.folderName === oJson.folderName; })) || oJson.entry; if (oTarget) oMMCC.oSightings.fSelect(oTarget, true);
    };
    const elBtnCrew = document.getElementById("btnCrewSync"); const elGhModal = document.getElementById("ghKeyModal");
    if (elBtnCrew && elGhModal) {
      oMMCC.oGitHub.fSyncBtnLabel();
      elBtnCrew.onclick = function() { const cfg = oMMCC.oGitHub.fLoadCfg() || {}; document.getElementById("ghRepo").value = cfg.repo || ""; document.getElementById("ghBranch").value = cfg.branch || "main"; document.getElementById("ghToken").value = cfg.token || ""; elGhModal.classList.remove("hidden"); };
      (document.getElementById("btnCloseGhKey") || {}).onclick = function() { elGhModal.classList.add("hidden"); };
      (document.getElementById("btnClearGhKey") || {}).onclick = function() { oMMCC.oGitHub.fSaveCfg(null); elGhModal.classList.add("hidden"); };
      if (document.getElementById("btnSaveGhKey")) (document.getElementById("btnSaveGhKey") || {}).onclick = function() { oMMCC.oGitHub.fSaveCfg({ repo: document.getElementById("ghRepo").value.trim(), branch: document.getElementById("ghBranch").value.trim() || "main", token: document.getElementById("ghToken").value.trim() }); elGhModal.classList.add("hidden"); };
    }
  };
  if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", fWireUpgrades); else setTimeout(fWireUpgrades, 0);
})();

(function() {
  if (!window.oMMCC) return;
  oMMCC.oConfig.oCatColors.LEGEND = "#facc15";
  /* Orbiting 3D companion moon removed */
})();

(function() {
  if (!window.oMMCC) return;
  const DEFAULT_DISCORD_URL = "https://discord.com/channels/965771016947253248/1578955655547453593";
  // Static GitHub Pages fallback when /api/state is unavailable
  const bIsLocal = (location.hostname === "127.0.0.1" || location.hostname === "localhost" || location.hostname.startsWith("192.168.") || location.hostname.startsWith("100."));
  const fNativeFetch = window.fetch.bind(window);
  window.fetch = async function(input, init) {
    const sUrl = typeof input === "string" ? input : (input && input.url ? input.url : "");
    try {
      const r = await fNativeFetch(input, init);
      if (r.ok || bIsLocal) return r;
      if (sUrl.includes("/api/state")) return fNativeFetch("./data/static_state.json");
      return r;
    } catch (e) {
      if (sUrl.includes("/api/state")) return fNativeFetch("./data/static_state.json");
      throw e;
    }
  };
  oMMCC.oDiscordUI = {
    sTargetUrl: DEFAULT_DISCORD_URL,
    faBoot: async function() {
      const elCrewBtn = document.getElementById("btnCrewSync");
      if (!bIsLocal && elCrewBtn) elCrewBtn.style.display = "none";
      if (bIsLocal) try {
        const r = await fetch("/api/discord-config");
        if (r.ok) {
          const j = await r.json();
          if (j && j.config) {
            oMMCC.oDiscordUI.sTargetUrl = j.config.inviteUrl || j.config.channelUrl || DEFAULT_DISCORD_URL;
            const elJump = document.getElementById("btnJumpDiscordSighting");
            if (elJump) elJump.href = oMMCC.oDiscordUI.sTargetUrl;
            if (elCrewBtn) elCrewBtn.textContent = j.config.hasBotToken ? "⚙️ Discord: ARMED" : "⚙️ Discord + GitHub";
          }
        }
      } catch (e) {}
      // On public web / GitHub Pages, clicking + Post Sighting opens Discord #ufo-sighting directly or streamlined CTA!
      if (!bIsLocal && oMMCC.oDom.elBtnNewPin) { oMMCC.oDom.elBtnNewPin.onclick = function() { oMMCC.oUI.fOpenCreateModal(); }; }
      // Wire Sync Config Modal
      const elModal = document.getElementById("ghKeyModal");
      const elStatus = document.getElementById("discSyncStatus");
      if (elCrewBtn && elModal && bIsLocal) {
        elCrewBtn.onclick = async function() {
          elStatus.textContent = "Loading server sync config...";
          elModal.classList.remove("hidden");
          try {
            const r = await fetch("/api/discord-config"); const j = await r.json();
            if (j && j.config) {
              document.getElementById("discChannelUrl").value = j.config.channelUrl || DEFAULT_DISCORD_URL;
              document.getElementById("discInviteUrl").value = j.config.inviteUrl || "";
              document.getElementById("discBotToken").value = j.config.hasBotToken ? "__KEEP__" : "";
              document.getElementById("ghRepo").value = j.config.ghRepo || "";
              document.getElementById("ghBranch").value = j.config.ghBranch || "main";
              document.getElementById("ghToken").value = j.config.hasGhToken ? "__KEEP__" : "";
              elStatus.textContent = j.config.hasBotToken ? "✅ Discord Bot Token stored — polling #ufo-sighting every " + j.config.pollSeconds + "s" : "Paste Discord Bot Token to start auto-ingesting #ufo-sighting threads.";
            }
          } catch (e) { elStatus.textContent = "Could not reach local server."; }
        };
        const fSave = async function() {
          elStatus.textContent = "Saving...";
          const r = await fetch("/api/discord-config", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              inviteUrl: document.getElementById("discInviteUrl").value.trim(),
              botToken: document.getElementById("discBotToken").value.trim(),
              ghRepo: document.getElementById("ghRepo").value.trim(),
              ghBranch: document.getElementById("ghBranch").value.trim() || "main",
              ghToken: document.getElementById("ghToken").value.trim()
            })
          });
          const j = await r.json();
          if (j && j.ok) {
            oMMCC.oDiscordUI.sTargetUrl = j.config.inviteUrl || j.config.channelUrl || DEFAULT_DISCORD_URL;
            const elJump = document.getElementById("btnJumpDiscordSighting"); if (elJump) elJump.href = oMMCC.oDiscordUI.sTargetUrl;
            elCrewBtn.textContent = j.config.hasBotToken ? "⚙️ Discord: ARMED" : "⚙️ Discord + GitHub";
            elStatus.textContent = "✅ Saved! Click Sync Now to test #ufo-sighting.";
          }
        };
        (document.getElementById("btnSaveGhKey") || {}).onclick = fSave;
        if (document.getElementById("btnSyncDiscordNow")) (document.getElementById("btnSyncDiscordNow") || {}).onclick = async function() {
          await fSave();
          elStatus.textContent = "⚡ Scanning Discord #ufo-sighting (1578955655547453593)...";
          const r = await fetch("/api/discord-sync", { method: "POST" });
          const j = await r.json();
          elStatus.textContent = j.ok ? ("✅ #" + (j.channelName || "ufo-sighting") + ": " + j.threadsScanned + " thread(s) checked • +" + j.newFolders + " folder(s), +" + j.newFiles + " file(s)!") : ("⚠️ " + j.error);
          if (j.ok && (j.newFolders > 0 || j.newFiles > 0)) await oMMCC.oSightings.faRefresh(false);
        };
      }
      // Inject Discord Thread button into right-hand Forensic Drawer when a sighting came from #ufo-sighting
      const fPrevSel = oMMCC.oSightings.fSelect;
      oMMCC.oSightings.fSelect = function(oItem, bFlyTo) {
        fPrevSel.call(oMMCC.oSightings, oItem, bFlyTo);
        let elThBtn = document.getElementById("btnLegacyBottomDiscordThread");
        if (!elThBtn && oMMCC.oDom.elLocActions) {
          elThBtn = document.createElement("a");
          elThBtn.id = "btnLegacyBottomDiscordThread";
          elThBtn.target = "_blank"; elThBtn.rel = "noopener";
          elThBtn.className = "btn-mini";
          elThBtn.style.cssText = "background:#5865F2;border:1px solid #818cf8;color:#fff;text-decoration:none;font-weight:700;";
          elThBtn.textContent = "💬 Discord Thread";
          oMMCC.oDom.elLocActions.prepend(elThBtn);
        }
        if (elThBtn) {
          const sThUrl = oItem.discordThreadUrl || (String(oItem.source || "").startsWith("https://discord.com/channels/") ? oItem.source : "");
          elThBtn.style.display = sThUrl ? "inline-flex" : "none";
          if (sThUrl) elThBtn.href = sThUrl;
        }
      };
    }
  };
  setTimeout(function() { oMMCC.oDiscordUI.faBoot(); }, 250);
})();

// >>> TOP_DRAWER_DISCORD_BAR
(function() {
  if (!window.oMMCC || !oMMCC.oSightings) return;
  const FORUM_CHANNEL_URL = "https://discord.com/channels/965771016947253248/1578955655547453593";
  const GUILD_PREFIX = "https://discord.com/channels/965771016947253248/";
  const fFmtPostDate = function(sIso) {
    if (!sIso) return "";
    const d = new Date(sIso);
    if (isNaN(d.getTime())) return String(sIso).slice(0, 16);
    return d.toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
  };
  const fExtractThreadId = function(oItem) {
    if (!oItem) return "";
    if (oItem.discordThreadId) return String(oItem.discordThreadId);
    const sCand = String(oItem.discordThreadUrl || oItem.source || "");
    const iPos = sCand.indexOf(GUILD_PREFIX);
    if (iPos !== -1) {
      const sId = sCand.slice(iPos + GUILD_PREFIX.length).split("/")[0].split("?")[0].trim();
      if (sId && sId !== "1578955655547453593") return sId;
    }
    return "";
  };
  const fPaintDiscordCard = function(oItem, oLiveOverride) {
    const elBadge = document.getElementById("dlpBadge");
    const elAuthor = document.getElementById("dlpAuthor");
    const elMeta = document.getElementById("dlpMeta");
    const elBody = document.getElementById("dlpBody");
    const elThreadBtn = document.getElementById("btnOpenDiscordThread");
    const elChanBtn = document.getElementById("btnOpenDiscordChannel");
    const elRegion = document.getElementById("dRegion");
    if (!elThreadBtn) return;
    const sThreadId = fExtractThreadId(oItem);
    const sThreadUrl = sThreadId ? (GUILD_PREFIX + sThreadId) : "";
    if (sThreadId && oItem) {
      const src = Object.assign({}, oItem, oLiveOverride || {});
      const sTargetHref = src.latestPostUrl || sThreadUrl;
      const sWho = src.latestPostAuthor || src.discordAuthor || "witness";
      const sWhen = fFmtPostDate(src.latestPostTs || src.postedAt || src.ts || src.date);
      const nCnt = Number(src.discordReplyCount || 1);
      const sRawSnip = String(src.latestPostText || src.summary || oItem.title || "");
      const iWit = sRawSnip.indexOf("[Witness:");
      const sSnippet = (iWit !== -1 ? sRawSnip.slice(0, iWit) : sRawSnip).trim();
      if (elBadge) elBadge.textContent = "💬 LATEST POST";
      if (elAuthor) { elAuthor.textContent = "@" + sWho; elAuthor.style.display = "inline"; }
      if (elMeta) elMeta.textContent = (sWhen ? sWhen : "") + (nCnt > 0 ? (" • " + nCnt + (nCnt === 1 ? " post" : " posts")) : "");
      if (elBody) { elBody.textContent = "“" + sSnippet + "”"; elBody.style.display = "block"; }
      elThreadBtn.href = sTargetHref;
      elThreadBtn.textContent = "💬 Join the conversation ↗";
      elThreadBtn.style.background = "#5865F2";
      if (elChanBtn) { elChanBtn.href = FORUM_CHANNEL_URL; elChanBtn.style.display = "inline-flex"; }
      if (elRegion && elRegion.textContent && elRegion.textContent.indexOf("Discord") !== -1) {
        const sRegTxt = elRegion.textContent.split("#ufo-sightings").join("__UFOS__").split("#ufo-sighting").join("#ufo-sightings").split("__UFOS__").join("#ufo-sightings");
        elRegion.innerHTML = "";
        const elRegLink = document.createElement("a");
        elRegLink.href = sThreadUrl; elRegLink.target = "_blank"; elRegLink.rel = "noopener";
        elRegLink.style.cssText = "color:#38bdf8;text-decoration:underline;text-underline-offset:2px;font-weight:600;";
        elRegLink.textContent = sRegTxt;
        elRegion.appendChild(elRegLink);
      }
    } else {
      if (elBadge) elBadge.textContent = "📡 #UFO-SIGHTINGS FORUM";
      if (elAuthor) { elAuthor.textContent = ""; elAuthor.style.display = "none"; }
      if (elMeta) elMeta.textContent = "Community Evidence Channel";
      if (elBody) { elBody.textContent = ""; elBody.style.display = "none"; }
      elThreadBtn.href = FORUM_CHANNEL_URL;
      elThreadBtn.textContent = "💬 Join the conversation in #ufo-sightings ↗";
      elThreadBtn.style.background = "rgba(88,101,242,0.34)";
      if (elChanBtn) elChanBtn.style.display = "none";
    }
  };
  let sActiveFetchThread = "";
  const fHandleSelect = function(oItem) {
    fPaintDiscordCard(oItem, null);
    const sThreadId = fExtractThreadId(oItem);
    sActiveFetchThread = sThreadId;
    if (sThreadId && (location.hostname === "127.0.0.1" || location.hostname === "localhost")) {
      fetch("/api/discord-thread-latest?threadId=" + encodeURIComponent(sThreadId)).then(function(r) { return r.json(); }).then(function(j) {
        if (j && j.ok && sActiveFetchThread === sThreadId) {
          Object.assign(oItem, j);
          fPaintDiscordCard(oItem, j);
        }
      }).catch(function() {});
    }
  };
  const fPrevSelect = oMMCC.oSightings.fSelect;
  oMMCC.oSightings.fSelect = function(oItem, bFlyTo) {
    const r = fPrevSelect.apply(this, arguments);
    fHandleSelect(oItem);
    return r;
  };
  setTimeout(function() {
    const cur = (oMMCC.oSightings && oMMCC.oSightings.oSelected) || (oMMCC.oSightings.aAll && oMMCC.oSightings.aAll[0]) || null;
    if (cur) fHandleSelect(cur);
  }, 600);
})();
// <<< TOP_DRAWER_DISCORD_BAR

// >>> BLACK_GROVE_HOTSPOTS_MODULE
(function() {
  if (!window.oMMCC) return;
  oMMCC.oConfig.oCatColors.BLACK_GROVE = "#94a3b8";
  oMMCC.oConfig.oCatColors.BLUE_BOOK = "#3b82f6";
  oMMCC.oConfig.oCatColors.NUCLEAR = "#22c55e";
  oMMCC.oConfig.oCatColors.CRYPTID = "#f59e0b";
  if (oMMCC.oGlobe && typeof oMMCC.oGlobe.fPrewarmSkins === "function") {
    setTimeout(function() { oMMCC.oGlobe.fPrewarmSkins(); }, 250);
  }
  oMMCC.oBlackGrove = {
    bEnabled: true,
    aHotspots: [],
    aGeodesicPaths: [],
    sSelectedId: "",
    sHoveredId: "",
    bHelpPinned: false,
    nHelpHideTimer: null,
    fCleanName: function(oH) {
      return String((oH && (oH.name || oH.title)) || "Sector").replace(/^Black Grove\s*\/\/\s*/i, "").replace(/^BLACK GROVE\s*•\s*/i, "").trim();
    },
    fBuildTipHtml: function(d) {
      const sLoc = oMMCC.oUI.fEscHtml(oMMCC.oBlackGrove.fCleanName(d));
      const sVis = (d.visualMatches && d.visualMatches.length) ? ("<br><span class=bg-tip-vis>🎥 " + d.visualMatches.length + " nearby verified visual capture(s)</span>") : "";
      return "<div class=globe-tip><span class=bg-tip-title>◉ " + sLoc + "</span><br><span class=gt-reg>Black Grove #" + d.rank + " • " + oMMCC.oUI.fEscHtml(d.tier || "HOTSPOT") + " • SNR " + d.snrScore + "/100 • " + Number(d.nT || 0).toLocaleString() + " nT</span><br>Dark Sky: " + oMMCC.oUI.fEscHtml(d.lightPollution) + " • Storm: " + oMMCC.oUI.fEscHtml(d.stormActivity) + " • 160km Disc<br><span class=bg-tip-win>Window: " + oMMCC.oUI.fEscHtml(d.peakWindow) + "</span>" + sVis + "</div>";
    },
    fHasVisualAndDate: function(oItem) {
      if (!oItem) return false;
      const sTs = String(oItem.ts || oItem.date || "").trim();
      if (sTs.length < 4) return false;
      const aFiles = Array.isArray(oItem.files) ? oItem.files : [];
      const bFileVis = aFiles.some(function(oF) { return oF && (oF.kind === "video" || oF.kind === "image"); });
      if (bFileVis) return true;
      const sMed = String(oItem.mediaUrl || "").toLowerCase();
      const aExts = (oMMCC.oConfig.aVideoExts || []).concat(oMMCC.oConfig.aImageExts || []);
      if (aExts.some(function(sE) { return sMed.endsWith(sE); })) return true;
      if (oItem.discordThreadId && oItem.hasCoords !== false && Number.isFinite(Number(oItem.lat)) && Number.isFinite(Number(oItem.lng)) && (Number(oItem.lat) !== 0 || Number(oItem.lng) !== 0)) return true;
      return false;
    },
    fBuildCirclePts: function(lat, lng, radiusKm, steps) {
      const R = 6371.0088, dR = radiusKm / R;
      const lat1 = (lat * Math.PI) / 180, lon1 = (lng * Math.PI) / 180;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const brng = (i / steps) * 2 * Math.PI;
        const lat2 = Math.asin(Math.sin(lat1) * Math.cos(dR) + Math.cos(lat1) * Math.sin(dR) * Math.cos(brng));
        const lon2 = lon1 + Math.atan2(Math.sin(brng) * Math.sin(dR) * Math.cos(lat1), Math.cos(dR) - Math.sin(lat1) * Math.sin(lat2));
        pts.push({ lat: Number(((lat2 * 180) / Math.PI).toFixed(4)), lng: Number((((((lon2 * 180) / Math.PI) + 540) % 360) - 180).toFixed(4)), alt: 0.0066 });
      }
      return pts;
    },
    fGetBaseOpacity: function(d) {
      const bLight = (oMMCC.oState && oMMCC.oState.sSkin === "light");
      if (d && (d.id === oMMCC.oBlackGrove.sSelectedId || d.id === oMMCC.oBlackGrove.sHoveredId)) return bLight ? 0.38 : 0.42;
      return bLight ? 0.25 : 0.28;
    },
    fTuneDiscMaterials: function() {
      const bLight = (oMMCC.oState && oMMCC.oState.sSkin === "light");
      for (const d of (oMMCC.oBlackGrove.aHotspots || [])) {
        const grp = d && d.__threeObjLabel;
        const mesh = grp && grp.children && grp.children[0];
        const mat = mesh && mesh.material;
        if (mat) {
          mat.transparent = true;
          mat.depthWrite = false;
          mat.opacity = oMMCC.oBlackGrove.fGetBaseOpacity(d);
          if (mat.emissive && typeof mat.emissive.setHex === "function") {
            mat.emissive.setHex(bLight ? 0x1e293b : 0x94a3b8);
            if (mat.emissiveIntensity !== undefined) mat.emissiveIntensity = bLight ? 0.10 : 0.38;
          }
          mat.needsUpdate = true;
        }
      }
    },
    fSetDiscHover: function(oCurr, oPrev) {
      oMMCC.oBlackGrove.sHoveredId = oCurr ? oCurr.id : "";
      if (oPrev && oPrev.__threeObjLabel && oPrev.__threeObjLabel.children[0] && oPrev.__threeObjLabel.children[0].material) {
        oPrev.__threeObjLabel.children[0].material.opacity = oMMCC.oBlackGrove.fGetBaseOpacity(oPrev);
      }
      if (oCurr && oCurr.__threeObjLabel && oCurr.__threeObjLabel.children[0] && oCurr.__threeObjLabel.children[0].material) {
        oCurr.__threeObjLabel.children[0].material.opacity = oMMCC.oBlackGrove.fGetBaseOpacity(oCurr);
      }
    },
    fSyncGlobeOverlay: function() {
      const oW = oMMCC.oGlobe && oMMCC.oGlobe.oWorld;
      if (!oW || typeof oW.pathsData !== "function") return;
      const bEarth = String(oMMCC.oState.sActiveBody || "EARTH").toUpperCase() === "EARTH";
      const bLight = (oMMCC.oState && oMMCC.oState.sSkin === "light");
      const bShow = bEarth && oMMCC.oBlackGrove.bEnabled;
      if (!bShow || !oMMCC.oBlackGrove.aGeodesicPaths.length) {
        oW.pathsData([]);
        if (typeof oW.labelsData === "function") oW.labelsData([]);
        return;
      }
      const fLeftClick = function(d, ev, coords) {
        if (oMMCC.oState.bPickingLocation) {
          const c = (coords && typeof coords.lat === "number") ? coords : d;
          oMMCC.oGlobe.faHandleGlobePick(c.lat, c.lng);
          return;
        }
        oMMCC.oBlackGrove.fFocusHotspot(d);
      };
      const fRightClick = function(d, ev, coords) {
        const c = (coords && typeof coords.lat === "number") ? coords : d;
        if (oMMCC.oState.bPickingLocation) {
          oMMCC.oGlobe.faHandleGlobePick(c.lat, c.lng);
          return;
        }
        oMMCC.oUI.fOpenCreateModal(c.lat, c.lng);
      };
      oW.pathsData(oMMCC.oBlackGrove.aGeodesicPaths)
        .pathPoints("pts")
        .pathPointLat("lat")
        .pathPointLng("lng")
        .pathPointAlt("alt")
        .pathColor(function(d) {
          if (d.id === oMMCC.oBlackGrove.sSelectedId) return bLight ? "rgba(30,41,59,0.92)" : "rgba(248,250,252,0.95)";
          return bLight ? "rgba(71,85,105,0.62)" : "rgba(203,213,225,0.58)";
        })
        .pathStroke(function(d) { return d.id === oMMCC.oBlackGrove.sSelectedId ? 2.1 : 1.15; })
        .pathDashLength(1)
        .pathDashGap(0)
        .pathDashAnimateTime(0)
        .pathTransitionDuration(0)
        .pathLabel(oMMCC.oBlackGrove.fBuildTipHtml)
        .onPathClick(fLeftClick);
      if (typeof oW.onPathRightClick === "function") oW.onPathRightClick(fRightClick);
      if (typeof oW.labelsData === "function") {
        oW.labelsData(oMMCC.oBlackGrove.aHotspots)
          .labelLat("lat")
          .labelLng("lng")
          .labelAltitude(function(d) { return 0.0064 + ((Number(d.rank) || 1) * 0.00004); })
          .labelText(function() { return ""; })
          .labelSize(0)
          .labelIncludeDot(true)
          .labelDotRadius(function(d) { return ((Number(d.radiusKm) || 160) / 111.195); })
          .labelColor(function(d) {
            const nOp = oMMCC.oBlackGrove.fGetBaseOpacity(d);
            return bLight ? ("rgba(71, 85, 105, " + nOp + ")") : ("rgba(176, 190, 209, " + nOp + ")");
          })
          .labelsTransitionDuration(0)
          .labelLabel(oMMCC.oBlackGrove.fBuildTipHtml)
          .onLabelHover(oMMCC.oBlackGrove.fSetDiscHover)
          .onLabelClick(fLeftClick);
        if (typeof oW.onLabelRightClick === "function") oW.onLabelRightClick(fRightClick);
        requestAnimationFrame(function() { oMMCC.oBlackGrove.fTuneDiscMaterials(); });
        setTimeout(function() { oMMCC.oBlackGrove.fTuneDiscMaterials(); }, 80);
      }
    },
    fFocusHotspot: function(oH) {
      if (!oH) return;
      oMMCC.oBlackGrove.sSelectedId = (oMMCC.oBlackGrove.sSelectedId === oH.id) ? "" : oH.id;
      if (oMMCC.oBlackGrove.sSelectedId && oMMCC.oGlobe && typeof oMMCC.oGlobe.fFlyTo === "function") {
        oMMCC.oGlobe.fFlyTo(oH.lat, oH.lng, 1.05);
      }
      oMMCC.oBlackGrove.fSyncGlobeOverlay();
    },
    fPositionPopover: function() {
      const elBtn = document.getElementById("btnBlackGroveHelp");
      const elPop = document.getElementById("blackGrovePopover");
      if (!elBtn || !elPop || elPop.classList.contains("hidden")) return;
      const r = elBtn.getBoundingClientRect();
      const nPopW = Math.min(350, window.innerWidth - 20);
      let nLeft = Math.round(r.left + r.width / 2 - nPopW / 2);
      if (nLeft < 10) nLeft = 10;
      if (nLeft + nPopW > window.innerWidth - 10) nLeft = window.innerWidth - 10 - nPopW;
      elPop.style.left = nLeft + "px";
      elPop.style.right = "auto";
      elPop.style.top = Math.round(r.bottom + 8) + "px";
    },
    fSetPopoverOpen: function(bOpen, bPin) {
      const elBtn = document.getElementById("btnBlackGroveHelp");
      const elPop = document.getElementById("blackGrovePopover");
      if (!elPop) return;
      if (oMMCC.oBlackGrove.nHelpHideTimer) { clearTimeout(oMMCC.oBlackGrove.nHelpHideTimer); oMMCC.oBlackGrove.nHelpHideTimer = null; }
      if (!bOpen) {
        oMMCC.oBlackGrove.bHelpPinned = false;
        elPop.classList.add("hidden");
        if (elBtn) { elBtn.classList.remove("active"); elBtn.setAttribute("aria-expanded", "false"); }
        return;
      }
      if (bPin) oMMCC.oBlackGrove.bHelpPinned = true;
      elPop.classList.remove("hidden");
      if (elBtn) { elBtn.classList.add("active"); elBtn.setAttribute("aria-expanded", "true"); }
      oMMCC.oBlackGrove.fPositionPopover();
    },
    faBoot: async function() {
      if (oMMCC.oState && oMMCC.oState.sActiveCategory === "BLACK_GROVE") oMMCC.oState.sActiveCategory = "ALL";
      try {
        const r = await fetch("./data/black_grove_hotspots.json?v=live15");
        if (r.ok) {
          const j = await r.json();
          oMMCC.oBlackGrove.aHotspots = Array.isArray(j.hotspots) ? j.hotspots : [];
          oMMCC.oBlackGrove.aGeodesicPaths = oMMCC.oBlackGrove.aHotspots.map(function(h) {
            return Object.assign({}, h, { pts: oMMCC.oBlackGrove.fBuildCirclePts(h.lat, h.lng, h.radiusKm || 160, 48) });
          });
          oMMCC.oBlackGrove.fSyncGlobeOverlay();
        }
      } catch (e) {}
      const elBtn = document.getElementById("btnBlackGrove");
      if (elBtn) {
        elBtn.onclick = function() {
          oMMCC.oBlackGrove.bEnabled = !oMMCC.oBlackGrove.bEnabled;
          elBtn.classList.toggle("active", oMMCC.oBlackGrove.bEnabled);
          elBtn.textContent = oMMCC.oBlackGrove.bEnabled ? "◉ Black Grove: ON" : "◉ Black Grove: OFF";
          oMMCC.oBlackGrove.fSyncGlobeOverlay();
        };
      }
      const elHelp = document.getElementById("btnBlackGroveHelp");
      const elPop = document.getElementById("blackGrovePopover");
      const elClose = document.getElementById("btnCloseBgPopover");
      if (elHelp && elPop) {
        elHelp.onclick = function(ev) {
          ev.stopPropagation();
          const bIsOpen = !elPop.classList.contains("hidden");
          if (bIsOpen && oMMCC.oBlackGrove.bHelpPinned) oMMCC.oBlackGrove.fSetPopoverOpen(false, false);
          else oMMCC.oBlackGrove.fSetPopoverOpen(true, true);
        };
        elHelp.onmouseenter = function() { oMMCC.oBlackGrove.fSetPopoverOpen(true, false); };
        elHelp.onmouseleave = function() {
          if (oMMCC.oBlackGrove.bHelpPinned) return;
          oMMCC.oBlackGrove.nHelpHideTimer = setTimeout(function() { if (!oMMCC.oBlackGrove.bHelpPinned) oMMCC.oBlackGrove.fSetPopoverOpen(false, false); }, 220);
        };
        elPop.onmouseenter = function() { if (oMMCC.oBlackGrove.nHelpHideTimer) { clearTimeout(oMMCC.oBlackGrove.nHelpHideTimer); oMMCC.oBlackGrove.nHelpHideTimer = null; } };
        elPop.onmouseleave = function() {
          if (oMMCC.oBlackGrove.bHelpPinned) return;
          oMMCC.oBlackGrove.nHelpHideTimer = setTimeout(function() { if (!oMMCC.oBlackGrove.bHelpPinned) oMMCC.oBlackGrove.fSetPopoverOpen(false, false); }, 220);
        };
        elPop.onclick = function(ev) { ev.stopPropagation(); };
        if (elClose) elClose.onclick = function() { oMMCC.oBlackGrove.fSetPopoverOpen(false, false); };
        document.addEventListener("click", function() { if (!elPop.classList.contains("hidden")) oMMCC.oBlackGrove.fSetPopoverOpen(false, false); });
        document.addEventListener("keydown", function(ev) { if (ev.key === "Escape" && !elPop.classList.contains("hidden")) oMMCC.oBlackGrove.fSetPopoverOpen(false, false); });
        window.addEventListener("resize", function() { oMMCC.oBlackGrove.fPositionPopover(); });
      }
    }
  };
  const fPrevFiltered = oMMCC.oSightings.fGetFiltered;
  oMMCC.oSightings.fGetFiltered = function() {
    if (oMMCC.oState.sActiveCategory === "BLACK_GROVE") oMMCC.oState.sActiveCategory = "ALL";
    return fPrevFiltered.call(oMMCC.oSightings).filter(oMMCC.oBlackGrove.fHasVisualAndDate);
  };
  const fPrevUpdateLayers = oMMCC.oGlobe.fUpdateLayers;
  oMMCC.oGlobe.fUpdateLayers = function(aPlotted) {
    fPrevUpdateLayers.call(oMMCC.oGlobe, aPlotted);
    oMMCC.oBlackGrove.fSyncGlobeOverlay();
  };
  setTimeout(function() { oMMCC.oBlackGrove.faBoot(); }, 180);
})();
// <<< BLACK_GROVE_HOTSPOTS_MODULE
