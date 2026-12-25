const MMCC_IS_LOCAL = (location.hostname === "127.0.0.1" || location.hostname === "localhost" || location.hostname.startsWith("192.168.") || location.hostname.startsWith("100."));
if (!MMCC_IS_LOCAL && document.body) document.body.classList.add("public-static");
// ============================================================================
// MIDNIGHT MANIFESTO COMMAND CENTER (oMMCC) - Flat-Memory Frontend Client
// Inspect live state anytime in DevTools Console via: window.oMMCC
// ============================================================================

const oMMCC = {
  oConfig: {
    oCatColors: { UAP: '#a855f7', BLUE_BOOK: '#3b82f6', NUCLEAR: '#22c55e', CRYPTID: '#f59e0b', STRANGENESS: '#06b6d4', SOLAR: '#fbbf24' },
    oKindBadges: { video: 'VIDEO', image: 'IMG', pdf: 'PDF', docx: 'DOCX', audio: 'AUDIO', text: 'NOTE', file: 'FILE' },
    aVideoExts: ['.mp4', '.webm', '.mov', '.m4v'],
    aImageExts: ['.jpg', '.jpeg', '.png', '.webp', '.gif'],
    aAudioExts: ['.mp3', '.wav', '.ogg', '.m4a', '.flac', '.aac'],
    nPollIntervalMs: 4000
  },

  oState: {
    sActiveCategory: 'ALL',
    sActiveWave: '',
    sSearchTerm: '',
    bNightSkin: true,
    sSkin: 'night',
    sLastSignature: '',
    sActiveFileUrl: '',
    sMediaMode: 'sim',
    bViewportFullscreen: false,
    nSavedDrawerScroll: 0,
    bPickingLocation: false,
    sModalEditFolder: '',
    nZoom: 1,
    nPanX: 0,
    nPanY: 0,
    bIsPanning: false,
    nStartX: 0,
    nStartY: 0,
    nSimFrameId: null,
    bSimPaused: false,
    nSimTime: 0,
    nTourTimerId: null,
    nTourIndex: 0
  },

  oDom: {
    fBindElements: function() {
      const d = oMMCC.oDom;
      d.elGlobe = document.getElementById('globeViz');
      d.elPickBanner = document.getElementById('pickBanner');
      d.elPickBannerTxt = document.getElementById('pickBannerTxt');
      d.elBtnCancelPick = document.getElementById('btnCancelPick');
      d.elStatusSub = document.getElementById('statusSub');
      d.elSearchBox = document.getElementById('searchBox');
      d.elWaveSelect = document.getElementById('waveSelect');
      d.elWaveDatalist = document.getElementById('waveCorridorList');
      d.elBtnTour = document.getElementById('btnTour');
      d.elBtnSkin = document.getElementById('btnSkin');
      d.elBtnSyncLive = document.getElementById('btnSyncLive');
      d.elBtnNewPin = document.getElementById('btnNewPin');
      d.elCountLbl = document.getElementById('countLbl');
      d.elBtnRescan = document.getElementById('btnRescan');
      d.elFeedList = document.getElementById('feedList');
      d.elDrawer = document.getElementById('cmdDrawer');
      d.elCategory = document.getElementById('dCategory');
      d.elTitle = document.getElementById('dTitle');
      d.elRegion = document.getElementById('dRegion');
      d.elBtnCloseDrawer = document.getElementById('btnCloseDrawer');
      d.elTamperPct = document.getElementById('dTamperPct');
      d.elTamperFill = document.getElementById('dTamperFill');
      d.elVerdict = document.getElementById('dVerdict');
      d.elViewportWrap = document.getElementById('viewportWrap');
      d.elBtnVpFull = document.getElementById('btnVpFull');
      d.elViewportStage = document.getElementById('viewportStage');
      d.elCanvas = document.getElementById('forensicCanvas');
      d.oCanvasCtx = d.elCanvas.getContext('2d', { willReadFrequently: true });
      d.elVideo = document.getElementById('forensicVideo');
      d.elImg = document.getElementById('forensicImg');
      d.elPdf = document.getElementById('forensicPdf');
      d.elWaveKinBox = document.getElementById('waveKinBox');
      d.elNote = document.getElementById('forensicNote');
      d.elDocx = document.getElementById('forensicDocx');
      d.elHud = document.getElementById('hudOverlay');
      d.elVideoSeekRow = document.getElementById('videoSeekRow');
      d.elSeekTimeCur = document.getElementById('seekTimeCur');
      d.elSeekSlider = document.getElementById('videoSeekSlider');
      d.elSeekTimeDur = document.getElementById('seekTimeDur');
      d.elAudioDeck = document.getElementById('audioDeck');
      d.elAudioLbl = document.getElementById('audioNowLbl');
      d.elAudioLink = document.getElementById('audioRawLink');
      d.elAudio = document.getElementById('forensicAudio');
      d.elMediaToolbar = document.getElementById('mediaToolbar');
      d.elVideoControls = document.getElementById('videoControls');
      d.elOpticalControls = document.getElementById('opticalControls');
      d.elFsFileNav = document.getElementById('fsFileNav');
      d.elBtnPrevFile = document.getElementById('btnPrevFile');
      d.elFsFileInd = document.getElementById('fsFileInd');
      d.elBtnNextFile = document.getElementById('btnNextFile');
      d.elBtnPlayPause = document.getElementById('btnPlayPause');
      d.elSpeedSelect = document.getElementById('speedSelect');
      d.elBtnStepBack = document.getElementById('btnStepBack');
      d.elBtnStepFwd = document.getElementById('btnStepFwd');
      d.elFilterSelect = document.getElementById('filterSelect');
      d.elBtnNvgGain = document.getElementById('btnNvgGain');
      d.elFilePicker = document.getElementById('filePicker');
      d.elEvidenceBox = document.getElementById('evidenceBox');
      d.elEvTitle = document.getElementById('evTitle');
      d.elEvUploadWrap = document.getElementById('evUploadBtnWrap');
      d.elFolderUpload = document.getElementById('folderUploadInput');
      d.elEvPath = document.getElementById('evFolderPath');
      d.elEvList = document.getElementById('evidenceList');
      d.elSummary = document.getElementById('dSummary');
      d.elCoords = document.getElementById('dCoords');
      d.elLocActions = document.getElementById('locActions');
      d.elBtnPickGlobe = document.getElementById('btnPickGlobe');
      d.elBtnEditLoc = document.getElementById('btnEditLoc');
      d.elSource = document.getElementById('dSource');
      d.elPinModal = document.getElementById('pinModal');
      d.elModalHeading = document.getElementById('modalHeading');
      d.elModalTitleWrap = document.getElementById('modalTitleWrap');
      d.elModalTitle = document.getElementById('mTitle');
      d.elModalGeoQuery = document.getElementById('mGeoQuery');
      d.elBtnGeoLookup = document.getElementById('btnGeoLookup');
      d.elModalCat = document.getElementById('mCat');
      d.elModalRegion = document.getElementById('mRegion');
      d.elModalLat = document.getElementById('mLat');
      d.elModalLng = document.getElementById('mLng');
      d.elModalWave = document.getElementById('mWave');
      d.elModalFilesWrap = document.getElementById('modalFilesWrap');
      d.elModalFiles = document.getElementById('mFiles');
      d.elModalSummary = document.getElementById('mSummary');
      d.elBtnCancelModal = document.getElementById('btnCancelModal');
      d.elBtnSavePin = document.getElementById('btnSavePin');
    }
  },

  oWaves: {
    aAll: [],
    oById: {},

    fSetWaves: function(aWaves) {
      oMMCC.oWaves.aAll = Array.isArray(aWaves) ? aWaves : [];
      oMMCC.oWaves.oById = {};
      for (const oWave of oMMCC.oWaves.aAll) {
        if (oWave && oWave.id) oMMCC.oWaves.oById[oWave.id] = oWave;
      }
      const elSel = oMMCC.oDom.elWaveSelect;
      const elDl = oMMCC.oDom.elWaveDatalist;
      const sPrev = elSel.value;
      elSel.textContent = '';
      if (elDl) elDl.textContent = '';
      const elAllOpt = document.createElement('option');
      elAllOpt.value = '';
      elAllOpt.textContent = 'All Wave Corridors (' + oMMCC.oWaves.aAll.length + ')';
      elSel.appendChild(elAllOpt);
      for (const oWave of oMMCC.oWaves.aAll) {
        const elOpt = document.createElement('option');
        elOpt.value = oWave.id;
        elOpt.textContent = oWave.name;
        elSel.appendChild(elOpt);
        if (elDl) {
          const elDlOpt = document.createElement('option');
          elDlOpt.value = oWave.id;
          elDlOpt.label = oWave.name;
          elDl.appendChild(elDlOpt);
        }
      }
      elSel.value = sPrev;
    },

    fHaversineKm: function(nLat1, nLng1, nLat2, nLng2) {
      const fRad = function(nD) { return (nD * Math.PI) / 180; };
      const nR = 6371.0088;
      const nDLat = fRad(nLat2 - nLat1);
      const nDLng = fRad(nLng2 - nLng1);
      const nA = Math.sin(nDLat / 2) * Math.sin(nDLat / 2)
        + Math.cos(fRad(nLat1)) * Math.cos(fRad(nLat2)) * Math.sin(nDLng / 2) * Math.sin(nDLng / 2);
      return nR * 2 * Math.atan2(Math.sqrt(nA), Math.sqrt(Math.max(0, 1 - nA)));
    },

    fBearingDeg: function(nLat1, nLng1, nLat2, nLng2) {
      const fRad = function(nD) { return (nD * Math.PI) / 180; };
      const nPhi1 = fRad(nLat1), nPhi2 = fRad(nLat2);
      const nDLam = fRad(nLng2 - nLng1);
      const nY = Math.sin(nDLam) * Math.cos(nPhi2);
      const nX = Math.cos(nPhi1) * Math.sin(nPhi2) - Math.sin(nPhi1) * Math.cos(nPhi2) * Math.cos(nDLam);
      return ((Math.atan2(nY, nX) * 180) / Math.PI + 360) % 360;
    },

    fCardinal: function(nDeg) {
      const aDirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
      return aDirs[Math.round((((nDeg % 360) + 360) % 360) / 45) % 8];
    },

    fFormatDeltaHours: function(nHours) {
      if (!Number.isFinite(nHours) || nHours <= 0) return 'Simultaneous';
      if (nHours < (1 / 60)) return Math.round(nHours * 3600) + 's';
      if (nHours < 1) return (nHours * 60).toFixed(1) + 'm';
      if (nHours < 48) return nHours.toFixed(2) + 'h';
      return (nHours / 24).toFixed(1) + 'd';
    },

    fFormatSpeedLabel: function(nKmh, nMach) {
      if (!Number.isFinite(nKmh) || nKmh <= 0) return 'Co-temporal';
      const sKmh = nKmh >= 100 ? Math.round(nKmh).toLocaleString() : nKmh.toFixed(1);
      return sKmh + ' km/h (Mach ' + nMach.toFixed(2) + ')';
    },

    fBuildCorridorArcs: function(aPlotted) {
      const oGroups = {};
      for (const oSighting of aPlotted) {
        if (!oSighting.waveId) continue;
        if (!oGroups[oSighting.waveId]) oGroups[oSighting.waveId] = [];
        oGroups[oSighting.waveId].push(oSighting);
      }
      const aArcs = [];
      for (const sWaveId of Object.keys(oGroups)) {
        const aChain = oGroups[sWaveId].slice().sort(function(oA, oB) {
          return String(oA.ts || '').localeCompare(String(oB.ts || ''));
        });
        const oWaveMeta = oMMCC.oWaves.oById[sWaveId];
        const sColor = (oWaveMeta && oWaveMeta.color) ? oWaveMeta.color : '#a855f7';
        const sWaveName = (oWaveMeta && oWaveMeta.name) ? oWaveMeta.name : sWaveId;
        for (let nI = 0; nI + 1 < aChain.length; nI++) {
          const oFrom = aChain[nI];
          const oTo = aChain[nI + 1];
          const nDistKm = oMMCC.oWaves.fHaversineKm(oFrom.lat, oFrom.lng, oTo.lat, oTo.lng);
          const nBrg = oMMCC.oWaves.fBearingDeg(oFrom.lat, oFrom.lng, oTo.lat, oTo.lng);
          const nMsA = Date.parse(oFrom.ts || '');
          const nMsB = Date.parse(oTo.ts || '');
          const nDeltaH = (Number.isFinite(nMsA) && Number.isFinite(nMsB)) ? (Math.abs(nMsB - nMsA) / 3600000) : 0;
          const nKmh = nDeltaH > 0.0002 ? (nDistKm / nDeltaH) : 0;
          const nMach = nKmh / 1225;
          aArcs.push({
            waveId: sWaveId,
            waveName: sWaveName,
            fromId: oFrom.id,
            toId: oTo.id,
            fromTitle: oFrom.title,
            toTitle: oTo.title,
            startLat: oFrom.lat,
            startLng: oFrom.lng,
            endLat: oTo.lat,
            endLng: oTo.lng,
            distKm: nDistKm,
            bearingDeg: nBrg,
            cardinal: oMMCC.oWaves.fCardinal(nBrg),
            deltaHours: nDeltaH,
            speedKmh: nKmh,
            mach: nMach,
            color: sColor
          });
        }
      }
      return aArcs;
    },

    fRenderDrawerKinematics: function(oItem) {
      const elBox = oMMCC.oDom.elWaveKinBox;
      if (!elBox) return;
      elBox.textContent = '';
      /*HIDE_WAVE_KIN_DEFAULT*/ if (!oItem || !oItem.waveId || location.search.indexOf('waves=1') === -1) {
        elBox.classList.add('hidden');
        return;
      }
      const aNodes = oMMCC.oSightings.aAll.filter(function(oS) {
        return oS.waveId === oItem.waveId && oS.hasCoords !== false && Number.isFinite(Number(oS.lat)) && Number.isFinite(Number(oS.lng));
      });
      const aArcs = oMMCC.oWaves.fBuildCorridorArcs(aNodes);
      const oWaveMeta = oMMCC.oWaves.oById[oItem.waveId];
      const sWaveTitle = (oWaveMeta && oWaveMeta.name) ? oWaveMeta.name : oItem.waveId;

      elBox.classList.remove('hidden');
      const elHdr = document.createElement('div');
      elHdr.className = 'wk-hdr';
      elHdr.textContent = 'SPATIOTEMPORAL WAVE // ' + sWaveTitle.toUpperCase();
      elBox.appendChild(elHdr);

      if (!aArcs.length) {
        const elSub = document.createElement('div');
        elSub.className = 'wk-summary';
        elSub.textContent = aNodes.length + ' plotted node in corridor — link a 2nd sighting to compute transit velocity.';
        elBox.appendChild(elSub);
        return;
      }

      let nTotalKm = 0, nMaxKmh = 0;
      for (const oA of aArcs) {
        nTotalKm += oA.distKm;
        if (oA.speedKmh > nMaxKmh) nMaxKmh = oA.speedKmh;
      }
      const elSum = document.createElement('div');
      elSum.className = 'wk-summary';
      elSum.textContent = aNodes.length + ' nodes • Span: ' + nTotalKm.toFixed(1) + ' km • Peak Implied: ' + oMMCC.oWaves.fFormatSpeedLabel(nMaxKmh, nMaxKmh / 1225);
      elBox.appendChild(elSum);

      const elLegs = document.createElement('div');
      elLegs.className = 'wk-legs';
      for (const oA of aArcs) {
        const bTouchesCurrent = (oA.fromId === oItem.id || oA.toId === oItem.id);
        const elRow = document.createElement('div');
        elRow.className = 'wk-leg';
        if (bTouchesCurrent) elRow.style.borderColor = '#22d3ee';

        const elLeft = document.createElement('span');
        elLeft.textContent = oA.distKm.toFixed(0) + ' km @ ' + Math.round(oA.bearingDeg) + '° ' + oA.cardinal + ' • Δt ' + oMMCC.oWaves.fFormatDeltaHours(oA.deltaHours);
        elLeft.title = oA.fromTitle + ' -> ' + oA.toTitle;

        const elRight = document.createElement('span');
        elRight.className = 'wk-leg-mach';
        elRight.textContent = oMMCC.oWaves.fFormatSpeedLabel(oA.speedKmh, oA.mach);

        elRow.appendChild(elLeft);
        elRow.appendChild(elRight);
        elRow.onclick = function() {
          const sJumpId = (oA.fromId === oItem.id) ? oA.toId : oA.fromId;
          const oTarget = oMMCC.oSightings.oById[sJumpId];
          if (oTarget) oMMCC.oSightings.fSelect(oTarget, true);
        };
        elLegs.appendChild(elRow);
      }
      elBox.appendChild(elLegs);
    },
  },

  oSightings: {
    aAll: [],
    oById: {},
    oSelected: null,

    fGetFiltered: function() {
      const sCat = oMMCC.oState.sActiveCategory;
      const sWave = oMMCC.oState.sActiveWave;
      const sTerm = oMMCC.oState.sSearchTerm;
      const aResult = [];
      for (const oItem of oMMCC.oSightings.aAll) {
        if (sCat !== 'ALL' && oItem.category !== sCat) continue;
        if (sWave && oItem.waveId !== sWave) continue;
        if (sTerm) {
          const sFileNames = (oItem.files || []).map(function(oF) { return oF.name; }).join(' ');
          const sHay = (oItem.title + ' ' + oItem.region + ' ' + oItem.summary + ' ' + (oItem.waveId || '') + ' ' + sFileNames).toLowerCase();
          if (!sHay.includes(sTerm)) continue;
        }
        aResult.push(oItem);
      }
      return aResult;
    },

    faRefresh: async function(bPickFirst) {
      if (!MMCC_IS_LOCAL && document.body) document.body.classList.add('public-static'); const oRes = await fetch(MMCC_IS_LOCAL ? '/api/state' : ('./data/static_state.json?t=' + Math.floor(Date.now() / 30000)));
      const oData = await oRes.json();
      oMMCC.oSightings.aAll = oData.sightings || [];
      oMMCC.oSightings.oById = {};
      for (const oItem of oMMCC.oSightings.aAll) oMMCC.oSightings.oById[oItem.id] = oItem;
      oMMCC.oState.sLastSignature = oData.signature || '';
      oMMCC.oWaves.fSetWaves(oData.waves || []);

      const oStats = oData.stats || {};
      oMMCC.oDom.elStatusSub.textContent = MMCC_IS_LOCAL ? ('oMMCC SIGHTINGS/ DB • ' + (oStats.folderCount || 0) + ' CASE FOLDERS (' + (oStats.evidenceFilesCount || 0) + ' FILES) • RIGHT-CLICK GLOBE TO PIN') : ('LIVE 3D ANOMALY GLOBE • ' + (oStats.folderCount || 0) + ' SIGHTINGS • AUTO-SYNCED FROM DISCORD #UFO-SIGHTINGS');

      if (oMMCC.oSightings.oSelected) {
        const oCur = oMMCC.oSightings.oSelected;
        const oFresh = oMMCC.oSightings.aAll.find(function(oX) {
          return oX.id === oCur.id || (oX.folderName && oX.folderName === oCur.folderName);
        });
        if (oFresh) {
          const nPrevCount = (oCur.files || []).length;
          oMMCC.oSightings.oSelected = oFresh;
          oMMCC.oEvidence.fRenderLocker(oFresh);
          if (nPrevCount === 0 && oFresh.files && oFresh.files.length && oMMCC.oState.sMediaMode === 'sim') {
            oMMCC.oEvidence.faOpenFile(oFresh.files[0]);
          }
        }
      }

      oMMCC.oUI.fRenderAll();
      /* Drawer stays hidden by default on boot; sync globe center immediately */ oMMCC.oGlobe.fSyncViewOffset();
    },

    faSaveLocation: async function(oLocPayload) {
      oMMCC.oDom.elCoords.textContent = 'SAVING COORDS...';
      const oRes = await fetch('/api/sightings/location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(oLocPayload)
      });
      const oJson = await oRes.json();
      await oMMCC.oSightings.faRefresh(false);
      if (oJson && oJson.folderName) {
        const oHit = oMMCC.oSightings.aAll.find(function(oS) { return oS.folderName === oJson.folderName; }) || oJson.entry;
        if (oHit) oMMCC.oSightings.fSelect(oHit, true);
      }
      return oJson;
    },

    fSelect: function(oItem, bFlyTo) {
      const d = oMMCC.oDom;
      oMMCC.oSightings.oSelected = oItem;
      oMMCC.oState.sActiveFileUrl = '';
      d.elAudio.pause();
      d.elAudioDeck.classList.add('hidden');
      d.elDrawer.classList.remove('hidden'); document.body.classList.add('drawer-open');

      d.elCategory.textContent = oItem.category + (oItem.waveId ? (' • ' + oItem.waveId) : '');
      d.elTitle.textContent = oItem.title;
      d.elRegion.textContent = oItem.region + ' • ' + oMMCC.oUI.fFormatIncidentDate(oItem, true);
      d.elSummary.textContent = oItem.summary || '';
      d.elCoords.textContent = (oItem.hasCoords === false) ? 'UNPLOTTED (CLICK PIN ON GLOBE ->)' : ('LAT ' + Number(oItem.lat).toFixed(4) + ' / LNG ' + Number(oItem.lng).toFixed(4));
      d.elLocActions.style.display = oItem.folderName ? 'flex' : 'none';
      const sGeoNote = oItem.coordSource ? (' [' + oItem.coordSource + ']') : '';
      d.elSource.textContent = 'SRC: ' + (oItem.source || 'oMMCC') + sGeoNote;
      oMMCC.oViewport.fSetTamper(oItem.tamperScore, oItem.verdict || 'ANALYZED');
      oMMCC.oWaves.fRenderDrawerKinematics(oItem);

      oMMCC.oState.nZoom = 1;
      oMMCC.oState.nPanX = 0;
      oMMCC.oState.nPanY = 0;

      const aFiles = oItem.files || [];
      oMMCC.oEvidence.fRenderLocker(oItem);

      const oAutoFile = aFiles.find(function(oF) { return oF.kind === 'video'; })
        || aFiles.find(function(oF) { return oF.kind === 'image'; })
        || aFiles.find(function(oF) { return oF.kind === 'pdf'; }) || aFiles.find(function(oF) { return oF.kind === 'docx'; })
        || aFiles.find(function(oF) { return oF.kind === 'audio'; })
        || aFiles.find(function(oF) { return oF.kind === 'text'; });

      const sLowMedia = String(oItem.mediaUrl || '').toLowerCase();
      const bExtVid = oMMCC.oConfig.aVideoExts.some(function(sE) { return sLowMedia.endsWith(sE); });
      const bExtImg = oMMCC.oConfig.aImageExts.some(function(sE) { return sLowMedia.endsWith(sE); });

      if (oAutoFile) {
        oMMCC.oEvidence.faOpenFile(oAutoFile);
        if (oAutoFile.kind !== 'audio') {
          const oExtraAudio = aFiles.find(function(oF) { return oF.kind === 'audio'; });
          if (oExtraAudio) {
            d.elAudioDeck.classList.remove('hidden');
            d.elAudioLbl.textContent = 'AUDIO: ' + oExtraAudio.name + ' (' + oMMCC.oUI.fFormatBytes(oExtraAudio.size) + ')';
            d.elAudioLink.href = oExtraAudio.url;
            d.elAudio.src = oExtraAudio.url;
          }
        }
      } else if (oItem.mediaUrl && bExtVid) {
        oMMCC.oViewport.fClearStage();
        oMMCC.oState.sMediaMode = 'video';
        d.elVideo.style.display = 'block';
        d.elVideo.src = oItem.mediaUrl;
        d.elVideo.playbackRate = Number(d.elSpeedSelect.value);
        d.elVideo.pause(); d.elVideo.onloadeddata = function() { if (d.elVideo.paused && d.elVideo.currentTime === 0) { try { d.elVideo.currentTime = 0.001; } catch (oE) {} } oMMCC.oViewport.fUpdateHud(); };
        oMMCC.oViewport.fUpdateHud();
      } else if (oItem.mediaUrl && bExtImg) {
        oMMCC.oViewport.fClearStage();
        oMMCC.oState.sMediaMode = 'img';
        d.elImg.style.display = 'block';
        d.elImg.src = oItem.mediaUrl;
        oMMCC.oViewport.fUpdateHud();
      } else {
        oMMCC.oViewport.fStartSimLoop(oItem);
        oMMCC.oViewport.fUpdateHud();
      }

      oMMCC.oUI.fRenderAll(); /*SELECT_SYNC_OFFSET*/ oMMCC.oGlobe.fSyncViewOffset(); requestAnimationFrame(oMMCC.oGlobe.fSyncViewOffset);
      if (bFlyTo && oItem.hasCoords !== false) {
        oMMCC.oGlobe.fFlyTo(oItem.lat, oItem.lng, 1.35);
      }
    },

    fStartPoller: function() {
      setInterval(async function() {
        try {
          const oRes = await fetch(MMCC_IS_LOCAL ? '/api/fingerprint' : ('./data/static_state.json?t=' + Math.floor(Date.now() / 60000)));
          const oJson = await oRes.json();
          if (oJson.signature && oMMCC.oState.sLastSignature && oJson.signature !== oMMCC.oState.sLastSignature) {
            await oMMCC.oSightings.faRefresh(false);
          }
        } catch (oErr) {}
      }, MMCC_IS_LOCAL ? oMMCC.oConfig.nPollIntervalMs : 60000);
    }
  },

  oGlobe: {
    oWorld: null,

    sLightEarthUrl: '',
    pLightEarthPromise: null,

    faGetLightEarthUrl: function() {
      const g = oMMCC.oGlobe;
      if (g.sLightEarthUrl) return Promise.resolve(g.sLightEarthUrl);
      if (g.pLightEarthPromise) return g.pLightEarthPromise;
      g.pLightEarthPromise = new Promise(function(fRes) {
        const elImg = new Image();
        elImg.crossOrigin = 'anonymous';
        elImg.onload = function() {
          try {
            const nW = elImg.naturalWidth || 2048;
            const nH = elImg.naturalHeight || 1024;
            const elC = document.createElement('canvas');
            elC.width = nW;
            elC.height = nH;
            const oCtx = elC.getContext('2d');
            oCtx.drawImage(elImg, 0, 0, nW, nH);
            const oData = oCtx.getImageData(0, 0, nW, nH);
            const aP = oData.data;
            for (let nI = 0; nI < aP.length; nI += 4) {
              aP[nI] = Math.min(255, Math.round(250 - aP[nI] * 0.82));
              aP[nI + 1] = Math.min(255, Math.round(252 - aP[nI + 1] * 0.80));
              aP[nI + 2] = Math.min(255, Math.round(255 - aP[nI + 2] * 0.76));
            }
            oCtx.putImageData(oData, 0, 0);
            elC.toBlob(function(oBlob) {
              g.sLightEarthUrl = oBlob ? URL.createObjectURL(oBlob) : './vendor/earth-dark.jpg';
              fRes(g.sLightEarthUrl);
            }, 'image/jpeg', 0.9);
          } catch (oErr) {
            fRes('./vendor/earth-dark.jpg');
          }
        };
        elImg.onerror = function() { fRes('./vendor/earth-dark.jpg'); };
        elImg.src = './vendor/earth-dark.jpg';
      });
      return g.pLightEarthPromise;
    },

    sAppliedPolyTheme: 'dark',
    sAppliedBgMode: 'dark',
    oPreloadedTex: {},
    fPolyCapDark: function() { return 'rgba(168,85,247,0.03)'; },
    fPolySideDark: function() { return 'rgba(6,182,212,0.05)'; },
    fPolyStrokeDark: function() { return 'rgba(168,85,247,0.28)'; },
    fPolyCapLight: function() { return 'rgba(147,51,234,0.06)'; },
    fPolySideLight: function() { return 'rgba(8,145,178,0.10)'; },
    fPolyStrokeLight: function() { return 'rgba(126,34,206,0.46)'; },
    fPrewarmSkins: function() {
      const g = oMMCC.oGlobe;
      ['./vendor/earth-night.jpg', './vendor/earth-dark.jpg', './vendor/night-sky.png'].forEach(function(sUrl) {
        if (g.oPreloadedTex[sUrl]) return;
        const img = new Image();
        img.src = sUrl;
        if (typeof img.decode === 'function') img.decode().catch(function() {});
        if (window.THREE && THREE.Texture) {
          img.onload = function() {
            const tex = new THREE.Texture(img);
            if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
            tex.needsUpdate = true;
            g.oPreloadedTex[sUrl] = tex;
          };
        } else { g.oPreloadedTex[sUrl] = img; }
      });
    },
    fGetCredibilityTier: function(oD) {
      if (!oD) return 3;
      const nExp = Number(oD.credibility || oD.credibilityTier);
      if (Number.isFinite(nExp) && nExp >= 1 && nExp <= 5) return Math.round(nExp);
      const sTit = String(oD.title || "") + " " + String(oD.verdict || "");
      const nFiles = Array.isArray(oD.files) ? oD.files.length : 0;
      const nT = Number(oD.tamperScore);
      if (/ARIEL SCHOOL|SOCORRO|MALMSTROM|NIMITZ|TIC[- ]?TAC|GIMBAL|GOFAST|AGUADILLA|RENDLESHAM|LAKENHEATH|RB-47|PORTAGE COUNTY|WASHINGTON.*1952|NASA-UAP|APOLLO|SOHO/i.test(sTit)) return 5;
      if (/DoW PURSUE|AARO|BLUE BOOK|NUCLEAR|CURIOSITY|PIA18071/i.test(sTit)) {
        return (Number.isFinite(nT) && nT <= 18 && nFiles >= 3) ? 5 : 4;
      }
      if (Number.isFinite(nT)) {
        if (nT <= 20) return 4;
        if (nT <= 32) return 3;
        if (nT <= 44) return 2;
        return 1;
      }
      return 3;
    },
    fGetPillarAltitude: function(oD) {
      const nTier = oMMCC.oGlobe.fGetCredibilityTier(oD);
      const oAltMap = { 1: 0.016, 2: 0.025, 3: 0.036, 4: 0.048, 5: 0.064 };
      const nBase = oAltMap[nTier] || 0.036;
      const oSel = oMMCC.oSightings.oSelected;
      return (oSel && oD && oSel.id === oD.id) ? Number(Math.max(0.092, nBase + 0.032).toFixed(4)) : nBase;
    },
    fGetPillarRadius: function(oD) {
      const oSel = oMMCC.oSightings.oSelected;
      if (oSel && oD && oSel.id === oD.id) return 0.38;
      const nTier = oMMCC.oGlobe.fGetCredibilityTier(oD);
      const oRadMap = { 1: 0.18, 2: 0.20, 3: 0.21, 4: 0.22, 5: 0.24 };
      return oRadMap[nTier] || 0.21;
    },
    faApplySkin: async function(sSkinMode, bForceRefresh) {
      const st = oMMCC.oState;
      const d = oMMCC.oDom;
      const g = oMMCC.oGlobe;
      const oW = g.oWorld;
      g.fPrewarmSkins();
      const aValid = ['night', 'dark', 'light'];
      const sNext = aValid.includes(sSkinMode) ? sSkinMode : 'night';
      st.sSkin = sNext;
      st.bNightSkin = (sNext === 'night');
      try { localStorage.setItem('mmcc_skin', sNext); } catch (oErr) {}

      const bLight = (sNext === 'light');
      const sPolyTarget = bLight ? 'light' : 'dark';
      document.body.classList.toggle('theme-light', bLight);
      if (d.elBtnSkin) {
        const oLabels = { night: 'Skin: Night', dark: 'Skin: Dark', light: 'Skin: Light' };
        d.elBtnSkin.textContent = oLabels[sNext];
      }
      if (!oW) return;

      if (bLight) {
        if (g.sAppliedBgMode !== 'light' || bForceRefresh) {
          oW.backgroundImageUrl(null);
          if (typeof oW.backgroundColor === 'function') oW.backgroundColor('#f8fafc');
          oW.atmosphereColor('#9333ea');
          g.sAppliedBgMode = 'light';
        }
        if (g.sAppliedPolyTheme !== 'light' || bForceRefresh) {
          oW.polygonCapColor(g.fPolyCapLight).polygonSideColor(g.fPolySideLight).polygonStrokeColor(g.fPolyStrokeLight);
          g.sAppliedPolyTheme = 'light';
        }
        const sLightUrl = await g.faGetLightEarthUrl();
        if (oMMCC.oState.sSkin === 'light') oW.globeImageUrl(sLightUrl);
      } else {
        if (g.sAppliedBgMode !== 'dark' || bForceRefresh) {
          if (typeof oW.backgroundColor === 'function') oW.backgroundColor('#04060e');
          oW.backgroundImageUrl('./vendor/night-sky.png');
          oW.atmosphereColor('#a855f7');
          g.sAppliedBgMode = 'dark';
        }
        if (g.sAppliedPolyTheme !== 'dark' || bForceRefresh) {
          oW.polygonCapColor(g.fPolyCapDark).polygonSideColor(g.fPolySideDark).polygonStrokeColor(g.fPolyStrokeDark);
          g.sAppliedPolyTheme = 'dark';
        }
        const sTargetUrl = sNext === 'night' ? './vendor/earth-night.jpg' : './vendor/earth-dark.jpg';
        const sBodyNow = String(st.sActiveBody || 'EARTH').toUpperCase();
        if (sBodyNow === 'EARTH') {
          const oCachedTex = g.oPreloadedTex[sTargetUrl];
          const oMat = (typeof oW.globeMaterial === 'function') ? oW.globeMaterial() : null;
          if (oMat && oCachedTex && oCachedTex.isTexture) {
            oMat.map = oCachedTex;
            oMat.needsUpdate = true;
          }
          oW.globeImageUrl(sTargetUrl);
        }
      }
      if (oMMCC.oBlackGrove && typeof oMMCC.oBlackGrove.fSyncGlobeOverlay === 'function') {
        oMMCC.oBlackGrove.fSyncGlobeOverlay();
      }
    },

    fExtractCoords: function(oA, oB, oC) {
      for (const oCand of [oA, oC, oB]) {
        if (oCand && typeof oCand.lat === 'number' && typeof oCand.lng === 'number') {
          return { lat: oCand.lat, lng: oCand.lng };
        }
      }
      return null;
    },

    fSetPickingMode: function(bActive) {
      oMMCC.oState.bPickingLocation = Boolean(bActive);
      if (bActive && oMMCC.oSightings.oSelected && oMMCC.oSightings.oSelected.folderName) {
        document.body.classList.add('picking-globe');
        oMMCC.oDom.elPickBannerTxt.textContent = 'CLICK ANYWHERE ON 3D GLOBE TO PIN: ' + oMMCC.oSightings.oSelected.title;
        oMMCC.oDom.elPickBanner.classList.remove('hidden');
      } else {
        oMMCC.oState.bPickingLocation = false;
        document.body.classList.remove('picking-globe');
        oMMCC.oDom.elPickBanner.classList.add('hidden');
      }
    },

    faHandleGlobePick: async function(nLat, nLng) {
      const oSel = oMMCC.oSightings.oSelected;
      oMMCC.oGlobe.fSetPickingMode(false);
      if (!oSel || !oSel.folderName) return;
      await oMMCC.oSightings.faSaveLocation({
        folderName: oSel.folderName,
        lat: Number(nLat.toFixed(5)),
        lng: Number(nLng.toFixed(5)),
        coordSource: 'UI Globe Click'
      });
    },

    fInit: function() {
      const elGlobe = oMMCC.oDom.elGlobe;
      let oInst = null;
      try {
        oInst = new Globe(elGlobe);
        if (typeof oInst === 'function' && !elGlobe.children.length) oInst = oInst(elGlobe);
      } catch (oErr) {
        oInst = Globe()(elGlobe);
      }

      const fAnyLeftClick = function(oA, oB, oC) {
        if (!oMMCC.oState.bPickingLocation) return;
        const oHit = oMMCC.oGlobe.fExtractCoords(oA, oB, oC);
        if (oHit) oMMCC.oGlobe.faHandleGlobePick(oHit.lat, oHit.lng);
      };
      const fAnyRightClick = function(oA, oB, oC) {
        const oHit = oMMCC.oGlobe.fExtractCoords(oA, oB, oC);
        if (!oHit) return;
        if (oMMCC.oState.bPickingLocation) {
          oMMCC.oGlobe.faHandleGlobePick(oHit.lat, oHit.lng);
          return;
        }
        oMMCC.oUI.fOpenCreateModal(oHit.lat, oHit.lng);
      };

      oMMCC.oGlobe.oWorld = oInst
        .globeImageUrl('./vendor/earth-night.jpg')
        .bumpImageUrl('./vendor/earth-topology.png')
        .backgroundImageUrl('./vendor/night-sky.png')
        .atmosphereColor('#a855f7')
        .atmosphereAltitude(0.18)
        .pointLat('lat')
        .pointLng('lng')
        .pointColor(function(oD) { return oMMCC.oConfig.oCatColors[oD.category] || '#a855f7'; })
        .pointAltitude(function(oD) {
          return oMMCC.oGlobe.fGetPillarAltitude(oD);
        })
        .pointRadius(function(oD) {
          return oMMCC.oGlobe.fGetPillarRadius(oD);
        })
        .pointLabel(function(oD) {
          const sFiles = (oD.files && oD.files.length) ? (' • [' + oD.files.length + ' file(s)]') : '';
          const nCred = oMMCC.oGlobe.fGetCredibilityTier(oD);
          return '<div class=globe-tip><b>'
            + oMMCC.oUI.fEscHtml(oD.title) + '</b><br><span class=gt-reg>'
            + oMMCC.oUI.fEscHtml(oD.region) + '</span>' + sFiles + ' • Credibility: ' + nCred + '/5 • Tamper: ' + oD.tamperScore + '%</div>';
        })
        .onPointClick(function(oD) {
          if (oMMCC.oState.bPickingLocation) {
            oMMCC.oGlobe.faHandleGlobePick(oD.lat, oD.lng);
            return;
          }
          oMMCC.oSightings.fSelect(oD, true);
        })
        .ringsData([])
        .ringColor(function(oD) {
          return function(nT) {
            const sHex = oMMCC.oConfig.oCatColors[oD.category] || '#a855f7';
            const nR = parseInt(sHex.slice(1, 3), 16);
            const nG = parseInt(sHex.slice(3, 5), 16);
            const nB = parseInt(sHex.slice(5, 7), 16);
            return 'rgba(' + nR + ',' + nG + ',' + nB + ',' + Math.max(0, 1 - nT).toFixed(3) + ')';
          };
        })
        .ringMaxRadius(3.8)
        .ringPropagationSpeed(1.6)
        .ringRepeatPeriod(950)
        .arcColor('color')
        .arcLabel(function(oA) { return '<div class=globe-tip><b>' + oMMCC.oUI.fEscHtml(oA.waveName) + '</b><br><span class=gt-reg>' + oMMCC.oUI.fEscHtml(oA.fromTitle) + ' &rarr; ' + oMMCC.oUI.fEscHtml(oA.toTitle) + '</span><br>' + oA.distKm.toFixed(1) + ' km @ ' + Math.round(oA.bearingDeg) + '&deg; (' + oA.cardinal + ') • &Delta;t ' + oMMCC.oWaves.fFormatDeltaHours(oA.deltaHours) + '<br><b>' + oMMCC.oWaves.fFormatSpeedLabel(oA.speedKmh, oA.mach) + '</b></div>'; })
        .arcDashLength(0.45)
        .arcDashGap(0.2)
        .arcDashAnimateTime(2200)
        .arcStroke(0.65)
        .onGlobeClick(fAnyLeftClick)
        .onGlobeRightClick(fAnyRightClick);

      if (typeof oMMCC.oGlobe.oWorld.onPolygonClick === 'function') {
        oMMCC.oGlobe.oWorld.onPolygonClick(fAnyLeftClick);
      }
      if (typeof oMMCC.oGlobe.oWorld.onPolygonRightClick === 'function') {
        oMMCC.oGlobe.oWorld.onPolygonRightClick(fAnyRightClick);
      }

      oMMCC.oGlobe.oWorld.pointOfView({ lat: 39.5, lng: -88.0, altitude: 2.05 }, 0);
      window.addEventListener('resize', function() {
        oMMCC.oGlobe.oWorld.width(window.innerWidth);
        oMMCC.oGlobe.oWorld.height(window.innerHeight); /*RESIZE_OFFSET*/ oMMCC.oGlobe.fSyncViewOffset();
      });

      fetch('./vendor/countries.geojson').then(function(oR) { return oR.json(); }).then(function(oGeo) {
        const aPolys = oGeo.features.filter(function(oF) { return oF.properties.ISO_A2 !== 'AQ'; });
        oMMCC.oGlobe.oWorld.polygonsData(aPolys)
          .polygonCapColor(function() { return 'rgba(168,85,247,0.03)'; })
          .polygonSideColor(function() { return 'rgba(6,182,212,0.05)'; })
          .polygonStrokeColor(function() { return 'rgba(168,85,247,0.28)'; })
          .polygonAltitude(0.004); /*POLY_SKIN_SYNC*/ if (oMMCC.oState.sSkin === 'light') oMMCC.oGlobe.faApplySkin('light');
      }).catch(function() {});
    },

    fUpdateLayers: function(aPlotted) {
      oMMCC.oGlobe.oWorld.pointsData(aPlotted);
      oMMCC.oGlobe.oWorld.ringsData(aPlotted.slice(0, 28));
      oMMCC.oGlobe.oWorld.arcsData(oMMCC.oWaves.fBuildCorridorArcs(aPlotted));
    },

    oViewportBox: null,

    fSyncViewOffset: function() {
      const oW = oMMCC.oGlobe.oWorld;
      if (!oW || typeof oW.camera !== 'function') return;
      const oCam = oW.camera();
      if (!oCam || typeof oCam.setViewOffset !== 'function') return;
      const nW = window.innerWidth || 1280;
      const nH = window.innerHeight || 720;
      const elDrawer = oMMCC.oDom.elDrawer;
      const bDrawerOpen = Boolean(elDrawer && !elDrawer.classList.contains('hidden'));
      if (document.body) document.body.classList.toggle('drawer-open', bDrawerOpen);
      if (oMMCC.oState.bViewportFullscreen) {
        oCam.zoom = 1;
        if (typeof oCam.clearViewOffset === 'function') oCam.clearViewOffset();
        else oCam.updateProjectionMatrix();
        return;
      }
      const elTop = document.querySelector('.topbar');
      const elRail = document.querySelector('.left-rail');
      let nLeftEdge = 0, nRightEdge = nW, nTopEdge = 0, nBottomEdge = nH;
      if (elTop) {
        const sTopDisp = window.getComputedStyle(elTop).display;
        if (sTopDisp !== 'none') {
          const rTop = elTop.getBoundingClientRect();
          if (rTop.height > 0 && rTop.bottom > 0 && rTop.top < nH * 0.45) nTopEdge = Math.max(0, rTop.bottom);
        }
      }
      if (elRail) {
        const sRailDisp = window.getComputedStyle(elRail).display;
        if (sRailDisp !== 'none') {
          const rRail = elRail.getBoundingClientRect();
          if (rRail.width > 0 && rRail.height > 0) {
            const bBottomDocked = (rRail.width >= nW * 0.65) || (rRail.top > nH * 0.45);
            if (bBottomDocked) {
              if (!bDrawerOpen) nBottomEdge = Math.min(nBottomEdge, rRail.top);
            } else {
              nLeftEdge = Math.max(nLeftEdge, rRail.right);
            }
          }
        }
      }
      if (bDrawerOpen && elDrawer) {
        const rDrw = elDrawer.getBoundingClientRect();
        if (rDrw.width > 0 && rDrw.height > 0) {
          const bBottomSheet = (rDrw.width >= nW * 0.72) && (rDrw.top > 40);
          const bRightPanel = !bBottomSheet && (rDrw.left > nLeftEdge + 110);
          if (bBottomSheet) {
            nBottomEdge = Math.min(nBottomEdge, rDrw.top);
          } else if (bRightPanel) {
            nRightEdge = Math.min(nRightEdge, rDrw.left);
          }
        }
      }
      const nBoxW = Math.max(140, nRightEdge - nLeftEdge);
      const nBoxH = Math.max(140, nBottomEdge - nTopEdge);
      const nCenterX = nLeftEdge + (nBoxW / 2);
      const nCenterY = nTopEdge + (nBoxH / 2);
      oMMCC.oGlobe.oViewportBox = { left: nLeftEdge, right: nRightEdge, top: nTopEdge, bottom: nBottomEdge, width: nBoxW, height: nBoxH, cx: nCenterX, cy: nCenterY };
      const nBaseGlobePx = nH * 0.78;
      const nTargetGlobePx = Math.min(nBoxW, nBoxH) * 0.86;
      oCam.zoom = Math.max(0.38, Math.min(1.04, nTargetGlobePx / Math.max(1, nBaseGlobePx)));
      const nOffX = Math.round((nW / 2) - nCenterX);
      const nOffY = Math.round((nH / 2) - nCenterY);
      oCam.setViewOffset(nW, nH, nOffX, nOffY, nW, nH);
    },

    fFlyTo: function(nLat, nLng, nAlt) {
      oMMCC.oGlobe.oWorld.pointOfView({ lat: nLat, lng: nLng, altitude: nAlt || 1.35 }, 1100);
    }
  },

  oEvidence: {
    fSanitizeDocxHtml: function(sRawHtml) {
      const oParser = new DOMParser();
      const oDoc = oParser.parseFromString(String(sRawHtml || ''), 'text/html');
      oDoc.querySelectorAll('script,iframe,object,embed,link,meta,style,form').forEach(function(elBad) { elBad.remove(); });
      oDoc.querySelectorAll('*').forEach(function(elNode) {
        for (const oAttr of Array.from(elNode.attributes)) {
          const sName = oAttr.name.toLowerCase();
          const sVal = String(oAttr.value || '').trim().toLowerCase();
          if (sName.startsWith('on')) elNode.removeAttribute(oAttr.name);
          else if ((sName === 'href' || sName === 'src') && (sVal.startsWith('javascript:') || sVal.startsWith('vbscript:'))) {
            elNode.removeAttribute(oAttr.name);
          }
        }
        if (elNode.tagName === 'A') {
          elNode.setAttribute('target', '_blank');
          elNode.setAttribute('rel', 'noopener noreferrer');
        }
      });
      return oDoc.body.innerHTML;
    },

    faRenderDocxBuffer: async function(oArrayBuf, sLabel) {
      const d = oMMCC.oDom;
      oMMCC.oViewport.fClearStage();
      oMMCC.oState.sMediaMode = 'docx';
      d.elDocx.style.display = 'block';
      d.elDocx.textContent = 'Rendering ' + (sLabel || 'DOCX') + '...';
      oMMCC.oViewport.fUpdateHud();
      if (!window.mammoth || typeof window.mammoth.convertToHtml !== 'function') {
        d.elDocx.textContent = 'mammoth.js not loaded in /vendor/mammoth.browser.min.js';
        return;
      }
      try {
        const oResult = await window.mammoth.convertToHtml({ arrayBuffer: oArrayBuf });
        const sSafe = oMMCC.oEvidence.fSanitizeDocxHtml(oResult.value || '');
        d.elDocx.innerHTML = sSafe || '<p style="opacity:0.7">(Empty .docx document)</p>';
        d.elDocx.scrollTop = 0;
      } catch (oErr) {
        d.elDocx.textContent = 'DOCX parse error: ' + oErr.message;
      }
    },

    fRenderLocker: function(oItem) {
      const d = oMMCC.oDom;
      d.elEvList.textContent = '';
      const aFiles = (oItem && oItem.files) ? oItem.files : [];
      d.elEvTitle.textContent = 'CASE FOLDER EVIDENCE (' + aFiles.length + ')';

      if (oItem && oItem.folderName) {
        d.elEvPath.textContent = 'sightings/' + oItem.folderName + '/';
        d.elEvUploadWrap.style.display = 'inline-block';
      } else {
        d.elEvPath.textContent = 'Live stream item (not a local sightings/ folder)';
        d.elEvUploadWrap.style.display = 'none';
      }

      if (!aFiles.length) {
        const elEmpty = document.createElement('div');
        elEmpty.className = 'ev-empty';
        elEmpty.textContent = (oItem && oItem.folderName)
          ? 'No media files in folder yet — drop PDF, video, audio, or photos here or in Explorer.'
          : 'No local files attached.';
        d.elEvList.appendChild(elEmpty);
        return;
      }

      for (const oFile of aFiles) {
        const elChip = document.createElement('div');
        elChip.className = 'ev-chip' + (oMMCC.oState.sActiveFileUrl === oFile.url ? ' active' : '');
        elChip.title = oFile.name + ' (' + oMMCC.oUI.fFormatBytes(oFile.size) + ')';

        const elKind = document.createElement('span');
        elKind.className = 'ev-kind';
        elKind.textContent = oMMCC.oConfig.oKindBadges[oFile.kind] || 'FILE';

        const elName = document.createElement('span');
        elName.className = 'ev-name';
        elName.textContent = oFile.name;

        const elLink = document.createElement('a');
        elLink.className = 'ev-ext-link';
        elLink.href = oFile.url;
        elLink.target = '_blank';
        elLink.title = 'Open raw file in new tab';
        elLink.textContent = '[raw]';

        elChip.appendChild(elKind);
        elChip.appendChild(elName);
        elChip.appendChild(elLink);
        elChip.onclick = function(oEv) {
          if (oEv.target.tagName === 'A') return;
          oMMCC.oEvidence.faOpenFile(oFile);
        };
        d.elEvList.appendChild(elChip);
      }
    },

    faStepFile: async function(nDelta) {
        const oSel = oMMCC.oSightings.oSelected;
        const aFiles = (oSel && Array.isArray(oSel.files)) ? oSel.files : [];
        if (aFiles.length < 2) return;
        let nCur = aFiles.findIndex(function(oF) { return oF.url === oMMCC.oState.sActiveFileUrl; });
        if (nCur === -1) nCur = 0;
        const nNext = ((nCur + nDelta) % aFiles.length + aFiles.length) % aFiles.length;
        await oMMCC.oEvidence.faOpenFile(aFiles[nNext]);
      },

    faOpenFile: async function(oFile) {
      if (!oFile) return;
      const d = oMMCC.oDom;
      oMMCC.oState.sActiveFileUrl = oFile.url;
      oMMCC.oState.nZoom = 1;
      oMMCC.oState.nPanX = 0;
      oMMCC.oState.nPanY = 0;
      oMMCC.oEvidence.fRenderLocker(oMMCC.oSightings.oSelected);

      if (oFile.kind === 'audio') {
        d.elAudioDeck.classList.remove('hidden');
        d.elAudioLbl.textContent = 'AUDIO: ' + oFile.name + ' (' + oMMCC.oUI.fFormatBytes(oFile.size) + ')';
        d.elAudioLink.href = oFile.url;
        d.elAudio.src = oFile.url;
        d.elAudio.playbackRate = Number(d.elSpeedSelect.value);
        d.elAudio.play().catch(function() {});
        oMMCC.oAudio.fStartSpectrogram(oFile.name);
        return;
      }

      /*PAUSE_NON_AUDIO*/ d.elAudio.pause(); d.elAudioDeck.classList.add('hidden');
      if (oFile.kind === 'video') {
        oMMCC.oViewport.fClearStage();
        oMMCC.oState.sMediaMode = 'video';
        d.elVideo.style.display = 'block';
        d.elVideo.src = oFile.url;
        d.elVideo.playbackRate = Number(d.elSpeedSelect.value);
        d.elVideo.pause(); d.elVideo.onloadeddata = function() { if (d.elVideo.paused && d.elVideo.currentTime === 0) { try { d.elVideo.currentTime = 0.001; } catch (oE) {} } oMMCC.oViewport.fUpdateHud(); };
      } else if (oFile.kind === 'image') {
        oMMCC.oViewport.fClearStage();
        oMMCC.oState.sMediaMode = 'img';
        d.elImg.style.display = 'block';
        d.elImg.onload = function() {
          if (d.elFilterSelect.value === 'ela') oMMCC.oViewport.fRunEla(d.elImg);
        };
        d.elImg.src = oFile.url;
      } else if (oFile.kind === 'pdf') {
        oMMCC.oViewport.fClearStage();
        oMMCC.oState.sMediaMode = 'pdf';
        d.elPdf.style.display = 'block';
        d.elPdf.src = oFile.url;
      } else if (oFile.kind === 'docx') {
        try {
          const oResDocx = await fetch(oFile.url);
          const oBufDocx = await oResDocx.arrayBuffer();
          await oMMCC.oEvidence.faRenderDocxBuffer(oBufDocx, oFile.name);
        } catch (oErr) {}
        return;
      } else if (oFile.kind === 'text') {
        oMMCC.oViewport.fClearStage();
        oMMCC.oState.sMediaMode = 'note';
        d.elNote.style.display = 'block';
        /*NOTE_EARLY_HUD*/ oMMCC.oViewport.fUpdateHud();
        d.elNote.textContent = 'Loading ' + oFile.name + '...';
        try {
          const oRes = await fetch(oFile.url);
          d.elNote.textContent = await oRes.text();
        } catch (oErr) {
          d.elNote.textContent = 'Unable to read text note.';
        }
      } else {
        window.open(oFile.url, '_blank');
        return;
      }
      oMMCC.oViewport.fUpdateHud();
    },

    faUploadFiles: async function(sFolderName, oFileList) {
      if (!sFolderName || !oFileList || !oFileList.length) return;
      const d = oMMCC.oDom;
      d.elEvTitle.textContent = 'SAVING ' + oFileList.length + ' FILE(S)...';
      let oLatestEntry = null;
      for (const oFile of Array.from(oFileList)) {
        const oRes = await fetch('/api/sightings/upload', {
          method: 'POST',
          headers: {
            'x-sighting-folder': encodeURIComponent(sFolderName),
            'x-file-name': encodeURIComponent(oFile.name)
          },
          body: oFile
        });
        const oJson = await oRes.json();
        if (oJson && oJson.entry) oLatestEntry = oJson.entry;
      }
      await oMMCC.oSightings.faRefresh(false);
      if (oLatestEntry) {
        const oHit = oMMCC.oSightings.aAll.find(function(oS) { return oS.folderName === sFolderName; }) || oLatestEntry;
        oMMCC.oSightings.fSelect(oHit, false);
      }
    },

    fInspectTempFile: function(oFile) {
      const d = oMMCC.oDom;
      const sBlobUrl = URL.createObjectURL(oFile);
      const sLowName = oFile.name.toLowerCase();
      const bAudioExt = oMMCC.oConfig.aAudioExts.some(function(sE) { return sLowName.endsWith(sE); });
      oMMCC.oState.nZoom = 1;
      oMMCC.oState.nPanX = 0;
      oMMCC.oState.nPanY = 0;

      if (oFile.type.startsWith('audio/') || bAudioExt) {
        d.elAudioDeck.classList.remove('hidden');
        d.elAudioLbl.textContent = 'AUDIO: ' + oFile.name;
        d.elAudioLink.href = sBlobUrl;
        d.elAudio.src = sBlobUrl;
        d.elAudio.play().catch(function() {});
        oMMCC.oAudio.fStartSpectrogram(oFile.name);
        return;
      }
      if (sLowName.endsWith('.docx')) {
        oFile.arrayBuffer().then(function(oBuf) { oMMCC.oEvidence.faRenderDocxBuffer(oBuf, oFile.name); });
        return;
      }
      if (oFile.type === 'application/pdf' || sLowName.endsWith('.pdf')) {
        oMMCC.oViewport.fClearStage();
        oMMCC.oState.sMediaMode = 'pdf';
        d.elPdf.style.display = 'block';
        d.elPdf.src = sBlobUrl;
        oMMCC.oViewport.fUpdateHud();
        return;
      }
      if (oFile.type.startsWith('video/')) {
        oMMCC.oViewport.fClearStage();
        oMMCC.oState.sMediaMode = 'video';
        d.elVideo.style.display = 'block';
        d.elVideo.src = sBlobUrl;
        d.elVideo.playbackRate = Number(d.elSpeedSelect.value);
        d.elVideo.pause(); d.elVideo.onloadeddata = function() { if (d.elVideo.paused && d.elVideo.currentTime === 0) { try { d.elVideo.currentTime = 0.001; } catch (oE) {} } oMMCC.oViewport.fUpdateHud(); };
      } else if (oFile.type.startsWith('image/')) {
        oMMCC.oViewport.fClearStage();
        oMMCC.oState.sMediaMode = 'img';
        d.elImg.style.display = 'block';
        d.elImg.onload = function() {
          if (d.elFilterSelect.value === 'ela') oMMCC.oViewport.fRunEla(d.elImg);
        };
        d.elImg.src = sBlobUrl;
      } else {
        oMMCC.oViewport.fClearStage();
        oMMCC.oState.sMediaMode = 'note';
        d.elNote.style.display = 'block';
        oFile.text().then(function(sTxt) { d.elNote.textContent = sTxt; });
      }
      oMMCC.oViewport.fUpdateHud();
    }
  },

  oAudio: {
    oAudioCtx: null,
    oAnalyser: null,
    bConnected: false,

    fStartSpectrogram: function(sLabel) { return oMMCC.oWaterfall.fStart(sLabel); }
  },

  oViewport: {
    sLastTicksKey: '',
    nNvgGainIdx: 1,
    sLastNvgSig: '',
    aNvgGains: [
      { label: '4x', shortLabel: '4X', k: 6, gamma: 0.68, toe: 0.011 },
      { label: '10x', shortLabel: '10X', k: 18, gamma: 0.55, toe: 0.009 },
      { label: '20x', shortLabel: '20X', k: 38, gamma: 0.45, toe: 0.0065 },
      { label: '35x MAX', shortLabel: '35X', k: 75, gamma: 0.37, toe: 0.0038 }
    ],
    fIsNvgFilter: function(sFlt) { return sFlt === 'nvg'; },
    fGetNvgGainPreset: function() {
      const vp = oMMCC.oViewport;
      return vp.aNvgGains[vp.nNvgGainIdx] || vp.aNvgGains[1];
    },
    fEvalNvgChannel: function(nU, sMode, oG) {
      if (nU <= 0) return [0, 0, 0];
      const nClamped = Math.min(1, nU);
      const nU2 = nClamped * nClamped;
      const nT2 = oG.toe * oG.toe;
      const nToeW = nU2 / (nU2 + nT2);
      const nAuto = (nClamped * oG.k) / (1 + nClamped * (oG.k - 1));
      const nL = Math.min(1, nToeW * Math.pow(nAuto, oG.gamma));
      return [
        Math.min(1, 0.16 * nL + 0.72 * Math.pow(nL, 2.3)),
        Math.min(1, Math.pow(nL, 0.90) * 1.04),
        Math.min(1, 0.24 * nL + 0.66 * Math.pow(nL, 2.05))
      ];
    },
    fSyncNvgSvgFilter: function(sMode) {
      const vp = oMMCC.oViewport;
      const oG = vp.fGetNvgGainPreset();
      const sSig = sMode + ':' + vp.nNvgGainIdx;
      if (vp.sLastNvgSig === sSig) return;
      const elR = document.getElementById('mnxNvgFuncR');
      const elG = document.getElementById('mnxNvgFuncG');
      const elB = document.getElementById('mnxNvgFuncB');
      if (!elR || !elG || !elB) return;
      const aR = [], aG = [], aB = [];
      const nSteps = 128;
      for (let i = 0; i <= nSteps; i++) {
        const aRgb = vp.fEvalNvgChannel(i / nSteps, sMode, oG);
        aR.push(aRgb[0].toFixed(4));
        aG.push(aRgb[1].toFixed(4));
        aB.push(aRgb[2].toFixed(4));
      }
      elR.setAttribute('tableValues', aR.join(' '));
      elG.setAttribute('tableValues', aG.join(' '));
      elB.setAttribute('tableValues', aB.join(' '));
      vp.sLastNvgSig = sSig;
    },
    fApplyNvgToCanvas: function(oCtx, nW, nH, sMode) {
      const vp = oMMCC.oViewport;
      const oG = vp.fGetNvgGainPreset();
      const aLutR = new Uint8ClampedArray(256), aLutG = new Uint8ClampedArray(256), aLutB = new Uint8ClampedArray(256);
      for (let i = 0; i < 256; i++) {
        const aRgb = vp.fEvalNvgChannel(i / 255, sMode, oG);
        aLutR[i] = Math.round(aRgb[0] * 255);
        aLutG[i] = Math.round(aRgb[1] * 255);
        aLutB[i] = Math.round(aRgb[2] * 255);
      }
      const oImg = oCtx.getImageData(0, 0, nW, nH);
      const aD = oImg.data;
      for (let p = 0; p < aD.length; p += 4) {
        const nPhot = Math.min(255, Math.round(0.52 * aD[p] + 0.56 * aD[p + 1] + 0.52 * aD[p + 2]));
        aD[p] = aLutR[nPhot];
        aD[p + 1] = aLutG[nPhot];
        aD[p + 2] = aLutB[nPhot];
      }
      oCtx.putImageData(oImg, 0, 0);
    },
    fCycleNvgGain: function() {
      const vp = oMMCC.oViewport;
      vp.nNvgGainIdx = (vp.nNvgGainIdx + 1) % vp.aNvgGains.length;
      vp.sLastNvgSig = '';
      vp.fUpdateHud();
    },
    fGetActiveFileName: function() {
      const oSel = oMMCC.oSightings.oSelected;
      if (!oSel || !Array.isArray(oSel.files)) return '';
      const oHit = oSel.files.find(function(oF) { return oF.url === oMMCC.oState.sActiveFileUrl; });
      return oHit ? oHit.name : '';
    },
    fGetRelevantBookmarks: function() {
      const oSel = oMMCC.oSightings.oSelected;
      if (!oSel || !Array.isArray(oSel.bookmarks)) return [];
      const sAct = oMMCC.oViewport.fGetActiveFileName();
      return oSel.bookmarks.filter(function(oB) { return !oB.sourceFile || !sAct || oB.sourceFile === sAct; });
    },
    fRenderBookmarkTicks: function(nDur) {
      const d = oMMCC.oDom;
      if (!d.elSeekTicks) return;
      const aBms = (oMMCC.oState.sMediaMode === 'video' && nDur > 0) ? oMMCC.oViewport.fGetRelevantBookmarks() : [];
      const sKey = nDur.toFixed(2) + '|' + aBms.map(function(b) { return b.id + ':' + b.timeSec; }).join(',');
      if (sKey === oMMCC.oViewport.sLastTicksKey) return;
      oMMCC.oViewport.sLastTicksKey = sKey;
      d.elSeekTicks.textContent = '';
      for (const oBm of aBms) {
        const nPct = Math.min(100, Math.max(0, ((Number(oBm.timeSec) || 0) / nDur) * 100));
        const elT = document.createElement('div');
        elT.className = 'seek-tick';
        elT.style.left = nPct.toFixed(3) + '%';
        elT.title = '📌 F' + oBm.frame + ' (' + oBm.filter + ') — Click to seek • Shift+Click for PNG';
        elT.onclick = function(oEv) {
          oEv.stopPropagation();
          if (oEv.shiftKey && oBm.snapUrl) { window.open(oBm.snapUrl, '_blank'); return; }
          d.elVideo.pause();
          d.elVideo.currentTime = Number(oBm.timeSec) || 0;
          oMMCC.oViewport.fSyncSeekBar();
        };
        d.elSeekTicks.appendChild(elT);
      }
    },
    fRenderBookmarkStrip: function() {
      const d = oMMCC.oDom;
      if (!d.elBookmarkStrip) return;
      const aBms = (oMMCC.oState.sMediaMode === 'video') ? oMMCC.oViewport.fGetRelevantBookmarks() : [];
      d.elBookmarkStrip.textContent = '';
      d.elBookmarkStrip.classList.toggle('hidden', !aBms.length);
      for (const oBm of aBms) {
        const elP = document.createElement('div');
        elP.className = 'bm-pill';
        const elLbl = document.createElement('span');
        elLbl.textContent = '📌 F' + oBm.frame + ' [' + oBm.filter + ']';
        elLbl.onclick = function() { d.elVideo.pause(); d.elVideo.currentTime = Number(oBm.timeSec) || 0; oMMCC.oViewport.fSyncSeekBar(); };
        elP.appendChild(elLbl);
        if (oBm.snapUrl) {
          const elA = document.createElement('a');
          elA.className = 'bm-png'; elA.href = oBm.snapUrl; elA.target = '_blank'; elA.textContent = '[png]';
          elA.onclick = function(e) { e.stopPropagation(); };
          elP.appendChild(elA);
        }
        const elX = document.createElement('span');
        elX.className = 'bm-del'; elX.textContent = '×';
        elX.onclick = async function(e) {
          e.stopPropagation();
          const oSel = oMMCC.oSightings.oSelected;
          if (!oSel || !oSel.folderName) return;
          const oR = await fetch('/api/sightings/bookmark', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ folderName: oSel.folderName, action: 'delete', bookmarkId: oBm.id }) });
          const oJ = await oR.json();
          if (oJ && oJ.entry) { Object.assign(oSel, oJ.entry); oMMCC.oViewport.sLastTicksKey = ''; oMMCC.oViewport.fSyncSeekBar(); oMMCC.oViewport.fRenderBookmarkStrip(); }
        };
        elP.appendChild(elX);
        d.elBookmarkStrip.appendChild(elP);
      }
    },
    faCaptureBookmark: async function() {
      const d = oMMCC.oDom, st = oMMCC.oState, oSel = oMMCC.oSightings.oSelected;
      if (st.sMediaMode !== 'video' && st.sMediaMode !== 'img') return;
      const sFlt = d.elFilterSelect.value || 'raw';
      const elSrc = (sFlt === 'ela') ? d.elCanvas : (st.sMediaMode === 'video' ? d.elVideo : d.elImg);
      const nSW = elSrc.videoWidth || elSrc.naturalWidth || elSrc.width || 1280;
      const nSH = elSrc.videoHeight || elSrc.naturalHeight || elSrc.height || 720;
      if (!nSW || !nSH) return;
      const nSc = Math.min(1, 1920 / Math.max(nSW, nSH));
      const nW = Math.max(32, Math.round(nSW * nSc)), nH = Math.max(32, Math.round(nSH * nSc));
      const elC = document.createElement('canvas'); elC.width = nW; elC.height = nH;
      const oCtx = elC.getContext('2d');
      const bNvgSnap = oMMCC.oViewport.fIsNvgFilter(sFlt);
      if (sFlt !== 'ela' && !bNvgSnap) { const sCf = window.getComputedStyle(elSrc).filter; if (sCf && sCf !== 'none') oCtx.filter = sCf; }
      oCtx.drawImage(elSrc, 0, 0, nW, nH); oCtx.filter = 'none';
      if (bNvgSnap) { try { oMMCC.oViewport.fApplyNvgToCanvas(oCtx, nW, nH, sFlt); } catch (oE) {} }
      const nT = (st.sMediaMode === 'video') ? (Number(d.elVideo.currentTime) || 0) : 0;
      const nF = (st.sMediaMode === 'video') ? Math.round(nT * (oMMCC.oViewport.nVideoFps || 30)) : 0;
      const nBarH = Math.max(24, Math.round(nH * 0.042));
      oCtx.fillStyle = 'rgba(4, 8, 22, 0.8)'; oCtx.fillRect(0, nH - nBarH, nW, nBarH);
      oCtx.fillStyle = '#22d3ee'; oCtx.font = 'bold ' + Math.max(11, Math.round(nBarH * 0.52)) + 'px Consolas, monospace';
      oCtx.fillText('MNX FORENSIC // ' + (oSel ? oSel.title : 'TEMP') + ' • ' + (st.sMediaMode === 'video' ? oMMCC.oViewport.fFormatSeekTime(nT, true) : 'STILL') + ' • ' + (oMMCC.oViewport.fIsNvgFilter(sFlt) ? ('NVG-' + oMMCC.oViewport.fGetNvgGainPreset().shortLabel) : sFlt.toUpperCase()), 12, nH - Math.round(nBarH * 0.3));
      const sPng = elC.toDataURL('image/png');
      if (!MMCC_IS_LOCAL || !oSel || !oSel.folderName) {
        const elDl = document.createElement('a'); elDl.href = sPng; elDl.download = 'mnx_snap_F' + nF + '.png'; elDl.click(); return;
      }
      const sOld = d.elBtnPinFrame.textContent;
      d.elBtnPinFrame.textContent = 'Saving...';
      try {
        const oR = await fetch('/api/sightings/bookmark', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ folderName: oSel.folderName, mediaMode: st.sMediaMode, sourceFile: oMMCC.oViewport.fGetActiveFileName(), timeSec: nT, frame: nF, filter: sFlt, imageBase64: sPng })
        });
        const oJ = await oR.json();
        if (oJ && oJ.ok && oJ.entry) {
          Object.assign(oSel, oJ.entry);
          oMMCC.oSightings.oById[oSel.id] = oSel;
          const oFp = await (await fetch('/api/fingerprint')).json();
          if (oFp && oFp.signature) st.sLastSignature = oFp.signature;
          oMMCC.oEvidence.fRenderLocker(oSel);
          oMMCC.oViewport.sLastTicksKey = '';
          oMMCC.oViewport.fSyncSeekBar();
          oMMCC.oViewport.fRenderBookmarkStrip();
          oMMCC.oUI.fRenderAll();
          d.elBtnPinFrame.textContent = st.sMediaMode === 'video' ? ('📌 Pinned F' + nF + '!') : '📌 Saved!';
        }
      } catch (oE) { d.elBtnPinFrame.textContent = 'Error'; }
      setTimeout(function() { d.elBtnPinFrame.textContent = sOld; }, 1500);
    },

    nSeekRafId: null,
    bIsScrubbing: false,
    nVideoFps: 30,

    fFormatSeekTime: function(nSec, bWithFrameLead) {
      const nFps = oMMCC.oViewport.nVideoFps || 30;
      const nSafe = (Number.isFinite(nSec) && nSec >= 0) ? nSec : 0;
      const nMins = Math.floor(nSafe / 60);
      const nRem = nSafe - (nMins * 60);
      const sMm = String(nMins).padStart(2, '0');
      const sSs = nRem.toFixed(2).padStart(5, '0');
      const nFrame = Math.round(nSafe * nFps);
      return bWithFrameLead
        ? (sMm + ':' + sSs + ' • F' + nFrame)
        : (sMm + ':' + sSs + ' (' + nFrame + 'f)');
    },

    fSyncSeekBar: function() {
      const d = oMMCC.oDom;
      const vp = oMMCC.oViewport;
      if (!d.elSeekSlider || !d.elVideo) return;
      const nDur = (Number.isFinite(d.elVideo.duration) && d.elVideo.duration > 0) ? d.elVideo.duration : 0;
      const nCur = Number.isFinite(d.elVideo.currentTime) ? d.elVideo.currentTime : 0;
      if (nDur > 0) {
        d.elSeekSlider.max = String(nDur);
        if (!vp.bIsScrubbing) {
          d.elSeekSlider.value = String(Math.min(nDur, Math.max(0, nCur)));
        }
        const nVal = Number(d.elSeekSlider.value) || 0;
        const nPct = Math.min(100, Math.max(0, (nVal / nDur) * 100));
        d.elSeekSlider.style.setProperty('--seek-pct', nPct.toFixed(2) + '%');
        d.elSeekTimeCur.textContent = vp.fFormatSeekTime(nVal, true);
        d.elSeekTimeDur.textContent = vp.fFormatSeekTime(nDur, false); vp.fRenderBookmarkTicks(nDur);
      } else {
        d.elSeekSlider.max = '1';
        d.elSeekSlider.value = '0';
        d.elSeekSlider.style.setProperty('--seek-pct', '0%');
        d.elSeekTimeCur.textContent = '00:00.00 • F0';
        d.elSeekTimeDur.textContent = '--:--.--'; vp.fRenderBookmarkTicks(0);
      }
    },

    fStartSeekTicker: function() {
      const d = oMMCC.oDom;
      const st = oMMCC.oState;
      const vp = oMMCC.oViewport;
      if (vp.nSeekRafId) cancelAnimationFrame(vp.nSeekRafId);
      function fTickSeek() {
        if (st.sMediaMode !== 'video') { vp.nSeekRafId = null; return; }
        vp.fSyncSeekBar();
        if (!d.elVideo.paused && !d.elVideo.ended) {
          vp.nSeekRafId = requestAnimationFrame(fTickSeek);
        } else {
          vp.nSeekRafId = null;
        }
      }
      vp.nSeekRafId = requestAnimationFrame(fTickSeek);
    },

    fStepVideoFrames: function(nFrames) {
      const d = oMMCC.oDom;
      const st = oMMCC.oState;
      const vp = oMMCC.oViewport;
      if (st.sMediaMode === 'video') {
        d.elVideo.pause();
        const nFps = vp.nVideoFps || 30;
        const nDur = (Number.isFinite(d.elVideo.duration) && d.elVideo.duration > 0) ? d.elVideo.duration : 999999;
        const nMaxT = Math.max(0, nDur - 0.001);
        const nNextT = Math.min(nMaxT, Math.max(0, d.elVideo.currentTime + (nFrames / nFps)));
        d.elVideo.currentTime = nNextT;
        vp.fSyncSeekBar();
        vp.fUpdateHud();
      } else {
        st.bSimPaused = true;
        st.nSimTime += (nFrames * 0.04);
      }
    },

    fIsPanZoomable: function() {
      const sMode = oMMCC.oState.sMediaMode;
      return sMode === 'video' || sMode === 'img' || sMode === 'sim' || sMode === 'audio';
    },

    fToggleFullscreen: function(bForceState) {
      const d = oMMCC.oDom;
      const st = oMMCC.oState;
      const bNext = (typeof bForceState === 'boolean') ? bForceState : !st.bViewportFullscreen;
      if (bNext === st.bViewportFullscreen) return;
      st.bViewportFullscreen = bNext;

      if (bNext) {
        st.nSavedDrawerScroll = d.elDrawer.scrollTop;
        d.elDrawer.classList.remove('hidden');
        document.body.classList.add('vp-fullscreen');
        d.elDrawer.scrollTop = 0;
        d.elBtnVpFull.textContent = '✕ Exit Full';
      } else {
        document.body.classList.remove('vp-fullscreen');
        d.elDrawer.scrollTop = st.nSavedDrawerScroll;
        d.elBtnVpFull.textContent = '⛶ Full'; /*FS_OFFSET*/ setTimeout(oMMCC.oGlobe.fSyncViewOffset, 30);
      }

      if (st.sMediaMode === 'sim' || st.sMediaMode === 'audio') {
        d.elCanvas.width = Math.max(480, d.elViewportWrap.clientWidth || 640);
        d.elCanvas.height = Math.max(320, d.elViewportWrap.clientHeight || 420);
      }
      oMMCC.oViewport.fUpdateHud();
    },

    fClearStage: function() {
      /*STOP_SEEK_RAF*/ if (oMMCC.oViewport.nSeekRafId) { cancelAnimationFrame(oMMCC.oViewport.nSeekRafId); oMMCC.oViewport.nSeekRafId = null; }
      oMMCC.oViewport.fStopVideoEla();
      const d = oMMCC.oDom;
      if (oMMCC.oState.nSimFrameId) {
        cancelAnimationFrame(oMMCC.oState.nSimFrameId);
        oMMCC.oState.nSimFrameId = null;
      }
      d.elVideo.pause();
      d.elVideo.style.display = 'none';
      d.elImg.style.display = 'none';
      d.elCanvas.style.display = 'none';
      d.elPdf.style.display = 'none';
      if (oMMCC.oState.sMediaMode === 'pdf') d.elPdf.removeAttribute('src');
      d.elNote.style.display = 'none';
      d.elNote.textContent = '';
      if (d.elDocx) { d.elDocx.style.display = 'none'; d.elDocx.innerHTML = ''; }
    },

    fSyncToolbar: function() {
        const d = oMMCC.oDom;
        const st = oMMCC.oState;
        if (!d.elMediaToolbar) return;
        const bIsVideo = (st.sMediaMode === 'video');
        const bHasOptics = (st.sMediaMode === 'video' || st.sMediaMode === 'img');
        const bIsFull = Boolean(st.bViewportFullscreen);

        d.elVideoControls.classList.toggle('hidden', !bIsVideo);
      if (d.elVideoSeekRow) { d.elVideoSeekRow.classList.toggle('hidden', !bIsVideo); if (bIsVideo) oMMCC.oViewport.fSyncSeekBar(); }
        d.elOpticalControls.classList.toggle('hidden', !bHasOptics);
        if (d.elBtnNvgGain) {
          const bShowGain = Boolean(bHasOptics && d.elFilterSelect && d.elFilterSelect.value === 'nvg');
          d.elBtnNvgGain.classList.toggle('hidden', !bShowGain);
          d.elBtnNvgGain.style.display = bShowGain ? '' : 'none';
          d.elBtnNvgGain.textContent = 'Gain: ' + oMMCC.oViewport.fGetNvgGainPreset().label;
        }
        d.elFsFileNav.classList.toggle('hidden', !bIsFull);

        const bHasActFile = Boolean(oMMCC.oSightings.oSelected && oMMCC.oSightings.oSelected.folderName && oMMCC.oViewport.fGetActiveFileName());
        if (d.elBtnActiveMeta) d.elBtnActiveMeta.classList.toggle('hidden', !bHasActFile);
        oMMCC.oViewport.fRenderBookmarkStrip();
        const bShowBar = bIsVideo || bHasOptics || bIsFull || bHasActFile;
        d.elMediaToolbar.classList.toggle('hidden', !bShowBar);

        if (bIsFull) {
          const oSel = oMMCC.oSightings.oSelected;
          const aFiles = (oSel && Array.isArray(oSel.files)) ? oSel.files : [];
          const nTotal = aFiles.length;
          if (nTotal === 0) {
            d.elFsFileInd.textContent = '0 files';
            d.elFsFileInd.title = '';
            d.elBtnPrevFile.disabled = true;
            d.elBtnNextFile.disabled = true;
          } else {
            let nIdx = aFiles.findIndex(function(oF) { return oF.url === st.sActiveFileUrl; });
            if (nIdx === -1) nIdx = 0;
            const oCurFile = aFiles[nIdx];
            d.elFsFileInd.textContent = (nIdx + 1) + ' / ' + nTotal + ' • ' + oCurFile.name;
            d.elFsFileInd.title = oCurFile.name;
            const bCanCycle = nTotal > 1;
            d.elBtnPrevFile.disabled = !bCanCycle;
            d.elBtnNextFile.disabled = !bCanCycle;
          }
        }
      },

    fUpdateHud: function() {
      const d = oMMCC.oDom;
      const st = oMMCC.oState;
      oMMCC.oViewport.fSyncToolbar();
      d.elHud.style.display = 'block';
      if (!oMMCC.oViewport.fIsPanZoomable()) {
        d.elViewportStage.style.transform = 'none';
        d.elViewportWrap.style.cursor = 'default';
        d.elViewportWrap.dataset.mode = st.sMediaMode;
        let sDocTitle = st.sMediaMode.toUpperCase() + ' VIEWER | SCROLL DOCUMENT';
        if ((st.sMediaMode === 'note' || st.sMediaMode === 'docx' || st.sMediaMode === 'pdf') && oMMCC.oSightings.oSelected && Array.isArray(oMMCC.oSightings.oSelected.files)) {
          const oAct = oMMCC.oSightings.oSelected.files.find(function(oF) { return oF.url === st.sActiveFileUrl; });
          if (oAct && oAct.name) sDocTitle = st.sMediaMode.toUpperCase() + ' // ' + oAct.name;
        }
        d.elHud.textContent = sDocTitle;
        return;
      }
      const sSpd = Number(d.elSpeedSelect.value).toFixed(2);
      const sFlt = d.elFilterSelect.value;
      /*MODE_TAG_PAN*/ d.elViewportWrap.dataset.mode = st.sMediaMode;
      d.elViewportWrap.style.cursor = 'grab';
      const bIsNvg = oMMCC.oViewport.fIsNvgFilter(sFlt);
      const sHudFlt = bIsNvg ? ('NVG ' + oMMCC.oViewport.fGetNvgGainPreset().shortLabel) : sFlt.toUpperCase();
      d.elHud.textContent = 'ZOOM ' + st.nZoom.toFixed(1) + 'x | SPD ' + sSpd + 'x | ' + sHudFlt + ' | ' + st.sMediaMode.toUpperCase();
      d.elViewportStage.style.transform = 'translate(' + st.nPanX + 'px,' + st.nPanY + 'px) scale(' + st.nZoom + ')';

      let sCss = 'none';
      if (bIsNvg) { oMMCC.oViewport.fSyncNvgSvgFilter(sFlt); sCss = 'url(#mnxNvgFilter)'; }
      else if (sFlt === 'edge') sCss = 'contrast(2.4) brightness(1.15) grayscale(0.8)';
      else if (sFlt === 'ns') sCss = 'invert(1) hue-rotate(180deg)';
      d.elVideo.style.filter = sCss;
      d.elImg.style.filter = sCss;
      d.elCanvas.style.filter = (sFlt === 'ela') ? 'none' : sCss;
      if (st.sMediaMode === 'video' && sFlt === 'ela' && !oMMCC.oViewport.nElaRafId) {
        oMMCC.oViewport.fStartVideoEla();
      }
    },

    fSetTamper: function(nScore, sVerdict) {
      const d = oMMCC.oDom;
      d.elTamperPct.textContent = nScore + '%';
      d.elTamperFill.style.width = Math.min(100, Math.max(2, nScore)) + '%';
      d.elTamperFill.style.background = nScore < 35 ? '#10b981' : (nScore < 60 ? '#f59e0b' : '#f43f5e');
      d.elVerdict.textContent = sVerdict;
    },

    elElaWork: null,
    oElaWorkCtx: null,
    nElaRafId: null,
    bElaBusy: false,
    nElaLastTime: -1,
    bElaLastPaused: null,
    nElaSmoothScore: null,

    fStopVideoEla: function() {
      const vp = oMMCC.oViewport;
      if (vp.nElaRafId) {
        cancelAnimationFrame(vp.nElaRafId);
        vp.nElaRafId = null;
      }
      vp.bElaBusy = false;
      vp.nElaLastTime = -1;
      vp.bElaLastPaused = null;
      vp.nElaSmoothScore = null;
    },

    fDecodeJpegBlob: function(oBlob) {
      if (typeof createImageBitmap === 'function') {
        return createImageBitmap(oBlob);
      }
      return new Promise(function(fRes, fRej) {
        const sUrl = URL.createObjectURL(oBlob);
        const elTmpImg = new Image();
        elTmpImg.onload = function() { URL.revokeObjectURL(sUrl); fRes(elTmpImg); };
        elTmpImg.onerror = function(oE) { URL.revokeObjectURL(sUrl); fRej(oE); };
        elTmpImg.src = sUrl;
      });
    },

    faRenderElaPass: async function(elSource, nMaxDim, sLabelPrefix, bSmoothScore) {
      const d = oMMCC.oDom;
      const vp = oMMCC.oViewport;
      if (vp.bElaBusy) return;
      const nSrcW = elSource.videoWidth || elSource.naturalWidth || 0;
      const nSrcH = elSource.videoHeight || elSource.naturalHeight || 0;
      if (!nSrcW || !nSrcH) return;

      vp.bElaBusy = true;
      try {
        const nScale = Math.min(1, (nMaxDim || 960) / Math.max(nSrcW, nSrcH));
        const nW = Math.max(16, Math.floor((nSrcW * nScale) / 8) * 8);
        const nH = Math.max(16, Math.floor((nSrcH * nScale) / 8) * 8);

        if (!vp.elElaWork) {
          vp.elElaWork = document.createElement('canvas');
          vp.oElaWorkCtx = vp.elElaWork.getContext('2d', { willReadFrequently: true });
        }
        if (vp.elElaWork.width !== nW || vp.elElaWork.height !== nH) {
          vp.elElaWork.width = nW;
          vp.elElaWork.height = nH;
        }

        vp.oElaWorkCtx.drawImage(elSource, 0, 0, nW, nH);
        const oOrig = vp.oElaWorkCtx.getImageData(0, 0, nW, nH);

        const oBlob = await new Promise(function(fRes) {
          vp.elElaWork.toBlob(fRes, 'image/jpeg', 0.75);
        });
        if (!oBlob) { vp.bElaBusy = false; return; }

        const oDecoded = await vp.fDecodeJpegBlob(oBlob);
        vp.oElaWorkCtx.drawImage(oDecoded, 0, 0, nW, nH);
        if (oDecoded && typeof oDecoded.close === 'function') oDecoded.close();

        if (d.elFilterSelect.value !== 'ela') { vp.bElaBusy = false; return; }

        const oComp = vp.oElaWorkCtx.getImageData(0, 0, nW, nH);
        if (d.elCanvas.width !== nW || d.elCanvas.height !== nH) {
          d.elCanvas.width = nW;
          d.elCanvas.height = nH;
        }
        const oOut = d.oCanvasCtx.createImageData(nW, nH);
        const aOrig = oOrig.data;
        const aComp = oComp.data;
        const aOut = oOut.data;
        let nHot = 0;

        for (let nI = 0; nI < aOrig.length; nI += 4) {
          const nDr = Math.abs(aOrig[nI] - aComp[nI]) * 14;
          const nDg = Math.abs(aOrig[nI + 1] - aComp[nI + 1]) * 14;
          const nDb = Math.abs(aOrig[nI + 2] - aComp[nI + 2]) * 14;
          if (nDr + nDg + nDb > 180) nHot++;
          aOut[nI] = nDr > 255 ? 255 : nDr;
          aOut[nI + 1] = nDg > 255 ? 255 : nDg;
          aOut[nI + 2] = nDb > 255 ? 255 : nDb;
          aOut[nI + 3] = 255;
        }

        d.elVideo.style.display = 'none';
        d.elImg.style.display = 'none';
        d.elCanvas.style.display = 'block';
        d.oCanvasCtx.putImageData(oOut, 0, 0);

        const nRawScore = Math.min(95, Math.max(8, Math.round((nHot / (nW * nH)) * 380)));
        let nFinalScore = nRawScore;
        if (bSmoothScore) {
          vp.nElaSmoothScore = (vp.nElaSmoothScore === null) ? nRawScore : Math.round(vp.nElaSmoothScore * 0.72 + nRawScore * 0.28);
          nFinalScore = vp.nElaSmoothScore;
        }
        oMMCC.oViewport.fSetTamper(nFinalScore, sLabelPrefix + ' (' + nW + 'x' + nH + ')');
      } catch (oErr) {}
      vp.bElaBusy = false;
    },

    fRunEla: function(elSource) {
      oMMCC.oViewport.faRenderElaPass(elSource, 1280, 'LIVE ELA PIXEL DELTA', false);
    },

    fStartVideoEla: function() {
      const d = oMMCC.oDom;
      const st = oMMCC.oState;
      const vp = oMMCC.oViewport;
      if (vp.nElaRafId) cancelAnimationFrame(vp.nElaRafId);
      vp.nElaLastTime = -1;
      vp.bElaLastPaused = null;

      function fTickVideoEla() {
        if (st.sMediaMode !== 'video' || d.elFilterSelect.value !== 'ela') {
          vp.fStopVideoEla();
          return;
        }
        vp.nElaRafId = requestAnimationFrame(fTickVideoEla);
        if (vp.bElaBusy || d.elVideo.readyState < 2 || !d.elVideo.videoWidth || d.elVideo.seeking) return;

        const nCurT = d.elVideo.currentTime;
        const bPaused = d.elVideo.paused;
        if (nCurT === vp.nElaLastTime && bPaused === vp.bElaLastPaused) return;

        vp.nElaLastTime = nCurT;
        vp.bElaLastPaused = bPaused;
        const nMaxDim = bPaused ? 1280 : 720;
        const sLbl = bPaused ? 'ELA FRAME LOCK' : 'LIVE ELA STREAM';
        vp.faRenderElaPass(d.elVideo, nMaxDim, sLbl, !bPaused);
      }
      vp.nElaRafId = requestAnimationFrame(fTickVideoEla);
    },

    fStartSimLoop: function(oItem) {
      const d = oMMCC.oDom;
      oMMCC.oViewport.fClearStage();
      oMMCC.oState.sMediaMode = 'sim';
      d.elCanvas.style.display = 'block';
      d.elCanvas.width = Math.max(480, d.elViewportWrap.clientWidth || 640);
      d.elCanvas.height = Math.max(320, d.elViewportWrap.clientHeight || 420);
      const nSeed = (Number(oItem.lat) || 40) * 13.7 + (Number(oItem.lng) || -76) * 7.3;

      function fRenderSimTick() {
        const nW = d.elCanvas.width;
        const nH = d.elCanvas.height;
        const oCtx = d.oCanvasCtx;
        if (!oMMCC.oState.bSimPaused) oMMCC.oState.nSimTime += 0.025 * Number(d.elSpeedSelect.value);
        const nT = oMMCC.oState.nSimTime;
        const nHorizonY = Math.round(nH * 0.78);
        const bLightSim = (oMMCC.oState.sSkin === 'light');
        oCtx.fillStyle = bLightSim ? '#f8fafc' : '#040816';
        oCtx.fillRect(0, 0, nW, nH);
        for (let nI = 0; nI < 75; nI++) {
          oCtx.fillStyle = bLightSim ? 'rgba(15,23,42,0.32)' : 'rgba(226,232,240,0.35)';
          const nSx = ((nI * 97 + Math.floor(nSeed * 10)) % nW + nW) % nW;
          const nSy = (nI * 53) % Math.max(60, nHorizonY - 20);
          oCtx.fillRect(nSx, nSy, 1.5, 1.5);
        }
        oCtx.fillStyle = bLightSim ? '#e2e8f0' : '#091224';
        oCtx.fillRect(0, nHorizonY, nW, nH - nHorizonY);
        const nOx = (nW * 0.5) + Math.sin(nT * 1.3) * (nW * 0.2) + Math.cos(nT * 3.1) * 18;
        const nOy = (nH * 0.42) + Math.cos(nT * 0.9) * (nH * 0.12);
        const oGrad = oCtx.createRadialGradient(nOx, nOy, 2, nOx, nOy, 28);
        oGrad.addColorStop(0, bLightSim ? '#0f172a' : '#fff');
        oGrad.addColorStop(0.35, oMMCC.oConfig.oCatColors[oItem.category] || '#a855f7');
        oGrad.addColorStop(1, 'rgba(168,85,247,0)');
        oCtx.fillStyle = oGrad;
        oCtx.beginPath(); oCtx.arc(nOx, nOy, 28, 0, Math.PI * 2); oCtx.fill();
        oCtx.strokeStyle = 'rgba(6,182,212,0.65)';
        oCtx.strokeRect(nOx - 26, nOy - 26, 52, 52);
        oCtx.fillStyle = bLightSim ? '#0e7490' : '#22d3ee';
        oCtx.font = '11px Consolas, monospace';
        oCtx.fillText('TARGET LOCK // DROP PDF, VIDEO, AUDIO, OR PHOTO INTO CASE FOLDER', 14, nH - 14);
        oMMCC.oState.nSimFrameId = requestAnimationFrame(fRenderSimTick);
      }
      fRenderSimTick();
    }
  },

  oUI: {
    fEscHtml: function(sText) {
      return String(sText == null ? '' : sText).split('&').join('&').split('<').join('<').split('>').join('>');
    },

    fFormatIncidentDate: function(oItem, bLong) {
      const sRaw = String((oItem && (oItem.ts || oItem.date)) || '').trim();
      if (!sRaw) return '';
      const sPrec = String((oItem && oItem.datePrecision) || '');
      const aMon = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      const mIso = sRaw.match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?/);
      if (sPrec === 'year' || /^\d{4}$/.test(sRaw)) {
        const sY = mIso ? mIso[1] : sRaw.slice(0, 4);
        return bLong ? ('Incident: ' + sY) : sY;
      }
      if (sPrec === 'month' || /^\d{4}-\d{2}$/.test(sRaw)) {
        if (mIso && mIso[2]) {
          const sLbl = (aMon[Math.max(0, Math.min(11, parseInt(mIso[2], 10) - 1))] || mIso[2]) + ' ' + mIso[1];
          return bLong ? ('Incident: ' + sLbl) : sLbl;
        }
      }
      if (sPrec === 'day' || /^\d{4}-\d{2}-\d{2}$/.test(sRaw)) {
        if (mIso && mIso[2] && mIso[3]) {
          const sShort = mIso[1] + '-' + mIso[2] + '-' + mIso[3];
          const sHuman = (aMon[Math.max(0, Math.min(11, parseInt(mIso[2], 10) - 1))] || mIso[2]) + ' ' + parseInt(mIso[3], 10) + ', ' + mIso[1];
          return bLong ? ('Incident: ' + sHuman) : sShort;
        }
      }
      return bLong ? (sRaw.replace('T', ' ').slice(0, 16) + ' UTC') : sRaw.slice(0, 10);
    },

    fFormatBytes: function(nBytes) {
      const nVal = Number(nBytes) || 0;
      if (nVal < 1024) return nVal + ' B';
      if (nVal < 1048576) return (nVal / 1024).toFixed(1) + ' KB';
      return (nVal / 1048576).toFixed(1) + ' MB';
    },

    fRenderAll: function() {
      const aFiltered = oMMCC.oSightings.fGetFiltered();
      const aPlotted = aFiltered.filter(function(oS) {
        return oS.hasCoords !== false && Number.isFinite(Number(oS.lat)) && Number.isFinite(Number(oS.lng));
      });
      oMMCC.oDom.elCountLbl.textContent = String(aFiltered.length);
      oMMCC.oGlobe.fUpdateLayers(aPlotted);

      const elList = oMMCC.oDom.elFeedList;
      elList.textContent = '';
      const oSel = oMMCC.oSightings.oSelected;

      /*EMPTY_BODY_HINT*/ if (!aFiltered.length) {
        const elEmpty = document.createElement('div');
        elEmpty.style.cssText = 'padding:14px 12px;border-radius:8px;border:1px dashed rgba(148,163,184,0.28);color:#94a3b8;font-size:12px;line-height:1.5;text-align:center;margin-top:6px;';
        const sB = String(oMMCC.oState.sActiveBody || 'EARTH').toUpperCase();
        const sBodyName = sB === 'SUN' ? 'the Sun' : (sB === 'MARS' ? 'Mars' : (sB === 'MOON' ? 'the Moon' : 'this filter'));
        elEmpty.textContent = 'No #ufo-sightings threads plotted on ' + sBodyName + ' yet. Post an anomaly in Discord #ufo-sightings to auto-pin it on the 3D globe.';
        elList.appendChild(elEmpty);
      }
      for (const oItem of aFiltered) {
        const elCard = document.createElement('div');
        elCard.className = 'feed-card' + (oSel && oSel.id === oItem.id ? ' selected' : '');

        const elTop = document.createElement('div');
        elTop.className = 'fc-top';

        const elCat = document.createElement('span');
        elCat.style.color = oMMCC.oConfig.oCatColors[oItem.category] || '#a855f7';
        elCat.textContent = '● ' + oItem.category;

        const elRight = document.createElement('span');
        elRight.textContent = oMMCC.oUI.fFormatIncidentDate(oItem, false);
        if (oItem.files && oItem.files.length) {
          const elBadge = document.createElement('span');
          elBadge.className = 'fc-badge';
          elBadge.textContent = oItem.files.length + 'f';
          elRight.appendChild(elBadge);
        }
        if (oItem.hasCoords === false) {
          const elUnp = document.createElement('span');
          elUnp.className = 'fc-unplotted';
          elUnp.textContent = 'UNPLOTTED';
          elRight.appendChild(elUnp);
        }

        elTop.appendChild(elCat);
        elTop.appendChild(elRight);

        const elTitle = document.createElement('div');
        elTitle.className = 'fc-title';
        elTitle.textContent = oItem.title;

        const elReg = document.createElement('div');
        elReg.className = 'fc-reg';
        elReg.textContent = oItem.region;

        elCard.appendChild(elTop);
        elCard.appendChild(elTitle);
        elCard.appendChild(elReg);
        elCard.onclick = function() { oMMCC.oSightings.fSelect(oItem, true); };
        elList.appendChild(elCard);
      }
    },

    fOpenCreateModal: function(nLat, nLng) {
      const d = oMMCC.oDom;
      oMMCC.oState.sModalEditFolder = '';
      d.elModalHeading.textContent = '+ Create Sighting Folder (sightings/<Name>/)';
      d.elModalTitleWrap.style.display = 'flex';
      d.elModalFilesWrap.style.display = 'flex';
      d.elBtnSavePin.textContent = 'Create Folder + Plot';
      d.elModalTitle.value = '';
      d.elModalGeoQuery.value = '';
      d.elModalRegion.value = '';
      d.elModalLat.value = (typeof nLat === 'number') ? nLat.toFixed(4) : '';
      d.elModalLng.value = (typeof nLng === 'number') ? nLng.toFixed(4) : '';
      d.elModalWave.value = '';
      d.elModalSummary.value = '';
      d.elPinModal.classList.remove('hidden');
    },

    fOpenEditLocationModal: function() {
      const oSel = oMMCC.oSightings.oSelected;
      if (!oSel || !oSel.folderName) return;
      const d = oMMCC.oDom;
      oMMCC.oState.sModalEditFolder = oSel.folderName;
      d.elModalHeading.textContent = 'Set / Edit Location: ' + oSel.title;
      d.elModalTitleWrap.style.display = 'none';
      d.elModalFilesWrap.style.display = 'none';
      d.elBtnSavePin.textContent = 'Save Location to Folder';
      d.elModalGeoQuery.value = '';
      d.elModalCat.value = oSel.category || 'UAP';
      d.elModalRegion.value = (oSel.hasCoords === false) ? '' : (oSel.region || '');
      d.elModalLat.value = (oSel.hasCoords === false) ? '' : Number(oSel.lat).toFixed(5);
      d.elModalLng.value = (oSel.hasCoords === false) ? '' : Number(oSel.lng).toFixed(5);
      d.elModalWave.value = oSel.waveId || '';
      d.elModalSummary.value = oSel.summary || '';
      d.elPinModal.classList.remove('hidden');
    },

    faRunGeoLookup: async function() {
      const d = oMMCC.oDom;
      const sQ = d.elModalGeoQuery.value.trim();
      if (!sQ) return;
      const sOrig = d.elBtnGeoLookup.textContent;
      d.elBtnGeoLookup.textContent = 'Searching...';
      try {
        const oRes = await fetch('/api/geocode?q=' + encodeURIComponent(sQ));
        const oJson = await oRes.json();
        if (oJson.ok && oJson.results && oJson.results.length) {
          const oTop = oJson.results[0];
          d.elModalLat.value = oTop.lat;
          d.elModalLng.value = oTop.lng;
          if (!d.elModalRegion.value.trim()) d.elModalRegion.value = oTop.region;
          d.elBtnGeoLookup.textContent = 'Found!';
        } else {
          d.elBtnGeoLookup.textContent = 'No Match';
        }
      } catch (oErr) {
        d.elBtnGeoLookup.textContent = 'Offline';
      }
      setTimeout(function() { d.elBtnGeoLookup.textContent = sOrig; }, 1600);
    },

    fBindEvents: function() {
      const d = oMMCC.oDom;
      const st = oMMCC.oState;

      d.elBtnPrevFile.onclick = function() { oMMCC.oEvidence.faStepFile(-1); };
      d.elBtnNextFile.onclick = function() { oMMCC.oEvidence.faStepFile(1); };

      d.elBtnVpFull.onclick = function(oEv) {
        oEv.stopPropagation();
        oMMCC.oViewport.fToggleFullscreen();
      };

      d.elBtnPickGlobe.onclick = function() {
        if (st.bViewportFullscreen) oMMCC.oViewport.fToggleFullscreen(false);
        oMMCC.oGlobe.fSetPickingMode(!st.bPickingLocation);
      };
      d.elBtnCancelPick.onclick = function() { oMMCC.oGlobe.fSetPickingMode(false); };
      d.elBtnEditLoc.onclick = function() { oMMCC.oUI.fOpenEditLocationModal(); };
      d.elBtnGeoLookup.onclick = function() { oMMCC.oUI.faRunGeoLookup(); };
      d.elModalGeoQuery.addEventListener('keydown', function(oEv) {
        if (oEv.key === 'Enter') { oEv.preventDefault(); oMMCC.oUI.faRunGeoLookup(); }
      });

      d.elSeekSlider.addEventListener('pointerdown', function() { oMMCC.oViewport.bIsScrubbing = true; });
      window.addEventListener('pointerup', function() {
        if (oMMCC.oViewport.bIsScrubbing) {
          oMMCC.oViewport.bIsScrubbing = false;
          d.elSeekSlider.blur();
          oMMCC.oViewport.fSyncSeekBar();
        }
      });
      d.elSeekSlider.addEventListener('input', function(oEv) {
        if (st.sMediaMode !== 'video') return;
        const nTarget = Number(oEv.target.value);
        if (Number.isFinite(nTarget)) {
          d.elVideo.currentTime = nTarget;
          oMMCC.oViewport.fSyncSeekBar();
        }
      });
      d.elSeekSlider.addEventListener('change', function() { d.elSeekSlider.blur(); });

      d.elVideo.addEventListener('loadedmetadata', function() { oMMCC.oViewport.fSyncSeekBar(); });
      d.elVideo.addEventListener('durationchange', function() { oMMCC.oViewport.fSyncSeekBar(); });
      d.elVideo.addEventListener('timeupdate', function() { oMMCC.oViewport.fSyncSeekBar(); });
      d.elVideo.addEventListener('seeked', function() { oMMCC.oViewport.fSyncSeekBar(); });
      d.elVideo.addEventListener('play', function() { oMMCC.oViewport.fStartSeekTicker(); });
      d.elVideo.addEventListener('pause', function() { oMMCC.oViewport.fSyncSeekBar(); });

      window.addEventListener('keydown', function(oEv) {
        const sTag = (oEv.target && oEv.target.tagName) ? oEv.target.tagName.toUpperCase() : '';
        const sInputType = (oEv.target && oEv.target.type) ? String(oEv.target.type).toLowerCase() : '';
        const bTyping = ((sTag === 'INPUT' && sInputType !== 'range' && sInputType !== 'file') || sTag === 'TEXTAREA' || sTag === 'SELECT');
        if (oEv.key === 'Escape') { if (d.elMetaModal && !d.elMetaModal.classList.contains('hidden')) { d.elMetaModal.classList.add('hidden'); return; }
          if (st.bViewportFullscreen) oMMCC.oViewport.fToggleFullscreen(false);
          else if (st.bPickingLocation) oMMCC.oGlobe.fSetPickingMode(false);
          else if (!d.elPinModal.classList.contains('hidden')) d.elPinModal.classList.add('hidden');
          return;
        }
        if (!bTyping && !d.elDrawer.classList.contains('hidden')) {
          if (st.sMediaMode === 'video' && (oEv.key === 'ArrowLeft' || oEv.key === 'ArrowRight')) {
            oEv.preventDefault();
            const nStep = (oEv.key === 'ArrowLeft' ? -1 : 1) * (oEv.shiftKey ? 10 : 1);
            oMMCC.oViewport.fStepVideoFrames(nStep);
            return;
          }
          if (oEv.key === ' ' && sTag !== 'BUTTON' && (st.sMediaMode === 'video' || st.sMediaMode === 'audio')) {
            oEv.preventDefault();
            d.elBtnPlayPause.click();
            return;
          }
          if (st.bViewportFullscreen && (oEv.key === '[' || oEv.key === ']')) {
            oEv.preventDefault();
            oMMCC.oEvidence.faStepFile(oEv.key === '[' ? -1 : 1);
            return;
          }
          if ((oEv.key === 'b' || oEv.key === 'B') && (st.sMediaMode === 'video' || st.sMediaMode === 'img')) { oEv.preventDefault(); oMMCC.oViewport.faCaptureBookmark(); return; }
          if (oEv.key === 'i' || oEv.key === 'I') { oEv.preventDefault(); oMMCC.oMeta.faOpenActiveFile(); return; }
          if (oEv.key === 'f' || oEv.key === 'F') {
            oMMCC.oViewport.fToggleFullscreen();
          }
        }
      });

      d.elViewportWrap.addEventListener('wheel', function(oEv) {
        if (!oMMCC.oViewport.fIsPanZoomable()) return;
        oEv.preventDefault();
        st.nZoom = Math.min(8, Math.max(1, st.nZoom + (oEv.deltaY < 0 ? 0.25 : -0.25)));
        if (st.nZoom === 1) { st.nPanX = 0; st.nPanY = 0; }
        oMMCC.oViewport.fUpdateHud();
      }, { passive: false });

      d.elViewportWrap.addEventListener('mousedown', function(oEv) {
        if (oEv.target === d.elBtnVpFull || !oMMCC.oViewport.fIsPanZoomable() || (st.sMediaMode === 'audio' && st.nZoom === 1)) return;
        st.bIsPanning = true;
        st.nStartX = oEv.clientX - st.nPanX;
        st.nStartY = oEv.clientY - st.nPanY;
      });
      window.addEventListener('mousemove', function(oEv) {
        if (!st.bIsPanning) return;
        st.nPanX = oEv.clientX - st.nStartX;
        st.nPanY = oEv.clientY - st.nStartY;
        oMMCC.oViewport.fUpdateHud();
      });
      window.addEventListener('mouseup', function() { st.bIsPanning = false; });

      for (const elDropZone of [d.elViewportWrap, d.elEvidenceBox]) {
        elDropZone.addEventListener('dragover', function(oEv) {
          oEv.preventDefault();
          d.elEvidenceBox.classList.add('drag-hot');
        });
        elDropZone.addEventListener('dragleave', function() {
          d.elEvidenceBox.classList.remove('drag-hot');
        });
        elDropZone.addEventListener('drop', async function(oEv) {
          oEv.preventDefault();
          d.elEvidenceBox.classList.remove('drag-hot');
          const oFiles = oEv.dataTransfer.files;
          if (!oFiles || !oFiles.length) return;
          if (oMMCC.oSightings.oSelected && oMMCC.oSightings.oSelected.folderName) {
            await oMMCC.oEvidence.faUploadFiles(oMMCC.oSightings.oSelected.folderName, oFiles);
          } else {
            oMMCC.oEvidence.fInspectTempFile(oFiles[0]);
          }
        });
      }

      d.elFolderUpload.onchange = async function(oEv) {
        if (oMMCC.oSightings.oSelected && oMMCC.oSightings.oSelected.folderName && oEv.target.files.length) {
          await oMMCC.oEvidence.faUploadFiles(oMMCC.oSightings.oSelected.folderName, oEv.target.files);
        }
        oEv.target.value = '';
      };
      d.elFilePicker.onchange = function(oEv) {
        if (oEv.target.files[0]) oMMCC.oEvidence.fInspectTempFile(oEv.target.files[0]);
      };

      d.elBtnPlayPause.onclick = function() {
        if (st.sMediaMode === 'video') { if (d.elVideo.paused) d.elVideo.play(); else d.elVideo.pause(); }
        else if (st.sMediaMode === 'audio') { if (d.elAudio.paused) d.elAudio.play(); else d.elAudio.pause(); }
        else st.bSimPaused = !st.bSimPaused;
      };
      d.elSpeedSelect.onchange = function(oEv) {
        const nRate = Number(oEv.target.value);
        d.elVideo.playbackRate = nRate;
        d.elAudio.playbackRate = nRate; /*BLUR_SPD*/ oEv.target.blur();
        oMMCC.oViewport.fUpdateHud();
      };
      d.elBtnStepBack.onclick = function(oEv) { oMMCC.oViewport.fStepVideoFrames(oEv && oEv.shiftKey ? -10 : -1); };
      d.elBtnStepFwd.onclick = function(oEv) { oMMCC.oViewport.fStepVideoFrames(oEv && oEv.shiftKey ? 10 : 1); };
      if (d.elBtnNvgGain) {
        d.elBtnNvgGain.onclick = function(oEv) { oMMCC.oViewport.fCycleNvgGain(); oEv.target.blur(); };
      }
      d.elFilterSelect.onchange = function(oEv) {
        if (oEv.target.value === 'ela') {
          if (st.sMediaMode === 'video') {
            oMMCC.oViewport.fStartVideoEla();
          } else if (st.sMediaMode === 'img') {
            oMMCC.oViewport.fStopVideoEla();
            oMMCC.oViewport.fRunEla(d.elImg);
          }
        } else {
          oMMCC.oViewport.fStopVideoEla();
          if (st.sMediaMode === 'video') {
            d.elCanvas.style.display = 'none';
            d.elVideo.style.display = 'block';
          } else if (st.sMediaMode === 'img') {
            d.elCanvas.style.display = 'none';
            d.elImg.style.display = 'block';
          }
        }
        /*BLUR_FLT*/ oEv.target.blur();
        oMMCC.oViewport.fUpdateHud();
      };
      d.elBtnCloseDrawer.onclick = function() {
        /*CLOSE_STOP_ELA*/ oMMCC.oViewport.fStopVideoEla();
        if (st.bViewportFullscreen) oMMCC.oViewport.fToggleFullscreen(false);
        d.elVideo.pause(); d.elAudio.pause(); oMMCC.oSightings.oSelected = null; d.elDrawer.classList.add('hidden'); document.body.classList.remove('drawer-open'); oMMCC.oUI.fRenderAll(); /*CLOSE_OFFSET*/ oMMCC.oGlobe.fSyncViewOffset(); requestAnimationFrame(oMMCC.oGlobe.fSyncViewOffset);
      };
      if (d.elSearchBox) d.elSearchBox.oninput = function(oEv) {
        st.sSearchTerm = oEv.target.value.trim().toLowerCase();
        oMMCC.oUI.fRenderAll();
        const aHits = oMMCC.oSightings.fGetFiltered().filter(function(oX) { return oX.hasCoords !== false; });
        if (st.sSearchTerm.length >= 3 && aHits.length) {
          oMMCC.oGlobe.fFlyTo(aHits[0].lat, aHits[0].lng, 1.5);
        }
      };
      d.elWaveSelect.onchange = function(oEv) {
        st.sActiveWave = oEv.target.value;
        oMMCC.oUI.fRenderAll();
      };
      document.querySelectorAll('.pill').forEach(function(elPill) {
        elPill.onclick = function() {
          document.querySelectorAll('.pill').forEach(function(elP) { elP.classList.remove('active'); });
          elPill.classList.add('active');
          st.sActiveCategory = elPill.dataset.cat;
          oMMCC.oUI.fRenderAll();
        };
      });
      d.elBtnSkin.onclick = function() {
        const aOrder = ['night', 'dark', 'light'];
        const nCur = aOrder.indexOf(st.sSkin || 'night');
        const sNext = aOrder[(nCur + 1) % aOrder.length];
        oMMCC.oGlobe.faApplySkin(sNext);
      };
      if (d.elBtnTour) d.elBtnTour.onclick = function(oEv) {
        if (st.nTourTimerId) {
          clearInterval(st.nTourTimerId); st.nTourTimerId = null; oEv.target.textContent = 'Auto-Tour: OFF';
        } else {
          oEv.target.textContent = 'Auto-Tour: LIVE';
          st.nTourTimerId = setInterval(function() {
            const aList = oMMCC.oSightings.fGetFiltered();
            if (!aList.length) return;
            st.nTourIndex = (st.nTourIndex + 1) % aList.length;
            oMMCC.oSightings.fSelect(aList[st.nTourIndex], true);
          }, 5500);
        }
      };
      if (d.elBtnSyncLive) d.elBtnSyncLive.onclick = async function(oEv) {
        const sOrig = oEv.target.textContent;
        oEv.target.textContent = 'Syncing...';
        try {
          const oRes = await fetch('/api/sync-live', { method: 'POST' });
          const oJson = await oRes.json();
          await oMMCC.oSightings.faRefresh(false);
          oEv.target.textContent = '+' + (oJson.addedCount || 0) + ' Live!';
          setTimeout(function() { oEv.target.textContent = sOrig; }, 2400);
        } catch (oErr) { oEv.target.textContent = sOrig; }
      };
      d.elBtnRescan.onclick = async function(oEv) {
        const sOrig = oEv.target.textContent;
        oEv.target.textContent = 'Scanning...';
        await oMMCC.oSightings.faRefresh(false);
        oEv.target.textContent = 'Synced OK';
        setTimeout(function() { oEv.target.textContent = sOrig; }, 1400);
      };
      d.elBtnNewPin.onclick = function() { oMMCC.oUI.fOpenCreateModal(); };
      d.elBtnCancelModal.onclick = function() { d.elPinModal.classList.add('hidden'); };
      d.elBtnSavePin.onclick = async function() {
        const sLatRaw = d.elModalLat.value.trim();
        const sLngRaw = d.elModalLng.value.trim();
        if (st.sModalEditFolder) {
          await oMMCC.oSightings.faSaveLocation({
            folderName: st.sModalEditFolder,
            category: d.elModalCat.value,
            region: d.elModalRegion.value.trim(),
            lat: sLatRaw === '' ? '' : Number(sLatRaw),
            lng: sLngRaw === '' ? '' : Number(sLngRaw),
            waveId: d.elModalWave.value.trim(),
            summary: d.elModalSummary.value.trim(),
            coordSource: 'UI Location Editor'
          });
          d.elPinModal.classList.add('hidden');
          return;
        }
        const oBody = {
          title: d.elModalTitle.value || 'Field Sighting',
          category: d.elModalCat.value,
          region: d.elModalRegion.value.trim(),
          lat: sLatRaw === '' ? '' : Number(sLatRaw),
          lng: sLngRaw === '' ? '' : Number(sLngRaw),
          waveId: d.elModalWave.value.trim(),
          summary: d.elModalSummary.value.trim()
        };
        const oRes = await fetch('/api/sightings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(oBody)
        });
        const oJson = await oRes.json();
        if (oJson.ok && oJson.folderName && d.elModalFiles.files && d.elModalFiles.files.length) {
          await oMMCC.oEvidence.faUploadFiles(oJson.folderName, d.elModalFiles.files);
          d.elModalFiles.value = '';
        }
        d.elPinModal.classList.add('hidden');
        await oMMCC.oSightings.faRefresh(false);
        const oTarget = (oJson.folderName && oMMCC.oSightings.aAll.find(function(oS) { return oS.folderName === oJson.folderName; })) || oJson.entry;
        if (oTarget) oMMCC.oSightings.fSelect(oTarget, true);
      };
    },

    fSyncRailTop: function() {
      const elTop = document.querySelector('.topbar');
      if (!elTop || oMMCC.oState.bViewportFullscreen) return;
      const nBottom = elTop.offsetTop + elTop.offsetHeight + 10;
      document.documentElement.style.setProperty('--rail-top', nBottom + 'px');
    },

    fBoot: function() {
      oMMCC.oDom.fBindElements();
      oMMCC.oUI.fSyncRailTop();
      const elLogo = document.querySelector('.brand-logo');
      if (elLogo) elLogo.addEventListener('load', oMMCC.oUI.fSyncRailTop);
      window.addEventListener('resize', function() {
        oMMCC.oUI.fSyncRailTop();
        if (oMMCC.oState.sMediaMode === 'sim' || oMMCC.oState.sMediaMode === 'audio') {
          oMMCC.oDom.elCanvas.width = Math.max(480, oMMCC.oDom.elViewportWrap.clientWidth || 640);
          oMMCC.oDom.elCanvas.height = Math.max(320, oMMCC.oDom.elViewportWrap.clientHeight || 420);
        }
      });
      oMMCC.oMeta.fInstallHooks();
      oMMCC.oGlobe.fInit();
      /*mmcc_skin_boot*/ try { const sSavedSkin = localStorage.getItem('mmcc_skin'); if (sSavedSkin) oMMCC.oGlobe.faApplySkin(sSavedSkin); } catch (oErr) {}
      oMMCC.oUI.fBindEvents();
      oMMCC.oSightings.faRefresh(true);
      oMMCC.oSightings.fStartPoller(); /*BOOT_OFFSET*/ setTimeout(oMMCC.oGlobe.fSyncViewOffset, 80); setTimeout(oMMCC.oGlobe.fSyncViewOffset, 320); /*RO_SYNC_OFFSET*/ if (typeof ResizeObserver === "function") { const oRo = new ResizeObserver(function() { if (oMMCC.oGlobe.oWorld) { oMMCC.oGlobe.oWorld.width(window.innerWidth); oMMCC.oGlobe.oWorld.height(window.innerHeight); } oMMCC.oGlobe.fSyncViewOffset(); }); [document.body, document.querySelector(".topbar"), document.querySelector(".left-rail"), oMMCC.oDom.elDrawer].forEach(function(el) { if (el) oRo.observe(el); }); }
    }
  }
};

oMMCC.oWaterfall = {
    oAudioCtx: null, oAnalyser: null, bConnected: false,
    elWfBuf: null, oWfCtx: null, sLastSkin: '',
    nCurX: -1, nCurY: -1, bCursorBound: false,

    fColor: function(v, bLight) {
      v = Math.max(0, Math.min(255, v | 0));
      if (bLight) {
        if (v < 28) return [248, 250, 252];
        if (v < 95) { const t = (v - 28) / 67; return [Math.round(248 - t * 122), Math.round(250 - t * 192), Math.round(252 - t * 40)]; }
        if (v < 175) { const t = (v - 95) / 80; return [Math.round(126 - t * 118), Math.round(58 + t * 87), Math.round(212 - t * 34)]; }
        const t = (v - 175) / 80; return [Math.round(8 + t * 212), Math.round(145 - t * 107), Math.round(178 - t * 118)];
      }
      if (v < 24) return [4, 8, 22];
      if (v < 90) { const t = (v - 24) / 66; return [Math.round(4 + t * 122), Math.round(8 + t * 26), Math.round(22 + t * 184)]; }
      if (v < 165) { const t = (v - 90) / 75; return [Math.round(126 - t * 120), Math.round(34 + t * 176), Math.round(206 + t * 32)]; }
      if (v < 225) { const t = (v - 165) / 60; return [Math.round(6 + t * 239), Math.round(210 - t * 32), Math.round(238 - t * 215)]; }
      const t = (v - 225) / 30; return [255, Math.round(178 + t * 77), Math.round(23 + t * 232)];
    },

    fStart: function(sLabel) {
      const d = oMMCC.oDom, wf = oMMCC.oWaterfall;
      oMMCC.oViewport.fClearStage();
      oMMCC.oState.sMediaMode = 'audio';
      d.elCanvas.style.display = 'block';
      d.elCanvas.width = Math.max(520, d.elViewportWrap.clientWidth || 640);
      d.elCanvas.height = Math.max(320, d.elViewportWrap.clientHeight || 420);
      if (!wf.bCursorBound) {
        wf.bCursorBound = true;
        d.elCanvas.addEventListener('mousemove', function(oE) {
          if (oMMCC.oState.sMediaMode !== 'audio') return;
          const r = d.elCanvas.getBoundingClientRect();
          wf.nCurX = ((oE.clientX - r.left) / Math.max(1, r.width)) * d.elCanvas.width;
          wf.nCurY = ((oE.clientY - r.top) / Math.max(1, r.height)) * d.elCanvas.height;
        });
        d.elCanvas.addEventListener('mouseleave', function() { wf.nCurX = -1; wf.nCurY = -1; });
      }
      try {
        if (!wf.oAudioCtx) wf.oAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (wf.oAudioCtx.state === 'suspended') wf.oAudioCtx.resume();
        if (!wf.bConnected) {
          const oSrc = wf.oAudioCtx.createMediaElementSource(d.elAudio);
          wf.oAnalyser = wf.oAudioCtx.createAnalyser();
          wf.oAnalyser.fftSize = 1024;
          wf.oAnalyser.smoothingTimeConstant = 0.65;
          oSrc.connect(wf.oAnalyser);
          wf.oAnalyser.connect(wf.oAudioCtx.destination);
          wf.bConnected = true;
        }
      } catch (oE) {}

      const nBins = wf.oAnalyser ? wf.oAnalyser.frequencyBinCount : 512;
      const aFreq = wf.oAnalyser ? new Uint8Array(nBins) : null;
      const nNyq = ((wf.oAudioCtx && wf.oAudioCtx.sampleRate) ? wf.oAudioCtx.sampleRate : 44100) / 2;
      const nGam = 1.85;

      function fTick() {
        if (oMMCC.oState.sMediaMode !== 'audio') return;
        const nW = d.elCanvas.width, nH = d.elCanvas.height;
        const nSH = Math.max(92, Math.round(nH * 0.30)), nWH = Math.max(80, nH - nSH);
        const bL = (oMMCC.oState.sSkin === 'light'), oCtx = d.oCanvasCtx;
        if (!wf.elWfBuf) { wf.elWfBuf = document.createElement('canvas'); wf.oWfCtx = wf.elWfBuf.getContext('2d', { willReadFrequently: true }); }
        if (wf.elWfBuf.width !== nW || wf.elWfBuf.height !== nWH || wf.sLastSkin !== oMMCC.oState.sSkin) {
          wf.elWfBuf.width = nW; wf.elWfBuf.height = nWH;
          wf.oWfCtx.fillStyle = bL ? '#f8fafc' : '#040816'; wf.oWfCtx.fillRect(0, 0, nW, nWH);
          wf.sLastSkin = oMMCC.oState.sSkin;
        }
        oCtx.fillStyle = bL ? '#f8fafc' : '#040816'; oCtx.fillRect(0, 0, nW, nSH);
        let nPkBin = 0, nPkVal = 0;
        if (wf.oAnalyser && aFreq) {
          wf.oAnalyser.getByteFrequencyData(aFreq);
          for (let i = 1; i < nBins; i++) { if (aFreq[i] > nPkVal) { nPkVal = aFreq[i]; nPkBin = i; } }
          if (!d.elAudio.paused && !d.elAudio.ended) {
            wf.oWfCtx.drawImage(wf.elWfBuf, 0, 0, nW, nWH - 2, 0, 2, nW, nWH - 2);
            const oRow = wf.oWfCtx.createImageData(nW, 2), aR = oRow.data;
            for (let x = 0; x < nW; x++) {
              const nB = Math.min(nBins - 1, Math.floor(Math.pow(x / Math.max(1, nW - 1), nGam) * (nBins - 1)));
              const c = wf.fColor(aFreq[nB], bL), p0 = x * 4, p1 = (nW + x) * 4;
              aR[p0] = c[0]; aR[p0 + 1] = c[1]; aR[p0 + 2] = c[2]; aR[p0 + 3] = 255;
              aR[p1] = c[0]; aR[p1 + 1] = c[1]; aR[p1 + 2] = c[2]; aR[p1 + 3] = 255;
            }
            wf.oWfCtx.putImageData(oRow, 0, 0);
          }
          oCtx.beginPath(); oCtx.moveTo(0, nSH - 2);
          for (let x = 0; x < nW; x += 2) {
            const nB = Math.min(nBins - 1, Math.floor(Math.pow(x / Math.max(1, nW - 1), nGam) * (nBins - 1)));
            oCtx.lineTo(x, (nSH - 4) - ((aFreq[nB] / 255) * (nSH - 30)));
          }
          oCtx.lineTo(nW, nSH - 2); oCtx.closePath();
          oCtx.fillStyle = bL ? 'rgba(147,51,234,0.18)' : 'rgba(168,85,247,0.25)'; oCtx.fill();
          oCtx.strokeStyle = bL ? '#0891b2' : '#22d3ee'; oCtx.lineWidth = 1.5; oCtx.stroke();
        }
        oCtx.drawImage(wf.elWfBuf, 0, nSH);
        oCtx.strokeStyle = bL ? 'rgba(126,34,206,0.45)' : 'rgba(168,85,247,0.55)';
        oCtx.beginPath(); oCtx.moveTo(0, nSH); oCtx.lineTo(nW, nSH); oCtx.stroke();
        oCtx.font = '10px Consolas, monospace';
        for (const nHz of [60, 250, 1000, 4000, 12000]) {
          if (nHz >= nNyq) continue;
          const mx = Math.round(Math.pow(nHz / nNyq, 1 / nGam) * nW);
          oCtx.strokeStyle = bL ? 'rgba(15,23,42,0.12)' : 'rgba(226,232,240,0.12)';
          oCtx.beginPath(); oCtx.moveTo(mx, 24); oCtx.lineTo(mx, nH); oCtx.stroke();
          oCtx.fillStyle = bL ? '#475569' : '#94a3b8';
          oCtx.fillText(nHz >= 1000 ? ((nHz / 1000) + 'kHz') : (nHz + 'Hz'), Math.min(nW - 34, mx + 3), nSH - 6);
        }
        const nPkHz = Math.round((nPkBin / nBins) * nNyq), nPkDb = -90 + (nPkVal / 255) * 90;
        oCtx.fillStyle = bL ? '#0e7490' : '#22d3ee'; oCtx.font = '11.5px Consolas, monospace';
        oCtx.fillText('2D WATERFALL // ' + String(sLabel || 'AUDIO').slice(0, 28) + ' • PEAK ' + nPkHz + ' Hz (' + nPkDb.toFixed(1) + ' dBFS)', 12, 20);
        if (wf.nCurX >= 0 && wf.nCurY >= 0 && wf.nCurX <= nW && wf.nCurY <= nH) {
          const nNorm = Math.pow(wf.nCurX / Math.max(1, nW - 1), nGam);
          const nB = Math.min(nBins - 1, Math.floor(nNorm * (nBins - 1)));
          const sTxt = Math.round(nNorm * nNyq) + ' Hz • ' + (-90 + ((aFreq ? aFreq[nB] : 0) / 255) * 90).toFixed(1) + ' dBFS';
          oCtx.strokeStyle = bL ? 'rgba(225,29,72,0.65)' : 'rgba(250,204,21,0.75)';
          oCtx.beginPath(); oCtx.moveTo(wf.nCurX, 24); oCtx.lineTo(wf.nCurX, nH); oCtx.stroke();
          oCtx.beginPath(); oCtx.moveTo(0, wf.nCurY); oCtx.lineTo(nW, wf.nCurY); oCtx.stroke();
          const bx = Math.min(nW - 148, Math.max(8, wf.nCurX + 8)), by = Math.max(30, wf.nCurY - 10);
          oCtx.fillStyle = bL ? 'rgba(255,255,255,0.92)' : 'rgba(9,7,20,0.92)'; oCtx.fillRect(bx, by - 13, 140, 18);
          oCtx.fillStyle = bL ? '#be123c' : '#fde047'; oCtx.fillText(sTxt, bx + 5, by);
        }
        oMMCC.oState.nSimFrameId = requestAnimationFrame(fTick);
      }
      fTick();
      oMMCC.oViewport.fUpdateHud();
    }
  };

  oMMCC.oMeta = {
    oCurrent: null,
    faOpenModal: async function(sFolder, sFile) {
      const d = oMMCC.oDom;
      if (!sFolder || !sFile || !d.elMetaModal) return;
      d.elMetaModal.classList.remove('hidden');
      d.elMetaKindTag.textContent = 'SCANNING...';
      d.elMetaFileTitle.textContent = sFile;
      d.elMetaShaVal.textContent = 'Computing SHA-256 & parsing binary atoms...';
      d.elMetaGrid.textContent = '';
      d.elBtnPlotMetaGps.classList.add('hidden');
      try {
        const oR = await fetch('/api/sightings/meta?folder=' + encodeURIComponent(sFolder) + '&file=' + encodeURIComponent(sFile));
        const oJ = await oR.json();
        if (!oJ.ok || !oJ.meta) throw new Error(oJ.error || 'Inspect failed');
        const m = oJ.meta;
        oMMCC.oMeta.oCurrent = m;
        d.elMetaKindTag.textContent = String(m.kind || 'FILE').toUpperCase() + ' • ' + m.mime;
        d.elMetaFileTitle.textContent = m.fileName;
        d.elMetaShaVal.textContent = m.sha256;
        if (m.embeddedGps && Number.isFinite(m.embeddedGps.lat) && oMMCC.oSightings.faSaveLocation) {
          d.elBtnPlotMetaGps.classList.remove('hidden');
          d.elBtnPlotMetaGps.onclick = async function() {
            await oMMCC.oSightings.faSaveLocation({ folderName: m.folderName, lat: m.embeddedGps.lat, lng: m.embeddedGps.lng, coordSource: 'Embedded (' + m.fileName + ')' });
            d.elMetaModal.classList.add('hidden');
          };
        }
        const aRows = [
          ['Case Folder', 'sightings/' + m.folderName + '/'],
          ['Exact Size', m.sizeBytes.toLocaleString() + ' bytes'],
          ['Modified UTC', m.modifiedUtc],
          ['Created UTC', m.createdUtc]
        ];
        for (const [k, v] of Object.entries(m.details || {})) { if (v !== undefined && v !== '') aRows.push([k, String(v)]); }
        for (const [k, v] of aRows) {
          const ek = document.createElement('div'); ek.className = 'meta-k'; ek.textContent = k;
          const ev = document.createElement('div'); ev.className = 'meta-v'; ev.textContent = v;
          d.elMetaGrid.appendChild(ek); d.elMetaGrid.appendChild(ev);
        }
      } catch (oE) { d.elMetaShaVal.textContent = 'Error: ' + oE.message; }
    },
    faOpenActiveFile: async function() {
      const oSel = oMMCC.oSightings.oSelected;
      const sAct = oMMCC.oViewport.fGetActiveFileName();
      if (oSel && oSel.folderName && sAct) await oMMCC.oMeta.faOpenModal(oSel.folderName, sAct);
    },
    fInstallHooks: function() {
      const d = oMMCC.oDom;
      d.elSeekTicks = document.getElementById('seekTicks');
      d.elBookmarkStrip = document.getElementById('bookmarkStrip');
      d.elBtnPinFrame = document.getElementById('btnPinFrame');
      d.elBtnActiveMeta = document.getElementById('btnActiveMeta');
      d.elMetaModal = document.getElementById('metaModal');
      d.elMetaKindTag = document.getElementById('metaKindTag');
      d.elMetaFileTitle = document.getElementById('metaFileTitle');
      d.elMetaShaVal = document.getElementById('metaShaVal');
      d.elMetaGrid = document.getElementById('metaGrid');
      d.elBtnCloseMeta = document.getElementById('btnCloseMeta');
      d.elBtnCopySha = document.getElementById('btnCopySha');
      d.elBtnCopyMetaJson = document.getElementById('btnCopyMetaJson');
      d.elBtnPlotMetaGps = document.getElementById('btnPlotMetaGps');

      if (oMMCC.oAudio && oMMCC.oAudio.fStartSpectrogram) {
        oMMCC.oAudio.fStartSpectrogram = function(sLbl) { return oMMCC.oWaterfall.fStart(sLbl); };
      }
      if (oMMCC.oViewport && oMMCC.oViewport.fStartSpectrogram) {
        oMMCC.oViewport.fStartSpectrogram = function(sLbl) { return oMMCC.oWaterfall.fStart(sLbl); };
      }

      const fOrigLocker = oMMCC.oEvidence.fRenderLocker;
      oMMCC.oEvidence.fRenderLocker = function(oItem) {
        fOrigLocker.call(oMMCC.oEvidence, oItem);
        if (!oItem || !oItem.folderName || !Array.isArray(oItem.files)) return;
        const aChips = d.elDrawer.querySelectorAll('.ev-chip');
        aChips.forEach(function(elChip, nIdx) {
          const oFile = oItem.files[nIdx];
          if (!oFile || elChip.querySelector('.ev-info-btn')) return;
          const elBtn = document.createElement('button');
          elBtn.type = 'button';
          elBtn.className = 'ev-info-btn';
          elBtn.textContent = '(i)';
          elBtn.title = 'Inspect Metadata, Binary Atoms & SHA-256';
          elBtn.onclick = function(oEv) {
            oEv.stopPropagation();
            oEv.preventDefault();
            oMMCC.oMeta.faOpenModal(oItem.folderName, oFile.name);
          };
          const elExt = elChip.querySelector('.ev-ext-link');
          if (elExt) elChip.insertBefore(elBtn, elExt);
          else elChip.appendChild(elBtn);
        });
      };

      d.elBtnCloseMeta.onclick = function() { d.elMetaModal.classList.add('hidden'); };
      d.elMetaModal.addEventListener('click', function(oE) { if (oE.target === d.elMetaModal) d.elMetaModal.classList.add('hidden'); });
      d.elBtnCopySha.onclick = function() {
        const m = oMMCC.oMeta.oCurrent; if (!m) return;
        navigator.clipboard.writeText(m.sha256).catch(function() {});
        d.elBtnCopySha.textContent = 'Copied!'; setTimeout(function() { d.elBtnCopySha.textContent = 'Copy SHA-256'; }, 1200);
      };
      d.elBtnCopyMetaJson.onclick = function() {
        const m = oMMCC.oMeta.oCurrent; if (!m) return;
        navigator.clipboard.writeText(JSON.stringify(m, null, 2)).catch(function() {});
        d.elBtnCopyMetaJson.textContent = 'Copied!'; setTimeout(function() { d.elBtnCopyMetaJson.textContent = 'Copy JSON'; }, 1200);
      };
      d.elBtnActiveMeta.onclick = function() { oMMCC.oMeta.faOpenActiveFile(); };
      d.elBtnPinFrame.onclick = function() { oMMCC.oViewport.faCaptureBookmark(); };
    }
  };

window.oMMCC = oMMCC;
oMMCC.oUI.fBoot();
