/* ==========================================================================
   PIP-BOY 3000 Mk IV — interface logic
   Plain JS, no dependencies. All state is local; audio is routed to audio.js.
   ========================================================================== */
(function () {
  'use strict';

  const D = window.PIP_DATA;
  const A = window.PipAudio;
  const STORAGE_KEY = 'pipboy3000.v1';
  const GAME_DATE = '10.23.2287';
  const VOLUME_STEPS = D.VOLUME_STEPS;
  const SORT_STEPS = ['NAME', 'WEIGHT', 'VALUE'];

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const clone = (obj) => JSON.parse(JSON.stringify(obj));
  const pad2 = (n) => String(n).padStart(2, '0');

  const GAME_EPOCH = Date.now();
  function gameClock() {
    const elapsed = Math.floor((Date.now() - GAME_EPOCH) / 12000);
    const total = ((18 * 60 + elapsed) % 1440 + 1440) % 1440;
    const h24 = Math.floor(total / 60);
    const mins = total % 60;
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    let h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    return pad2(h12) + ':' + pad2(mins) + ' ' + ampm;
  }

  /* ======================================================================
     Small inline icon set (kept local so everything stays monochrome)
     ====================================================================== */
  const ICO = {
    weight: `<svg class="foot-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 7 V5.5 A3.5 3.5 0 0 1 15.5 5.5 V7"/><path d="M4.5 8 H19.5 L21 20.5 H3 Z"/><path d="M9 14.5 H15"/></svg>`,
    caps: `<svg class="foot-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke-dasharray="2.2 1.7"/><path d="M14.8 9.4 A3.8 3.8 0 1 0 14.8 14.6"/></svg>`,
    res: {
      dmg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 L20 6 V11 C20 16 16.5 19.6 12 21.5 C7.5 19.6 4 16 4 11 V6 Z"/><path d="M12 7 V17" stroke-width="1.4"/></svg>`,
      energy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 2 L5 13.5 H11 L9.5 22 L19 10 H13 Z"/></svg>`,
      rad: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><g fill="currentColor" stroke="none"><circle cx="12" cy="12" r="2"/><path d="M12 12 L7.4 4.6 A8.6 8.6 0 0 1 16.6 4.6 Z"/><path d="M12 12 L7.4 4.6 A8.6 8.6 0 0 1 16.6 4.6 Z" transform="rotate(120 12 12)"/><path d="M12 12 L7.4 4.6 A8.6 8.6 0 0 1 16.6 4.6 Z" transform="rotate(240 12 12)"/></g></svg>`
    },
    ws: {
      pop: `<circle cx="9" cy="8" r="3"/><path d="M3 20 Q3 13 9 13 Q15 13 15 20"/><circle cx="17" cy="9" r="2.5"/><path d="M15 14 Q21 14 21 20"/>`,
      food: `<path d="M12 21 V11 M12 15 Q5 15 4 7 Q11 7 12 14 M12 12 Q18 12 20 4 Q13 4 12 11"/>`,
      water: `<path d="M12 3 Q5 11 5 15.5 A7 7 0 0 0 19 15.5 Q19 11 12 3 Z"/>`,
      power: `<path d="M13 2 L5 13 H11 L10 22 L19 10 H13 Z"/>`,
      defense: `<path d="M12 3 L20 6 V11 C20 16 16.4 19.8 12 22 C7.6 19.8 4 16 4 11 V6 Z M8.5 12 L11 14.5 L15.5 9.5"/>`,
      beds: `<path d="M3 19 V7 M3 15 H21 V19 M21 15 V11 H11 V15 M6.6 12 H7.2"/>`,
      happy: `<circle cx="12" cy="12" r="9"/><path d="M8 14 Q12 18 16 14 M9 9.5 H9.5 M14.5 9.5 H15"/>`
    }
  };

  function wsIcon(name) {
    return `<svg class="ws-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO.ws[name] || ''}</svg>`;
  }

  /* ======================================================================
     State
     ====================================================================== */
  function defaultState() {
    return {
      v: 1,
      tab: 'STAT',
      sub: { STAT: 'STATUS', INV: 'WEAPONS', DATA: 'QUESTS', MAP: '', RADIO: '' },
      sel: {
        special: 0,
        perk: 0,
        item: { WEAPONS: 0, APPAREL: 0, AID: 0, MISC: 0, JUNK: 0, MODS: 0, AMMO: 0 },
        quest: 1,
        settlement: 0,
        statcat: 0,
        station: 0
      },
      player: clone(D.PLAYER),
      special: clone(D.SPECIAL),
      perks: clone(D.PERKS),
      inventory: clone(D.INVENTORY),
      invSort: 'NAME',
      componentView: false,
      quests: clone(D.QUESTS),
      trackedQuestId: 'jewel-of-the-commonwealth',
      settlements: clone(D.SETTLEMENTS),
      stats: clone(D.STATS),
      audio: { soundOn: true, volume: 75, stationId: 'diamond', activeStationId: 'diamond' },
      selectedMarker: null,
      mapMode: 'WORLD',
      waypoint: null
    };
  }

  function buildInventory(saved) {
    const base = clone(D.INVENTORY);
    if (!Array.isArray(saved)) return base;
    const savedById = new Map();
    saved.forEach((entry) => { if (entry && entry.id) savedById.set(entry.id, entry); });
    const out = [];
    base.forEach((item) => {
      const entry = savedById.get(item.id);
      if (!entry) return; // consumed or dropped in a past session
      const consumable = item.cat === 'AID' || item.cat === 'JUNK';
      const qty = Number.isFinite(Number(entry.qty)) ? Math.floor(Number(entry.qty)) : item.qty;
      if (consumable) {
        item.qty = clamp(qty, 0, 99);
        if (item.qty <= 0) return;
      } else {
        item.qty = item.qty; // weapons, apparel, ammo, misc and mods keep their stack size
      }
      item.equipped = !!entry.equipped;
      out.push(item);
    });
    if (!out.length) return base;
    // only one equipped item per slot
    const taken = new Set();
    out.forEach((item) => {
      if (!item.slot) { item.equipped = false; return; }
      const key = item.cat + ':' + item.slot;
      if (item.equipped) {
        if (taken.has(key)) item.equipped = false;
        else taken.add(key);
      }
    });
    return out;
  }

  function getItems(cat, src) {
    const s = src || state;
    const order = s.invSort || 'NAME';
    const list = s.inventory.filter((it) => it.cat === cat);
    const byName = (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
    list.sort((a, b) => {
      if (order === 'WEIGHT') return (b.weight * b.qty - a.weight * a.qty) || byName(a, b);
      if (order === 'VALUE') return (b.value * b.qty - a.value * a.qty) || byName(a, b);
      return byName(a, b);
    });
    return list;
  }

  function clampAll(s) {
    const S = s || state;
    S.sel.special = clamp(Math.floor(Number(S.sel.special) || 0), 0, S.special.length - 1);
    S.sel.perk = clamp(Math.floor(Number(S.sel.perk) || 0), 0, S.perks.length - 1);
    S.sel.quest = clamp(Math.floor(Number(S.sel.quest) || 0), 0, S.quests.length - 1);
    S.sel.settlement = clamp(Math.floor(Number(S.sel.settlement) || 0), 0, S.settlements.length - 1);
    S.sel.statcat = clamp(Math.floor(Number(S.sel.statcat) || 0), 0, S.stats.length - 1);
    S.sel.station = clamp(Math.floor(Number(S.sel.station) || 0), 0, D.RADIO_STATIONS.length - 1);
    D.SUBTABS.INV.forEach((cat) => {
      const len = getItems(cat, S).length;
      const cur = Math.floor(Number(S.sel.item[cat]) || 0);
      S.sel.item[cat] = clamp(cur, 0, Math.max(0, len - 1));
    });
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      if (!saved || saved.v !== 1) return base;

      const s = base;
      if (D.TABS.includes(saved.tab)) s.tab = saved.tab;

      if (saved.sub && typeof saved.sub === 'object') {
        Object.keys(base.sub).forEach((tab) => {
          const list = D.SUBTABS[tab] || [];
          if (list.includes(saved.sub[tab])) s.sub[tab] = saved.sub[tab];
        });
      }

      if (saved.sel && typeof saved.sel === 'object') {
        s.sel.special = saved.sel.special;
        s.sel.perk = saved.sel.perk;
        s.sel.quest = saved.sel.quest;
        s.sel.settlement = saved.sel.settlement;
        s.sel.statcat = saved.sel.statcat;
        s.sel.station = saved.sel.station;
        if (saved.sel.item && typeof saved.sel.item === 'object') {
          D.SUBTABS.INV.forEach((cat) => {
            if (Number.isFinite(Number(saved.sel.item[cat]))) s.sel.item[cat] = Number(saved.sel.item[cat]);
          });
        }
      }

      if (saved.player && typeof saved.player === 'object') {
        const p = s.player;
        const sp = saved.player;
        ['level', 'xp', 'xpMax', 'hp', 'hpMax', 'ap', 'apMax', 'rads', 'caps', 'carryMax'].forEach((k) => {
          if (Number.isFinite(Number(sp[k]))) p[k] = Number(sp[k]);
        });
        p.hp = clamp(p.hp, 0, p.hpMax);
        p.ap = clamp(p.ap, 0, p.apMax);
        p.rads = clamp(p.rads, 0, 999);
        p.xp = clamp(p.xp, 0, p.xpMax);
        p.caps = Math.max(0, p.caps);
        p.hpMax = Math.max(1, p.hpMax);
        p.apMax = Math.max(1, p.apMax);
      }

      s.inventory = buildInventory(saved.inventory);
      s.invSort = SORT_STEPS.includes(saved.invSort) ? saved.invSort : 'NAME';
      s.componentView = saved.componentView === true;

      if ('trackedQuestId' in saved) {
        s.trackedQuestId = s.quests.some((q) => q.id === saved.trackedQuestId) ? saved.trackedQuestId : null;
      }
      if (saved.audio && typeof saved.audio === 'object') {
        s.audio.soundOn = saved.audio.soundOn !== false;
        s.audio.volume = VOLUME_STEPS.includes(Number(saved.audio.volume)) ? Number(saved.audio.volume) : 75;
        if (D.RADIO_STATIONS.some((st) => st.id === saved.audio.stationId)) s.audio.stationId = saved.audio.stationId;
        if (D.RADIO_STATIONS.some((st) => st.id === saved.audio.activeStationId)) s.audio.activeStationId = saved.audio.activeStationId;
        else s.audio.activeStationId = s.audio.stationId;
      }
      const stationIdx = D.RADIO_STATIONS.findIndex((st) => st.id === s.audio.stationId);
      if (stationIdx >= 0) s.sel.station = stationIdx;

      if (saved.selectedMarker && D.MARKERS.some((m) => m.id === saved.selectedMarker)) s.selectedMarker = saved.selectedMarker;
      s.mapMode = saved.mapMode === 'LOCAL' ? 'LOCAL' : 'WORLD';
      if (saved.waypoint && D.MARKERS.some((m) => m.id === saved.waypoint)) s.waypoint = saved.waypoint;

      clampAll(s);
      return s;
    } catch (err) {
      return base;
    }
  }

  let state = loadState();

  function saveState() {
    try {
      const snap = {
        v: 1,
        tab: state.tab,
        sub: state.sub,
        sel: state.sel,
        player: state.player,
        inventory: state.inventory.map((it) => ({ id: it.id, qty: it.qty, equipped: !!it.equipped })),
        invSort: state.invSort,
        componentView: state.componentView,
        trackedQuestId: state.trackedQuestId,
        audio: {
          soundOn: state.audio.soundOn,
          volume: state.audio.volume,
          stationId: state.audio.stationId,
          activeStationId: state.audio.activeStationId
        },
        selectedMarker: state.selectedMarker,
        mapMode: state.mapMode,
        waypoint: state.waypoint
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snap));
    } catch (err) { /* storage unavailable — prototype still works in memory */ }
  }

  const ui = {
    powered: true,
    booting: false,
    bootTimer: null,
    toastTimer: null,
    rigScale: 1,
    isMobile: false,
    helpOpen: false,
    helpReturnFocus: null,
    lastContextKey: '',
    mapFit: 0.85,
    mapZoom: 1,
    mapPanX: 0,
    mapPanY: 0,
    mapResetOnInit: state.tab === 'MAP',
    pendingMapFocus: null,
    mapViewport: null,
    mapStage: null,
    mapDrag: null,
    mapGlideTimer: null,
    radioScope: null,
    radioRaf: null,
    scopeToken: 0,
    knobTurns: 0,
    resetArmTimer: null,
    wheelLock: 0
  };

  /* ======================================================================
     DOM handles
     ====================================================================== */
  let el = {};

  function cacheDom() {
    el = {
      stage: document.getElementById('stage'),
      rigSlot: document.getElementById('rigSlot'),
      rig: document.getElementById('rig'),
      screen: document.getElementById('screen'),
      ui: document.getElementById('ui'),
      tabs: document.getElementById('tabs'),
      tabButtons: Array.from(document.querySelectorAll('[data-tab]')),
      subtabs: document.getElementById('subtabs'),
      view: document.getElementById('view'),
      foot: document.getElementById('foot'),
      toast: document.getElementById('toast'),
      overlay: document.getElementById('overlay'),
      boot: document.getElementById('boot'),
      radsNeedle: document.getElementById('radsNeedle'),
      tuneTicks: document.getElementById('tuneTicks'),
      gearPath: document.getElementById('gearPath'),
      knobTune: document.getElementById('knobTune'),
      knobVol: document.getElementById('knobVol'),
      volTicks: Array.from(document.querySelectorAll('.vol-ticks i')),
      powerBtns: Array.from(document.querySelectorAll('.js-power')),
      powerBtn: document.getElementById('powerBtn'),
      hwWheel: document.getElementById('hwWheel'),
      rollerPrev: document.getElementById('rollerPrev'),
      btnHelp: document.getElementById('btnHelp'),
      btnRadioShortcut: document.getElementById('btnRadioShortcut'),
      mTune: document.getElementById('mTune')
    };
  }

  /* ======================================================================
     Geometry helpers
     ====================================================================== */
  function buildHardwareArt() {
    // 12-lobed scalloped tuning knob
    if (el.gearPath) {
      const n = 12, cx = 60, cy = 60, ri = 47, ro = 57, steps = n * 14;
      const pts = [];
      for (let i = 0; i < steps; i++) {
        const a = (2 * Math.PI * i) / steps - Math.PI / 2;
        const u = Math.pow((Math.cos(n * a) + 1) / 2, 0.45);
        const r = ri + (ro - ri) * u;
        pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
      }
      el.gearPath.setAttribute('d', 'M' + pts.join(' L') + ' Z');
    }

    // cream tuning scale ticks
    if (el.tuneTicks) {
      const cx = 120, cy = 130;
      const parts = [];
      for (let i = 0; i <= 24; i++) {
        const deg = -165 + (i * 150) / 24;
        const a = (deg * Math.PI) / 180;
        const major = i % 4 === 0;
        const r1 = major ? 88.5 : 92;
        const r2 = 96;
        parts.push('<line x1="' + (cx + r1 * Math.cos(a)).toFixed(1) + '" y1="' + (cy + r1 * Math.sin(a)).toFixed(1) +
          '" x2="' + (cx + r2 * Math.cos(a)).toFixed(1) + '" y2="' + (cy + r2 * Math.sin(a)).toFixed(1) +
          '" stroke-width="' + (major ? 2.1 : 1.3) + '"/>');
      }
      el.tuneTicks.innerHTML = parts.join('');
    }
  }

  function fitRig() {
    const mobile = window.innerWidth <= 860;
    ui.isMobile = mobile;
    if (mobile) {
      ui.rigScale = 1;
      el.rigSlot.style.width = '';
      el.rigSlot.style.height = '';
      el.rig.style.width = '';
      el.rig.style.height = '';
      el.rig.style.transform = '';
    } else {
      const pad = 26;
      const s = Math.min(1.16, Math.max(0.5, Math.min((window.innerWidth - pad * 2) / 1240, (window.innerHeight - pad * 2) / 860)));
      ui.rigScale = s;
      el.rigSlot.style.width = (1240 * s) + 'px';
      el.rigSlot.style.height = (860 * s) + 'px';
      el.rig.style.width = '1240px';
      el.rig.style.height = '860px';
      el.rig.style.transform = 'scale(' + s + ')';
    }
    if (state.tab === 'MAP') refreshMapFit(false);
  }

  function sweep() {
    if (!ui.powered || ui.booting) return;
    el.screen.classList.remove('is-sweeping');
    void el.screen.offsetWidth;
    el.screen.classList.add('is-sweeping');
    clearTimeout(ui.sweepTimer);
    ui.sweepTimer = setTimeout(() => el.screen.classList.remove('is-sweeping'), 420);
  }

  /* ======================================================================
     Boot + power
     ====================================================================== */
  function setPowerUI(on) {
    el.powerBtns.forEach((btn) => {
      btn.classList.toggle('is-off', !on);
      btn.setAttribute('aria-pressed', String(on));
    });
    el.ui.inert = !on || ui.booting;
    updateRadioIcon();
  }

  function runBoot(instant) {
    clearTimeout(ui.bootTimer);
    ui.booting = true;
    el.screen.classList.remove('is-off', 'is-booted', 'is-booting', 'is-powering', 'is-sweeping');
    void el.screen.offsetWidth;
    el.screen.classList.add('is-booting', 'is-powering');
    setPowerUI(true);
    if (instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishBoot();
      return;
    }
    ui.bootTimer = setTimeout(finishBoot, 2350);
  }

  function finishBoot() {
    clearTimeout(ui.bootTimer);
    if (!ui.powered) return;
    ui.booting = false;
    el.screen.classList.remove('is-booting', 'is-powering');
    el.screen.classList.add('is-booted');
    setPowerUI(true);
    sweep();
    if (state.tab === 'MAP') refreshMapFit(false);
  }

  function togglePower() {
    if (ui.booting) { finishBoot(); return; }
    if (ui.powered) {
      ui.powered = false;
      if (ui.helpOpen) closeHelp(false);
      clearTimeout(ui.bootTimer);
      hideToast();
      if (state.audio.playing) {
        state.audio.playing = false;
        A.stop();
        saveState();
      }
      stopRadioScope();
      el.screen.classList.remove('is-booting', 'is-powering', 'is-booted', 'is-sweeping');
      el.screen.classList.add('is-off');
      setPowerUI(false);
      renderAll();
    } else {
      ui.powered = true;
      runBoot(false);
    }
    A.blip('power');
  }

  /* ======================================================================
     Rendering — chrome, subtabs, footer, hardware
     ====================================================================== */
  function syncChrome() {
    el.tabButtons.forEach((btn) => {
      const active = btn.dataset.tab === state.tab;
      btn.classList.toggle('is-active', active);
      if (btn.classList.contains('tab')) {
        btn.setAttribute('aria-selected', String(active));
        btn.tabIndex = active ? 0 : -1;
      }
    });
  }

  function renderSubtabs() {
    const list = D.SUBTABS[state.tab] || [];
    if (!list.length) {
      el.subtabs.className = 'subtabs is-empty';
      el.subtabs.innerHTML = '';
      return;
    }
    el.subtabs.className = 'subtabs';
    const active = state.sub[state.tab];
    let meta = '';
    if (state.tab === 'STAT') meta = 'LVL ' + pad2(state.player.level) + ' · VAULT 111';
    if (state.tab === 'INV') meta = 'SORT: ' + state.invSort;
    if (state.tab === 'DATA') meta = GAME_DATE;
    const items = list.map((name) => {
      const on = name === active;
      return '<button class="subtab' + (on ? ' is-active' : '') + '" type="button" role="tab" aria-selected="' + on + '" data-sub="' + name + '">' + name + '</button>';
    }).join('');
    el.subtabs.innerHTML = '<div class="subtabs__list" role="tablist" aria-label="' + state.tab + ' sections">' + items + '</div><div class="subtabs__meta">' + meta + '</div>';
  }

  function radioState() {
    const selected = D.RADIO_STATIONS[clamp(state.sel.station, 0, D.RADIO_STATIONS.length - 1)];
    const activeId = state.audio.activeStationId;
    const active = D.RADIO_STATIONS.find((st) => st.id === activeId) || selected;
    const live = !!state.audio.playing && !!A.isPlaying() && (!A.ctx || A.ctx.state === 'running');
    return { selected, active, live };
  }

  function shortStationName(name) {
    return name.replace(/\s+Radio$/i, '');
  }

  // The physical TUNE knob's amber index tracks the selected station on its 88–108 scale.
  function syncTuneKnob(freq) {
    if (!el.knobTune || typeof freq !== 'number') return;
    const deg = -75 + ((clamp(freq, 88, 108) - 88) / 20) * 150;
    el.knobTune.style.transform = 'rotate(' + deg.toFixed(1) + 'deg)';
  }

  function isStationLive(id) {
    const r = radioState();
    return r.live && state.audio.activeStationId === id;
  }

  function radioFootSeg() {
    const r = radioState();
    if (r.live) {
      return '<div class="foot-seg grow foot-seg--radio"><span class="onair-dot is-live"></span><span class="fv foot-small foot-clip">' + r.active.freq.toFixed(1) + ' ' + shortStationName(r.active.name).toUpperCase() + '</span></div>';
    }
    return '<div class="foot-seg grow foot-seg--radio"><span class="onair-dot"></span><span class="fv foot-small foot-clip dim">RADIO STANDBY</span></div>';
  }

  function renderFoot() {
    const p = state.player;
    let html = '';
    if (state.tab === 'STAT') {
      const xpPct = Math.round(clamp(p.xp / p.xpMax, 0, 1) * 100);
      html = '<div class="foot-seg fw-22"><span class="fk">HP</span><span class="fv">' + p.hp + '/' + p.hpMax + '</span></div>' +
        '<div class="foot-seg grow foot-seg--level"><span class="fk">LEVEL</span><span class="fv">' + p.level + '</span>' +
        '<div class="xp-track" role="progressbar" aria-label="Experience" aria-valuemin="0" aria-valuemax="' + p.xpMax + '" aria-valuenow="' + p.xp + '"><div class="xp-fill" style="width:' + xpPct + '%"></div></div></div>' +
        '<div class="foot-seg fw-22 foot-seg--right"><span class="fk">AP</span><span class="fv">' + p.ap + '/' + p.apMax + '</span></div>';
    } else if (state.tab === 'INV') {
      const w = totalWeight();
      const wTxt = w.toFixed(1).padStart(4, '0');
      const weapon = equippedWeapon();
      html = '<div class="foot-seg fw-28 foot-seg--weight">' + ICO.weight + '<span class="fv">' + wTxt + '/' + p.carryMax + '</span></div>' +
        '<div class="foot-seg fw-20">' + ICO.caps + '<span class="fv">' + p.caps + '</span></div>' +
        '<div class="foot-seg grow"><span class="fk">WEAPON</span><span class="fv foot-small foot-clip">' + (weapon ? weapon.name.toUpperCase() : 'UNARMED') + '</span></div>';
    } else if (state.tab === 'DATA') {
      const tracked = state.quests.find((q) => q.id === state.trackedQuestId);
      html = '<div class="foot-seg fw-22"><span class="fv foot-small">' + GAME_DATE + '</span></div>' +
        '<div class="foot-seg fw-18"><span class="fv foot-small">' + gameClock() + '</span></div>' +
        radioFootSeg() +
        '<div class="foot-seg fw-28 foot-seg--tracked"><span class="fv foot-small foot-clip">' + (tracked ? '◆ ' + tracked.name.toUpperCase() : 'NO TRACKED QUEST') + '</span></div>';
    } else if (state.tab === 'MAP') {
      const world = state.mapMode === 'WORLD';
      html = '<div class="foot-seg fw-22"><span class="fv foot-small">' + GAME_DATE + '</span></div>' +
        '<div class="foot-seg fw-18"><span class="fv foot-small">' + gameClock() + '</span></div>' +
        '<div class="foot-seg grow"><span class="fv foot-small" id="mapZoomVal">ZOOM ' + Math.round(ui.mapZoom * 100) + '%</span></div>' +
        '<div class="foot-seg foot-seg--toggle fw-27">' +
        '<button class="foot-toggle' + (world ? ' is-active' : '') + '" type="button" data-map-mode="WORLD" aria-pressed="' + world + '">WORLD MAP</button>' +
        '<button class="foot-toggle' + (!world ? ' is-active' : '') + '" type="button" data-map-mode="LOCAL" aria-pressed="' + (!world) + '">LOCAL MAP</button>' +
        '</div>';
    } else if (state.tab === 'RADIO') {
      const r = radioState();
      const volTxt = state.audio.soundOn ? state.audio.volume + '%' : 'MUTE';
      html = '<div class="foot-seg fw-20"><span class="fk">FM</span><span class="fv">' + r.selected.freq.toFixed(1) + '</span></div>' +
        '<div class="foot-seg fw-18"><span class="fk">VOL</span><span class="fv">' + volTxt + '</span></div>' +
        '<div class="foot-seg fw-20"><span class="onair-dot' + (r.live ? ' is-live' : '') + '"></span><span class="fv foot-small">' + (r.live ? 'ON AIR' : 'STANDBY') + '</span></div>' +
        '<div class="foot-seg grow"><span class="fv foot-small foot-clip">' + shortStationName(r.selected.name).toUpperCase() + '</span></div>';
    }
    el.foot.dataset.tab = state.tab;
    el.foot.innerHTML = html;
    const selectedStation = D.RADIO_STATIONS[clamp(state.sel.station, 0, D.RADIO_STATIONS.length - 1)];
    if (selectedStation) syncTuneKnob(selectedStation.freq);
    updateRadioIcon();
  }

  function renderHardwareState() {
    const rads = clamp(state.player.rads, 0, 100);
    if (el.radsNeedle) {
      el.radsNeedle.style.transform = 'rotate(' + (-56 + rads * 1.0).toFixed(1) + 'deg)';
    }
    const lit = state.audio.soundOn ? Math.ceil(state.audio.volume / 25) : 0;
    el.volTicks.forEach((tick, i) => tick.classList.toggle('is-lit', i < lit));
    const angle = -120 + (state.audio.volume / 100) * 240;
    if (el.knobVol) el.knobVol.style.setProperty('--vol-angle', angle.toFixed(1) + 'deg');
  }

  function updateRadioIcon() {
    if (!el.btnRadioShortcut) return;
    const r = radioState();
    el.btnRadioShortcut.classList.toggle('is-onair', ui.powered && r.live);
    el.btnRadioShortcut.title = r.live ? 'ON AIR · ' + r.active.freq.toFixed(1) + ' ' + r.active.name + ' — open radio' : 'Open radio';
  }

  function toast(message) {
    if (!el.toast) return;
    clearTimeout(ui.toastTimer);
    el.toast.textContent = message;
    el.toast.classList.add('is-visible');
    ui.toastTimer = setTimeout(hideToast, 2400);
  }

  function hideToast() {
    clearTimeout(ui.toastTimer);
    if (el.toast) el.toast.classList.remove('is-visible');
  }

  /* ======================================================================
     Derived inventory / character helpers
     ====================================================================== */
  function totalWeight() {
    const total = state.inventory.reduce((sum, it) => sum + it.weight * it.qty, 0);
    return Math.round(total * 10) / 10;
  }
  function equippedWeapon() { return state.inventory.find((it) => it.cat === 'WEAPONS' && it.equipped) || null; }
  function ammoFor(weapon) {
    if (!weapon) return '—';
    if (!weapon.ammoId) return '—';
    const ammo = state.inventory.find((it) => it.id === weapon.ammoId);
    return ammo ? String(ammo.qty) : '0';
  }
  function resistances() {
    const out = { dmg: 0, energy: 0, rad: 0 };
    state.inventory.forEach((it) => {
      if (it.cat === 'APPAREL' && it.equipped && it.res) {
        out.dmg += it.res.dmg || 0;
        out.energy += it.res.energy || 0;
        out.rad += it.res.rad || 0;
      }
    });
    return out;
  }
  function markerById(id) { return D.MARKERS.find((m) => m.id === id) || null; }
  function markerForQuest(id) { return D.MARKERS.find((m) => m.questId === id) || null; }

  /* ======================================================================
     View HTML
     ====================================================================== */
  function itemArtSvg(item) {
    return '<svg viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (D.ITEM_ICONS[item.icon] || D.ITEM_ICONS.bullet) + '</svg>';
  }
  function specialIconSvg(key) {
    return '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (D.SPECIAL_ICONS[key] || '') + '</svg>';
  }
  function emblemRing() {
    const cx = 75, cy = 75;
    let ticks = '';
    for (let i = 0; i < 48; i++) {
      const a = (i * 7.5 - 90) * Math.PI / 180;
      const major = i % 4 === 0;
      const r1 = major ? 60 : 63.5;
      const r2 = 67.5;
      ticks += '<line x1="' + (cx + r1 * Math.cos(a)).toFixed(1) + '" y1="' + (cy + r1 * Math.sin(a)).toFixed(1) +
        '" x2="' + (cx + r2 * Math.cos(a)).toFixed(1) + '" y2="' + (cy + r2 * Math.sin(a)).toFixed(1) +
        '" stroke="currentColor" stroke-width="' + (major ? 1.8 : 1) + '"/>';
    }
    return '<svg class="emblem__ring" viewBox="0 0 150 150" aria-hidden="true">' +
      '<circle cx="75" cy="75" r="72" fill="none" stroke="currentColor" stroke-width="1.2"/>' +
      '<circle cx="75" cy="75" r="55" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 4"/>' +
      ticks +
      '<path d="M75 3 V12 M75 138 V147 M3 75 H12 M138 75 H147" stroke="currentColor" stroke-width="2"/>' +
      '<circle cx="75" cy="75" r="45" fill="rgba(93,255,154,.055)" stroke="currentColor" stroke-width="1.5"/>' +
      '</svg>';
  }
  function pipsHtml(rank, max) {
    let out = '';
    for (let i = 0; i < max; i++) out += '<span class="row__pip' + (i < rank ? ' is-filled' : '') + '"></span>';
    return out;
  }
  function questRowIcon(status) {
    if (status === 'COMPLETED') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M7.8 12.2 L10.8 15.2 L16.5 9.3"/></svg>';
    }
    if (status === 'ACTIVE') {
      return '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5 L20.5 12 L12 20.5 L3.5 12 Z" fill-opacity=".28"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5 L20.5 12 L12 20.5 L3.5 12 Z"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/></svg>';
  }

  /* ---------------- STAT views ---------------- */
  function viewStatus() {
    const p = state.player;
    const w = equippedWeapon();
    const ammo = ammoFor(w);
    const res = resistances();
    const weaponArt = w ? itemArtSvg(w) : '';
    return '<div class="status-grid">' +
      '<div class="status-center">' +
        '<div class="mascot-wrap">' +
          '<span class="bracket bracket--l" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
          D.MASCOT_SVG +
          '<span class="bracket bracket--r" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
        '</div>' +
        '<div class="status-name"><span class="status-name__main">' + p.name.toUpperCase() + '</span><span class="status-name__sub">VAULT 111 · RESIDENT · LEVEL ' + p.level + '</span></div>' +
      '</div>' +
      '<div class="status-bottom">' +
        '<button class="status-equip" type="button" data-goto="INV:WEAPONS" aria-label="Open equipped weapon in the inventory">' +
          '<span class="status-equip__icon">' + weaponArt + '</span>' +
          '<span class="status-equip__text">' +
            '<span class="status-equip__label">EQUIPPED</span>' +
            '<span class="status-equip__name">' + (w ? w.name.toUpperCase() : 'UNARMED') + '</span>' +
            '<span class="status-equip__meta">' + (w ? 'DMG ' + w.dmg + ' · AMMO <b>' + ammo + '</b>' : 'NOTHING EQUIPPED') + '</span>' +
          '</span>' +
        '</button>' +
        '<button class="status-resists" type="button" data-goto="INV:APPAREL" aria-label="Open equipped apparel in the inventory">' +
          '<span class="resist">' + ICO.res.dmg + '<b>' + res.dmg + '</b><span>DAMAGE RES</span></span>' +
          '<span class="resist">' + ICO.res.energy + '<b>' + res.energy + '</b><span>ENERGY RES</span></span>' +
          '<span class="resist">' + ICO.res.rad + '<b>' + res.rad + '</b><span>RAD RES</span></span>' +
        '</button>' +
      '</div>' +
    '</div>';
  }

  function viewSpecial() {
    const idx = clamp(state.sel.special, 0, state.special.length - 1);
    state.sel.special = idx;
    const rows = state.special.map((s, i) =>
      '<button class="row' + (i === idx ? ' is-selected' : '') + '" type="button" role="option" aria-selected="' + (i === idx) + '" data-row="special" data-index="' + i + '">' +
        '<span class="row__label">' + s.name + '</span><span class="row__value">' + pad2(s.value) + '</span></button>'
    ).join('');
    const item = state.special[idx];
    return '<div class="split">' +
      '<div class="split__left"><div class="rowlist" role="listbox" aria-label="SPECIAL attributes">' + rows + '</div></div>' +
      '<div class="split__right"><div class="detail-special">' +
        '<div class="emblem">' + emblemRing() + '<span class="emblem__icon">' + specialIconSvg(item.key) + '</span></div>' +
        '<div class="detail-title">' + item.name.toUpperCase() + ' <small>BASE ' + pad2(item.value) + '</small></div>' +
        '<p class="detail-copy">' + item.desc + '</p>' +
        '<div class="mini-stats">' + item.mini.map((m) => '<span>' + m[0] + '<b>' + m[1] + '</b></span>').join('') + '</div>' +
      '</div></div>' +
    '</div>';
  }

  function viewPerks() {
    const idx = clamp(state.sel.perk, 0, state.perks.length - 1);
    state.sel.perk = idx;
    const rows = state.perks.map((perk, i) =>
      '<button class="row row--perk' + (i === idx ? ' is-selected' : '') + '" type="button" role="option" aria-selected="' + (i === idx) + '" data-row="perk" data-index="' + i + '">' +
        '<span class="row__icon">' + specialIconSvg(perk.icon) + '</span>' +
        '<span class="row__text"><span class="row__name">' + perk.name + '</span><span class="row__sub">' + perk.category + '</span></span>' +
        '<span class="row__pips">' + pipsHtml(perk.rank, perk.max) + '</span>' +
      '</button>'
    ).join('');
    const perk = state.perks[idx];
    return '<div class="split">' +
      '<div class="split__left"><div class="rowlist rowlist--perks" role="listbox" aria-label="Perks">' + rows + '</div></div>' +
      '<div class="split__right"><div class="detail-perk">' +
        '<div class="emblem emblem--sm">' + emblemRing() + '<span class="emblem__icon">' + specialIconSvg(perk.icon) + '</span></div>' +
        '<div class="detail-title">' + perk.name.toUpperCase() + ' <small>RANK ' + perk.rank + ' / ' + perk.max + '</small></div>' +
        '<div class="rank-row"><span class="pips">' + pipsHtml(perk.rank, perk.max) + '</span><span>' + perk.category + ' PERK</span></div>' +
        '<p class="detail-copy">' + perk.desc + '</p>' +
        '<div class="perk-effect">' + perk.effect + '</div>' +
        '<div class="perk-next">' + perk.next + '</div>' +
      '</div></div>' +
    '</div>';
  }

  /* ---------------- INV view ---------------- */
  function itemLines(item) {
    if (state.componentView) {
      const comps = item.components || [];
      if (!comps.length) return ['NO COMPONENTS'];
      return comps.map((c) => '<b>' + c[0] + '</b> ×' + c[1]);
    }
    if (item.cat === 'WEAPONS') {
      return ['DMG <b>' + item.dmg + '</b>', 'FIRE RATE <b>' + item.firerate + '</b>', 'RANGE <b>' + item.range + '</b>', 'ACCURACY <b>' + item.accuracy + '</b>'];
    }
    if (item.cat === 'APPAREL') {
      const r = item.res || { dmg: 0, energy: 0, rad: 0 };
      return ['DMG RES <b>' + r.dmg + '</b>', 'EN RES <b>' + r.energy + '</b>', 'RAD RES <b>' + r.rad + '</b>'];
    }
    if (item.cat === 'AID') {
      const e = item.effect || {};
      const labels = { hp: 'HP', ap: 'AP', rads: 'RADS' };
      const parts = Object.keys(e).map((k) => (e[k] > 0 ? '+' : '') + e[k] + ' ' + (labels[k] || k.toUpperCase()));
      return ['EFFECT <b>' + (parts.join(' · ') || 'NONE') + '</b>'];
    }
    if (item.cat === 'MISC') return [item.note || item.tagline || 'NO FURTHER DETAILS'];
    if (item.cat === 'JUNK') {
      const comps = item.components || [];
      return ['COMPONENTS <b>' + (comps.length ? comps.map((c) => c[0] + ' ×' + c[1]).join(' · ') : 'NONE') + '</b>'];
    }
    if (item.cat === 'MODS') return ['FITS <b>' + (item.applies || 'UNKNOWN') + '</b>'];
    return [item.tagline || ''];
  }

  function itemTable(item) {
    const rows = [];
    rows.push(['Weight', item.weight.toFixed(1)]);
    rows.push(['Value', String(item.value * item.qty)]);
    if (item.cat === 'WEAPONS') {
      rows.push(['Condition', item.condition + '/100']);
      rows.push(['Ammo', item.ammoId ? (ammoFor(item) + ' rds') : (item.ammoName || '—')]);
    } else if (item.cat === 'APPAREL') {
      rows.push(['Condition', item.condition + '/100']);
      rows.push(['Slot', item.slot ? item.slot.toUpperCase() : 'NONE']);
    } else {
      rows.push(['Qty', String(item.qty)]);
    }
    return rows.map((r) => '<div class="stat-row"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>').join('');
  }

  function primaryLabel(item) {
    if (!item) return 'INSPECT';
    if (item.cat === 'WEAPONS') return item.slot === 'weapon' ? (item.equipped ? 'UNEQUIP' : 'EQUIP') : 'INSPECT';
    if (item.cat === 'APPAREL') return item.slot ? (item.equipped ? 'UNEQUIP' : 'EQUIP') : 'INSPECT';
    if (item.cat === 'AID') return 'USE';
    if (item.cat === 'JUNK') return 'DROP';
    return 'INSPECT';
  }

  function viewInventory() {
    const cat = state.sub.INV;
    const items = getItems(cat);
    const idx = clamp(state.sel.item[cat], 0, Math.max(0, items.length - 1));
    state.sel.item[cat] = idx;
    const item = items[idx] || null;

    if (!item) {
      return '<div class="inv-wrap"><div class="inv-main"><div class="empty-state"><span class="empty-state__mark">◇</span><span class="empty-state__title">NO ITEMS IN THIS POCKET</span><span class="empty-state__sub">Switch category with Q / E or reset demo data from the manual.</span></div></div>' +
        '<div class="action-bar"><button class="ui-btn ui-btn--ghost" type="button" data-action="inv-sort">SORT: ' + state.invSort + '</button></div></div>';
    }

    const rows = items.map((it, i) => {
      const count = it.qty > 1 ? '<span class="row__count">(' + it.qty + ')</span>' : '';
      const eq = it.equipped ? '<span class="row__eq" aria-label="Equipped">E</span>' : '';
      return '<button class="row' + (i === idx ? ' is-selected' : '') + '" type="button" role="option" aria-selected="' + (i === idx) + '" data-row="item" data-index="' + i + '">' +
        '<span class="row__label">' + it.name + '</span>' + count + eq + '</button>';
    }).join('');

    const lines = itemLines(item);
    const lineHtml = lines.map((line) => '<li>' + line + '</li>').join('');
    let condTop = '';
    if (item.cat === 'WEAPONS' || item.cat === 'APPAREL') condTop = '<span class="item-stage__cond">CONDITION <b>' + item.condition + '%</b></span>';
    else if (item.qty > 1) condTop = '<span class="item-stage__cond">STACK <b>×' + item.qty + '</b></span>';
    else condTop = '<span class="item-stage__cond">' + item.cat + '</span>';
    const badge = item.equipped ? '<span class="item-stage__badge">EQUIPPED</span>' : '<span class="item-stage__badge">' + (state.componentView ? 'COMPONENTS' : cat) + '</span>';

    return '<div class="inv-wrap">' +
      '<div class="inv-main">' +
        '<div class="inv-left"><div class="rowlist rowlist--items" role="listbox" aria-label="' + cat + ' items">' + rows + '</div></div>' +
        '<div class="inv-right">' +
          '<div class="detail detail--inv">' +
            '<div class="item-stage">' +
              '<span class="item-stage__corner item-stage__corner--tl"></span><span class="item-stage__corner item-stage__corner--tr"></span>' +
              '<span class="item-stage__corner item-stage__corner--bl"></span><span class="item-stage__corner item-stage__corner--br"></span>' +
              condTop + badge +
              '<div class="item-art">' + itemArtSvg(item) + '</div>' +
              '<span class="item-stage__tag">' + (item.tagline || item.cat) + '</span>' +
            '</div>' +
            '<div class="item-info">' +
              '<h3 class="item-title">' + item.name.toUpperCase() + ' <small>' + (state.componentView ? 'COMPONENT VIEW' : cat) + '</small></h3>' +
              '<ul class="item-lines">' + lineHtml + '</ul>' +
              '<div class="stat-table">' + itemTable(item) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="action-bar">' +
        '<button class="ui-btn ui-btn--solid" type="button" data-action="inv-primary">' + primaryLabel(item) + '</button>' +
        '<button class="ui-btn ui-btn--ghost' + (state.componentView ? ' is-active' : '') + '" type="button" data-action="inv-components" aria-pressed="' + state.componentView + '">' + (state.componentView ? 'STAT VIEW' : 'COMPONENT VIEW') + '</button>' +
        '<button class="ui-btn ui-btn--ghost" type="button" data-action="inv-sort">SORT: ' + state.invSort + '</button>' +
        '<span class="action-bar__meta">' + items.length + ' ITEM' + (items.length === 1 ? '' : 'S') + (item.equipped ? ' · 1 EQUIPPED' : '') + '</span>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- DATA views ---------------- */
  function dataWrap(mainHtml, actionsHtml) {
    return '<div class="data-wrap"><div class="data-main">' + mainHtml + '</div>' + (actionsHtml ? '<div class="action-bar">' + actionsHtml + '</div>' : '') + '</div>';
  }

  function viewQuests() {
    const idx = clamp(state.sel.quest, 0, state.quests.length - 1);
    state.sel.quest = idx;
    const rows = state.quests.map((q, i) => {
      const tracked = q.id === state.trackedQuestId;
      return '<button class="row row--two' + (i === idx ? ' is-selected' : '') + '" type="button" role="option" aria-selected="' + (i === idx) + '" data-row="quest" data-index="' + i + '">' +
        '<span class="row__icon">' + questRowIcon(q.status) + '</span>' +
        '<span class="row__text"><span class="row__name">' + q.name + '</span><span class="row__sub">' + q.location.toUpperCase() + '</span></span>' +
        (tracked ? '<span class="row__track" aria-label="Tracked">◆</span>' : '') +
      '</button>';
    }).join('');
    const q = state.quests[idx];
    const tracked = q.id === state.trackedQuestId;
    const done = q.objectives.filter((o) => o.done).length;
    const statusPill = tracked ? '<span class="pill pill--tracked">◆ TRACKED</span>' : '<span class="pill">' + q.status + '</span>';
    const objectives = q.objectives.map((o) =>
      '<li class="objective' + (o.done ? ' is-done' : '') + '"><span class="objective__mark"></span><span>' + o.text + '</span></li>'
    ).join('');
    const main = '<div class="data-left"><div class="rowlist" role="listbox" aria-label="Quests">' + rows + '</div></div>' +
      '<div class="data-right"><div class="data-detail">' +
        '<div class="detail-kicker">' + statusPill + '<span>' + (q.status === 'COMPLETED' ? 'QUEST COMPLETE' : 'QUEST LOG') + '</span></div>' +
        '<h3 class="detail-h">' + q.name + '</h3>' +
        '<div class="detail-sub">GIVER <b>' + q.giver + '</b> &nbsp;·&nbsp; LOCATION <b>' + q.location + '</b></div>' +
        '<p class="detail-body">' + q.desc + '</p>' +
        '<div class="section-label">OBJECTIVES · ' + done + ' / ' + q.objectives.length + '</div>' +
        '<ul class="objectives">' + objectives + '</ul>' +
      '</div></div>';
    const active = state.quests.filter((x) => x.status === 'ACTIVE').length;
    const complete = state.quests.filter((x) => x.status === 'COMPLETED').length;
    const actions = '<button class="ui-btn ui-btn--solid" type="button" data-action="quest-track">' + (tracked ? 'UNTRACK QUEST' : 'TRACK QUEST') + '</button>' +
      '<button class="ui-btn ui-btn--ghost" type="button" data-action="quest-map">SHOW ON MAP</button>' +
      '<span class="action-bar__meta">' + active + ' ACTIVE · ' + complete + ' COMPLETED</span>';
    return dataWrap(main, actions);
  }

  function wsStat(iconKey, label, value) {
    return '<div class="ws-stat">' + wsIcon(iconKey) + '<span class="ws-stat__label">' + label + '</span><span class="ws-stat__val">' + value + '</span></div>';
  }

  function viewWorkshops() {
    const idx = clamp(state.sel.settlement, 0, state.settlements.length - 1);
    state.sel.settlement = idx;
    const rows = state.settlements.map((s, i) =>
      '<button class="row row--two' + (i === idx ? ' is-selected' : '') + '" type="button" role="option" aria-selected="' + (i === idx) + '" data-row="settlement" data-index="' + i + '">' +
        '<span class="row__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + D.MARKER_ICONS.house + '</svg></span>' +
        '<span class="row__text"><span class="row__name">' + s.name + '</span><span class="row__sub">POP ' + s.pop + ' · HAPPINESS ' + s.happiness + '%</span></span>' +
      '</button>'
    ).join('');
    const s = state.settlements[idx];
    const signed = (n) => (n > 0 ? '+' + n : String(n));
    const main = '<div class="data-left"><div class="rowlist" role="listbox" aria-label="Settlements">' + rows + '</div></div>' +
      '<div class="data-right"><div class="data-detail">' +
        '<div class="detail-kicker"><span class="pill">MINUTEMEN SETTLEMENT</span><span>WORKSHOP</span></div>' +
        '<h3 class="detail-h">' + s.name + '</h3>' +
        '<p class="detail-body">' + s.desc + '</p>' +
        '<div class="ws-grid">' +
          wsStat('pop', 'POPULATION', s.pop) +
          wsStat('food', 'FOOD', s.food) +
          wsStat('water', 'WATER', s.water) +
          wsStat('power', 'POWER', s.power) +
          wsStat('defense', 'DEFENSE', s.defense) +
          wsStat('beds', 'BEDS', s.beds) +
          '<div class="ws-happy">' + wsIcon('happy') + '<span class="ws-stat__label">HAPPINESS</span><div class="ws-bar" role="progressbar" aria-label="Happiness" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + s.happiness + '"><i style="width:' + s.happiness + '%"></i></div><span class="ws-stat__val">' + s.happiness + '%</span></div>' +
        '</div>' +
        '<div class="ws-balance"><span>FOOD BALANCE <b>' + signed(s.food - s.pop) + '</b></span><span>WATER BALANCE <b>' + signed(s.water - s.pop) + '</b></span><span>UNUSED POWER <b>' + signed(s.power - s.pop) + '</b></span></div>' +
      '</div></div>';
    const settlers = state.settlements.reduce((sum, x) => sum + x.pop, 0);
    const actions = '<button class="ui-btn ui-btn--ghost" type="button" data-action="shop-map">SHOW ON MAP</button>' +
      '<span class="action-bar__meta">' + state.settlements.length + ' SETTLEMENTS · ' + settlers + ' SETTLERS</span>';
    return dataWrap(main, actions);
  }

  function viewStats() {
    const idx = clamp(state.sel.statcat, 0, state.stats.length - 1);
    state.sel.statcat = idx;
    const rows = state.stats.map((c, i) =>
      '<button class="row row--perk' + (i === idx ? ' is-selected' : '') + '" type="button" role="option" aria-selected="' + (i === idx) + '" data-row="statcat" data-index="' + i + '">' +
        '<span class="row__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (D.MARKER_ICONS[c.icon] || D.MARKER_ICONS.diamond) + '</svg></span>' +
        '<span class="row__text"><span class="row__name">' + c.name + '</span><span class="row__sub">' + c.rows.length + ' RECORDS</span></span>' +
      '</button>'
    ).join('');
    const c = state.stats[idx];
    const statLines = c.rows.map(([name, value]) =>
      '<div class="statline"><span class="statline__name">' + name + '</span><span class="statline__dots"></span><span class="statline__val">' + value + '</span></div>'
    ).join('');
    const main = '<div class="data-left"><div class="rowlist" role="listbox" aria-label="Statistics categories">' + rows + '</div></div>' +
      '<div class="data-right"><div class="data-detail">' +
        '<div class="detail-kicker"><span class="pill">CAREER STATS</span><span>CATEGORY</span></div>' +
        '<h3 class="detail-h">' + c.name.toUpperCase() + '</h3>' +
        '<p class="detail-body">' + c.desc + '</p>' +
        '<div class="statlist">' + statLines + '</div>' +
      '</div></div>';
    return dataWrap(main, '');
  }

  /* ---------------- MAP view ---------------- */
  function viewMap() {
    const tracked = state.quests.find((q) => q.id === state.trackedQuestId);
    const trackedMarker = tracked ? markerForQuest(tracked.id) : null;
    const markersHtml = D.MARKERS.map((m) => {
      const isTracked = !!trackedMarker && trackedMarker.id === m.id;
      const selected = state.selectedMarker === m.id;
      const cls = 'map-marker' + (isTracked ? ' is-tracked' : '') + (selected ? ' is-selected' : '') + (m.questId ? ' is-quest' : '');
      return '<button class="' + cls + '" type="button" data-marker="' + m.id + '" style="left:' + m.x + 'px;top:' + m.y + 'px" aria-label="' + m.name + '" aria-pressed="' + selected + '">' +
        '<span class="map-marker__disc"></span>' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (D.MARKER_ICONS[m.icon] || D.MARKER_ICONS.diamond) + '</svg>' +
        '<span class="map-marker__label">' + m.name + '</span>' +
      '</button>';
    }).join('');

    const selected = markerById(state.selectedMarker);
    let card = '';
    if (selected) {
      const quest = selected.questId ? state.quests.find((q) => q.id === selected.questId) : null;
      const settlement = selected.settlementId ? state.settlements.find((s) => s.id === selected.settlementId) : null;
      let status = selected.type;
      if (quest) status = quest.status + ' QUEST · ' + quest.name.toUpperCase() + (quest.id === state.trackedQuestId ? ' · TRACKED' : '');
      if (settlement) status = 'SETTLEMENT · POP ' + settlement.pop + ' · HAPPINESS ' + settlement.happiness + '%';
      const wpActive = state.waypoint === selected.id;
      card = '<div class="map-card" role="dialog" aria-label="' + selected.name + ' information">' +
        '<div class="map-card__head">' +
          '<span class="map-card__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (D.MARKER_ICONS[selected.icon] || D.MARKER_ICONS.diamond) + '</svg></span>' +
          '<div><h3 class="map-card__title">' + selected.name + '</h3><span class="map-card__type">' + selected.type + '</span></div>' +
          '<button class="map-card__close" type="button" data-action="marker-close" aria-label="Close location information">×</button>' +
        '</div>' +
        '<p class="map-card__desc">' + selected.desc + '</p>' +
        '<p class="map-card__status">' + status + '</p>' +
        '<div class="map-card__actions">' +
          '<button class="ui-btn ' + (wpActive ? 'ui-btn--ghost is-active' : 'ui-btn--solid') + '" type="button" data-action="waypoint-toggle">' + (wpActive ? 'CLEAR ROUTE' : 'SET WAYPOINT') + '</button>' +
          (quest ? '<button class="ui-btn ui-btn--ghost" type="button" data-action="marker-quest">OPEN QUEST</button>' : '') +
          (settlement ? '<button class="ui-btn ui-btn--ghost" type="button" data-action="marker-workshop">OPEN WORKSHOP</button>' : '') +
        '</div>' +
      '</div>';
    } else {
      card = state.mapMode === 'LOCAL' ? '' : '<div class="map-empty" aria-hidden="true"><span>◇</span> SELECT A MARKER TO INSPECT</div>';
    }

    return '<div class="map-wrap">' +
      '<div class="map-viewport" id="mapViewport" tabindex="0" aria-label="Commonwealth map. Drag to pan. Use the plus and minus buttons to zoom, and select markers for details.">' +
        '<div class="map-stage" id="mapStage">' +
          D.MAP_SVG +
          '<div class="map-player" style="left:' + D.PLAYER_POS.x + 'px;top:' + D.PLAYER_POS.y + 'px" aria-hidden="true"></div>' +
          '<div class="map-markers">' + markersHtml + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="map-tools">' +
        '<button class="map-tool" type="button" data-action="map-zoom-in" aria-label="Zoom in" title="Zoom in [+]">+</button>' +
        '<button class="map-tool" type="button" data-action="map-zoom-out" aria-label="Zoom out" title="Zoom out [−]">−</button>' +
        '<button class="map-tool" type="button" data-action="map-recenter" aria-label="Recentre map" title="Recentre [0]"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22"/></svg></button>' +
      '</div>' +
      '<div class="map-hint" aria-hidden="true">DRAG TO PAN · WHEEL TO ZOOM</div>' +
      card +
    '</div>';
  }

  /* ---------------- RADIO view ---------------- */
  function buildDial(freq) {
    const cx = 165, cy = 152, r = 126;
    const pt = (deg, rad) => [cx + rad * Math.cos((deg * Math.PI) / 180), cy + rad * Math.sin((deg * Math.PI) / 180)];
    const p1 = pt(-160, r + 4), p2 = pt(-20, r + 4);
    const p3 = pt(-20, r - 4), p4 = pt(-160, r - 4);
    let ticks = '';
    let labels = '';
    for (let half = 0; half <= 40; half++) {
      const f = 88 + half * 0.5;
      const isInt = half % 2 === 0;
      const isMajor = isInt && Math.round(f) % 2 === 0;
      const deg = -160 + ((f - 88) / 20) * 140;
      const r1 = isMajor ? 116 : (isInt ? 120 : 123);
      const r2 = 130;
      const a = pt(deg, r1), b = pt(deg, r2);
      ticks += '<line class="dial-tick' + (isMajor ? ' dial-tick--major' : '') + '" x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '"/>';
      if (isMajor && Math.round(f) % 4 === 0) {
        const l = pt(deg, r + 25);
        labels += '<text class="dial-label" x="' + l[0].toFixed(1) + '" y="' + (l[1] + 4).toFixed(1) + '">' + Math.round(f) + '</text>';
      }
    }
    const rot = ((freq - 88) / 20) * 140 - 70;
    return '<svg class="tuner__dial" viewBox="0 0 330 170" aria-hidden="true">' +
      '<path class="dial-arc" d="M ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' A ' + (r + 4) + ' ' + (r + 4) + ' 0 0 1 ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) + '"/>' +
      '<path class="dial-arc dial-arc--inner" d="M ' + p3[0].toFixed(1) + ' ' + p3[1].toFixed(1) + ' A ' + (r - 4) + ' ' + (r - 4) + ' 0 0 0 ' + p4[0].toFixed(1) + ' ' + p4[1].toFixed(1) + '"/>' +
      ticks + labels +
      '<g class="dial-needle" transform="rotate(' + rot.toFixed(2) + ' ' + cx + ' ' + cy + ')">' +
        '<line x1="' + cx + '" y1="' + (cy - 82) + '" x2="' + cx + '" y2="' + (cy - 114) + '"/>' +
        '<path d="M ' + (cx - 6.5) + ' ' + (cy - 106) + ' L ' + cx + ' ' + (cy - 123) + ' L ' + (cx + 6.5) + ' ' + (cy - 106) + ' Z" fill="currentColor" stroke="none"/>' +
      '</g>' +
    '</svg>';
  }

  function viewRadio() {
    const idx = clamp(state.sel.station, 0, D.RADIO_STATIONS.length - 1);
    state.sel.station = idx;
    const st = D.RADIO_STATIONS[idx];
    const live = isStationLive(st.id);
    const rows = D.RADIO_STATIONS.map((s, i) => {
      const selected = i === idx;
      const onAir = isStationLive(s.id);
      let pips = '';
      for (let k = 0; k < 5; k++) pips += '<i class="' + (k < s.signal ? 'is-on' : '') + '"></i>';
      const status = onAir ? '<span class="station__live"></span>ON AIR' : '<span class="signal-pips" aria-label="Signal ' + s.signal + ' of 5">' + pips + '</span>';
      return '<button class="station' + (selected ? ' is-selected' : '') + '" type="button" data-row="station" data-index="' + i + '" aria-pressed="' + selected + '">' +
        '<span class="station__top"><span class="station__name">' + s.name + '</span><span class="station__freq">' + s.freq.toFixed(1) + '</span></span>' +
        '<span class="station__bottom"><span class="station__desc">' + s.desc + '</span><span class="station__status">' + status + '</span></span>' +
      '</button>';
    }).join('');
    let bars = '';
    for (let i = 0; i < 7; i++) bars += '<i></i>';
    const volTxt = state.audio.soundOn ? state.audio.volume + '%' : 'MUTE';

    const main = '<div class="radio-wrap' + (live ? ' is-live' : '') + '">' +
      '<div class="radio-main">' +
        '<div class="radio-left"><div class="radio-list" role="group" aria-label="Radio stations">' + rows + '</div></div>' +
        '<div class="radio-right">' +
          '<div class="tuner">' +
            '<div class="tuner__state' + (live ? ' is-live' : '') + '"><span class="onair-dot' + (live ? ' is-live' : '') + '"></span>' + (live ? 'ON AIR' : 'STANDBY') + '</div>' +
            buildDial(st.freq) +
            '<div class="tuner__readout"><span class="tuner__freq"><small>FM</small>' + st.freq.toFixed(1) + '</span><span class="tuner__station">' + st.name.toUpperCase() + '</span></div>' +
          '</div>' +
          '<div class="wave-panel">' +
            '<div class="wave-panel__label"><span>DEMODULATED SIGNAL</span><span>' + (live ? 'LIVE · SYNTH' : 'NO CARRIER') + '</span></div>' +
            '<canvas id="radioScope" width="640" height="150" aria-hidden="true"></canvas>' +
          '</div>' +
          '<div class="now-playing">' +
            '<div class="now-playing__text">' +
              '<span class="now-playing__kicker">' + (live ? 'NOW PLAYING · ' : 'STANDBY PREVIEW · ') + st.genre + '</span>' +
              '<span class="now-playing__title">' + st.nowPlaying + '</span>' +
              '<span class="now-playing__artist">' + st.artist + '</span>' +
            '</div>' +
            '<div class="now-playing__bars" aria-hidden="true">' + bars + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="action-bar">' +
        '<button class="ui-btn ' + (live ? 'ui-btn--ghost' : 'ui-btn--solid') + '" type="button" data-action="radio-toggle">' + (live ? 'STOP' : 'TUNE IN') + '</button>' +
        '<button class="ui-btn ui-btn--ghost" type="button" data-action="radio-scan">SCAN</button>' +
        '<button class="ui-btn ui-btn--ghost" type="button" data-action="vol-cycle">VOL ' + volTxt + '</button>' +
        '<span class="action-bar__meta">SYNTH DEMO BROADCASTS · NO RECORDINGS</span>' +
      '</div>' +
    '</div>';
    return main;
  }

  /* ======================================================================
     View orchestration
     ====================================================================== */
  function contextKey() {
    return state.tab + ':' + ((state.tab === 'STAT' || state.tab === 'INV' || state.tab === 'DATA') ? state.sub[state.tab] : '');
  }

  function renderView(opts) {
    opts = opts || {};
    stopRadioScope();
    const prevScroll = el.view.scrollTop;
    const prevRow = el.view.querySelector('.rowlist');
    const prevRowScroll = prevRow ? prevRow.scrollTop : 0;
    const key = contextKey();
    const same = key === ui.lastContextKey && !opts.resetScroll;

    let html = '';
    if (state.tab === 'STAT') {
      html = state.sub.STAT === 'SPECIAL' ? viewSpecial() : state.sub.STAT === 'PERKS' ? viewPerks() : viewStatus();
    } else if (state.tab === 'INV') {
      html = viewInventory();
    } else if (state.tab === 'DATA') {
      html = state.sub.DATA === 'WORKSHOPS' ? viewWorkshops() : state.sub.DATA === 'STATS' ? viewStats() : viewQuests();
    } else if (state.tab === 'MAP') {
      html = viewMap();
    } else if (state.tab === 'RADIO') {
      html = viewRadio();
    }
    el.view.innerHTML = html;
    el.view.dataset.view = state.tab + (D.SUBTABS[state.tab] && D.SUBTABS[state.tab].length ? '-' + state.sub[state.tab] : '');
    el.view.setAttribute('aria-label', state.tab + ' panel');

    if (same) {
      el.view.scrollTop = prevScroll;
      const row = el.view.querySelector('.rowlist');
      if (row) row.scrollTop = prevRowScroll;
    } else {
      el.view.scrollTop = 0;
    }
    // Keep the selected row visible inside a scrolled list (especially on phones).
    const selectedRow = el.view.querySelector('.rowlist .row.is-selected');
    if (selectedRow && selectedRow.parentElement) {
      const list = selectedRow.parentElement;
      const top = selectedRow.offsetTop;
      const bottom = top + selectedRow.offsetHeight;
      if (top < list.scrollTop) list.scrollTop = top;
      else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
    }
    ui.lastContextKey = key;

    if (state.tab === 'MAP') initMap();
    if (state.tab === 'RADIO') initRadioScope();
  }

  function renderAll() {
    syncChrome();
    renderSubtabs();
    renderView();
    renderFoot();
    renderHardwareState();
  }

  /* ======================================================================
     Navigation
     ====================================================================== */
  function setTab(tab) {
    if (!D.TABS.includes(tab) || state.tab === tab) return;
    state.tab = tab;
    if (tab === 'MAP') ui.mapResetOnInit = true;
    saveState();
    syncChrome();
    renderSubtabs();
    renderView({ resetScroll: true });
    renderFoot();
    renderHardwareState();
    sweep();
    A.blip('tab');
  }

  function cycleTab(dir) {
    const i = D.TABS.indexOf(state.tab);
    const next = D.TABS[(i + dir + D.TABS.length) % D.TABS.length];
    setTab(next);
  }

  function jumpTo(tab, sub) {
    if (!D.TABS.includes(tab)) return;
    if (sub && (D.SUBTABS[tab] || []).includes(sub)) state.sub[tab] = sub;
    if (state.tab === tab) {
      saveState();
      renderSubtabs();
      renderView({ resetScroll: true });
      renderFoot();
      renderHardwareState();
      sweep();
      A.blip('tab');
    } else {
      setTab(tab);
    }
  }

  function setSub(sub) {
    const list = D.SUBTABS[state.tab] || [];
    if (!list.includes(sub) || state.sub[state.tab] === sub) return;
    state.sub[state.tab] = sub;
    saveState();
    renderSubtabs();
    renderView({ resetScroll: true });
    renderFoot();
    renderHardwareState();
    sweep();
    A.blip('tab');
  }

  function cycleSub(dir) {
    const list = D.SUBTABS[state.tab] || [];
    if (!list.length) return;
    const i = list.indexOf(state.sub[state.tab]);
    setSub(list[(i + dir + list.length) % list.length]);
  }

  /* ======================================================================
     Row selection + primary actions
     ====================================================================== */
  function selectRow(type, index) {
    if (!ui.powered || ui.booting) return;
    let list, current, apply;
    if (type === 'special') {
      list = state.special; current = state.sel.special;
      apply = (n) => { state.sel.special = n; };
    } else if (type === 'perk') {
      list = state.perks; current = state.sel.perk;
      apply = (n) => { state.sel.perk = n; };
    } else if (type === 'item') {
      const cat = state.sub.INV;
      list = getItems(cat); current = state.sel.item[cat];
      apply = (n) => { state.sel.item[cat] = n; };
    } else if (type === 'quest') {
      list = state.quests; current = state.sel.quest;
      apply = (n) => { state.sel.quest = n; };
    } else if (type === 'settlement') {
      list = state.settlements; current = state.sel.settlement;
      apply = (n) => { state.sel.settlement = n; };
    } else if (type === 'statcat') {
      list = state.stats; current = state.sel.statcat;
      apply = (n) => { state.sel.statcat = n; };
    } else {
      return;
    }
    if (!list || !list.length) return;
    const next = clamp(index, 0, list.length - 1);
    if (next === current) return;
    apply(next);
    saveState();
    renderView();
    A.blip('select');
  }

  function stepRow(dir) {
    if (state.tab === 'STAT') {
      if (state.sub.STAT === 'SPECIAL') selectRow('special', state.sel.special + dir);
      else if (state.sub.STAT === 'PERKS') selectRow('perk', state.sel.perk + dir);
    } else if (state.tab === 'INV') {
      const cat = state.sub.INV;
      selectRow('item', state.sel.item[cat] + dir);
    } else if (state.tab === 'DATA') {
      if (state.sub.DATA === 'QUESTS') selectRow('quest', state.sel.quest + dir);
      else if (state.sub.DATA === 'WORKSHOPS') selectRow('settlement', state.sel.settlement + dir);
      else selectRow('statcat', state.sel.statcat + dir);
    } else if (state.tab === 'RADIO') {
      const n = D.RADIO_STATIONS.length;
      const next = ((state.sel.station + dir) % n + n) % n;
      activateStation(next, { play: state.audio.playing, toast: state.audio.playing });
    }
  }

  function primaryAction() {
    if (!ui.powered || ui.booting) return;
    if (state.tab === 'INV') { invPrimary(); return; }
    if (state.tab === 'DATA') {
      if (state.sub.DATA === 'QUESTS') toggleTrackQuest();
      else if (state.sub.DATA === 'WORKSHOPS') showSettlementOnMap();
      return;
    }
    if (state.tab === 'MAP') {
      if (state.selectedMarker) toggleWaypoint();
      else toast('SELECT A MARKER TO SET A WAYPOINT');
      return;
    }
    if (state.tab === 'RADIO') { toggleRadio(); return; }
    if (state.tab === 'STAT') A.blip('select');
  }

  /* ---------------- Inventory actions ---------------- */
  function invPrimary() {
    const cat = state.sub.INV;
    const items = getItems(cat);
    const idx = clamp(state.sel.item[cat], 0, Math.max(0, items.length - 1));
    const item = items[idx];
    if (!item) return;

    let changed = false;
    let message = '';

    if ((item.cat === 'WEAPONS' && item.slot === 'weapon') || (item.cat === 'APPAREL' && item.slot)) {
      if (item.equipped) {
        item.equipped = false;
        message = item.name.toUpperCase() + ' UNEQUIPPED';
      } else {
        state.inventory.forEach((it) => {
          if (it.cat === item.cat && it.slot === item.slot) it.equipped = (it.id === item.id);
        });
        message = item.name.toUpperCase() + ' EQUIPPED';
      }
      changed = true;
    } else if (item.cat === 'AID') {
      const p = state.player;
      const changes = [];
      const e = item.effect || {};
      if (e.hp) {
        const before = p.hp;
        p.hp = clamp(p.hp + e.hp, 0, p.hpMax);
        const d = p.hp - before;
        if (d !== 0) changes.push('HP ' + (d > 0 ? '+' : '') + d);
      }
      if (e.ap) {
        const before = p.ap;
        p.ap = clamp(p.ap + e.ap, 0, p.apMax);
        const d = p.ap - before;
        if (d !== 0) changes.push('AP ' + (d > 0 ? '+' : '') + d);
      }
      if (e.rads) {
        const before = p.rads;
        p.rads = clamp(p.rads + e.rads, 0, 999);
        const d = p.rads - before;
        if (d !== 0) changes.push('RADS ' + (d > 0 ? '+' : '') + d);
      }
      item.qty -= 1;
      if (item.qty <= 0) state.inventory = state.inventory.filter((it) => it.id !== item.id);
      state.sel.item[cat] = clamp(idx, 0, Math.max(0, getItems(cat).length - 1));
      message = item.name.toUpperCase() + ' USED' + (changes.length ? ' · ' + changes.join(' · ') : ' · NO CHANGE');
      changed = true;
    } else if (item.cat === 'JUNK') {
      item.qty -= 1;
      if (item.qty <= 0) state.inventory = state.inventory.filter((it) => it.id !== item.id);
      state.sel.item[cat] = clamp(idx, 0, Math.max(0, getItems(cat).length - 1));
      message = item.name.toUpperCase() + ' DROPPED · 1 REMOVED';
      changed = true;
    } else {
      message = item.note || (item.name.toUpperCase() + ' · ' + (item.tagline || 'NOTHING MORE TO REPORT'));
    }

    saveState();
    if (changed) renderAll();
    A.blip(changed ? 'confirm' : 'select');
    toast(message);
  }

  function cycleInvSort() {
    const cat = state.sub.INV;
    const items = getItems(cat);
    const current = items[state.sel.item[cat]];
    const currentId = current ? current.id : null;
    const next = SORT_STEPS[(SORT_STEPS.indexOf(state.invSort) + 1) % SORT_STEPS.length];
    state.invSort = next;
    if (currentId) {
      const ni = getItems(cat).findIndex((it) => it.id === currentId);
      if (ni >= 0) state.sel.item[cat] = ni;
    }
    saveState();
    renderSubtabs();
    renderView();
    renderFoot();
    A.blip('select');
    toast('SORTED BY ' + state.invSort);
  }

  function toggleComponents() {
    state.componentView = !state.componentView;
    saveState();
    renderView();
    A.blip('select');
    toast(state.componentView ? 'COMPONENT VIEW ON' : 'STAT VIEW ON');
  }

  /* ---------------- Quest / workshop actions ---------------- */
  function toggleTrackQuest() {
    const q = state.quests[state.sel.quest];
    if (!q) return;
    let message;
    if (state.trackedQuestId === q.id) {
      state.trackedQuestId = null;
      message = 'UNTRACKED · ' + q.name.toUpperCase();
    } else {
      state.trackedQuestId = q.id;
      message = 'TRACKING · ' + q.name.toUpperCase();
    }
    saveState();
    renderAll();
    A.blip('confirm');
    toast(message);
  }

  function showQuestOnMap() {
    const q = state.quests[state.sel.quest];
    if (!q) return;
    openMarkerOnMap(q.markerId, 1.55);
  }

  function showSettlementOnMap() {
    const s = state.settlements[state.sel.settlement];
    if (!s) return;
    openMarkerOnMap(s.markerId, 1.6);
  }

  /* ---------------- Radio actions ---------------- */
  function activateStation(index, opts) {
    opts = opts || {};
    if (!ui.powered || ui.booting) return;
    const n = D.RADIO_STATIONS.length;
    const i = ((index % n) + n) % n;
    const st = D.RADIO_STATIONS[i];
    const prev = state.sel.station;

    state.sel.station = i;
    state.audio.stationId = st.id;

    let live = false;
    if (opts.play === true) {
      const ok = A.tune(st.id);
      if (ok) {
        state.audio.playing = true;
        state.audio.activeStationId = st.id;
        live = true;
      } else {
        state.audio.playing = false;
        saveState();
        A.blip('error');
        toast('AUDIO IS UNAVAILABLE IN THIS BROWSER');
        renderAll();
        return;
      }
    }

    saveState();
    renderAll();
    if (live) {
      A.blip('tune');
      if (opts.toast !== false) toast('TUNED · ' + st.freq.toFixed(1) + ' ' + st.name.toUpperCase());
      refreshWhenAudioRuns(st.id);
    } else if (prev !== i) {
      A.blip('select');
    }
  }

  function refreshWhenAudioRuns(stationId) {
    if (!A.ctx || A.ctx.state === 'running') return;
    A.whenRunning(() => {
      if (!ui.powered || !state.audio.playing || state.audio.activeStationId !== stationId) return;
      if (state.tab === 'RADIO') renderAll();
      else { renderFoot(); updateRadioIcon(); }
    });
  }

  function selectStation(index, opts) {
    activateStation(index, opts);
  }

  function toggleRadio() {
    if (state.audio.playing) {
      state.audio.playing = false;
      A.stop();
      saveState();
      renderAll();
      A.blip('select');
      toast('RADIO STANDBY');
      return;
    }
    const st = D.RADIO_STATIONS[state.sel.station];
    if (!st) return;
    const ok = A.tune(st.id);
    if (!ok) { A.blip('error'); toast('AUDIO IS UNAVAILABLE IN THIS BROWSER'); return; }
    state.audio.playing = true;
    state.audio.activeStationId = st.id;
    saveState();
    renderAll();
    A.blip('tune');
    toast('ON AIR · ' + st.freq.toFixed(1) + ' ' + st.name.toUpperCase());
    refreshWhenAudioRuns(st.id);
  }

  function scanStations() {
    const next = (state.sel.station + 1) % D.RADIO_STATIONS.length;
    const st = D.RADIO_STATIONS[next];
    activateStation(next, { play: true, toast: false });
    if (state.audio.playing) {
      A.blip('tune');
      toast('SCANNING · ' + st.freq.toFixed(1) + ' ' + st.name.toUpperCase());
    }
  }

  function cycleTuneKnob() {
    if (!ui.powered || ui.booting) return;
    const next = (state.sel.station + 1) % D.RADIO_STATIONS.length;
    activateStation(next, { play: true, toast: true });
  }

  function cycleVolume() {
    if (!ui.powered || ui.booting) return;
    const cur = VOLUME_STEPS.indexOf(state.audio.volume);
    const next = VOLUME_STEPS[(cur + 1) % VOLUME_STEPS.length];
    state.audio.volume = next;
    state.audio.soundOn = true;
    A.setEnabled(true);
    A.setVolume(next);
    saveState();
    renderAll();
    A.blip('select');
    toast('VOLUME ' + next + '%');
  }

  function toggleSound() {
    state.audio.soundOn = !state.audio.soundOn;
    A.setEnabled(state.audio.soundOn);
    if (state.audio.soundOn) A.setVolume(state.audio.volume);
    saveState();
    renderAll();
    A.blip('confirm');
    toast(state.audio.soundOn ? 'SOUND ON · VOLUME ' + state.audio.volume + '%' : 'SOUND MUTED');
  }

  /* ---------------- Map runtime ---------------- */
  function recomputeMapFit() {
    if (!ui.mapViewport || !ui.mapViewport.isConnected) return;
    const w = Math.max(1, ui.mapViewport.clientWidth);
    const h = Math.max(1, ui.mapViewport.clientHeight);
    ui.mapFit = Math.max(w / 1000, h / 560);
  }

  function clampMapPan() {
    if (!ui.mapViewport || !ui.mapViewport.isConnected) return;
    const vw = ui.mapViewport.clientWidth;
    const vh = ui.mapViewport.clientHeight;
    const cw = 1000 * ui.mapFit * ui.mapZoom;
    const ch = 560 * ui.mapFit * ui.mapZoom;
    const maxX = Math.max(0, (cw - vw) / 2);
    const maxY = Math.max(0, (ch - vh) / 2);
    ui.mapPanX = clamp(ui.mapPanX, -maxX, maxX);
    ui.mapPanY = clamp(ui.mapPanY, -maxY, maxY);
  }

  function applyMapTransform(glide) {
    if (!ui.mapStage || !ui.mapStage.isConnected) return;
    const scale = ui.mapFit * ui.mapZoom;
    ui.mapStage.style.setProperty('--marker-scale', (1 / scale).toFixed(5));
    ui.mapStage.classList.toggle('is-gliding', !!glide);
    ui.mapStage.style.transform = 'translate(' + ui.mapPanX.toFixed(2) + 'px, ' + ui.mapPanY.toFixed(2) + 'px) scale(' + scale.toFixed(5) + ')';
    const zoomEl = document.getElementById('mapZoomVal');
    if (zoomEl) zoomEl.textContent = 'ZOOM ' + Math.round(ui.mapZoom * 100) + '%';
    if (glide) {
      clearTimeout(ui.mapGlideTimer);
      ui.mapGlideTimer = setTimeout(() => {
        if (ui.mapStage) ui.mapStage.classList.remove('is-gliding');
      }, 480);
    }
  }

  function setMapViewForMode(mode, glide) {
    recomputeMapFit();
    ui.mapZoom = mode === 'LOCAL' ? 2.2 : 1;
    if (mode === 'LOCAL') {
      ui.mapPanX = -(D.PLAYER_POS.x - 500) * ui.mapFit * ui.mapZoom;
      ui.mapPanY = -(D.PLAYER_POS.y - 280) * ui.mapFit * ui.mapZoom;
    } else {
      ui.mapPanX = 0;
      ui.mapPanY = 0;
    }
    clampMapPan();
    applyMapTransform(glide);
  }

  function refreshMapFit(glide) {
    if (!ui.mapViewport || !ui.mapViewport.isConnected) return;
    recomputeMapFit();
    clampMapPan();
    applyMapTransform(!!glide);
  }

  function initMap() {
    ui.mapViewport = document.getElementById('mapViewport');
    ui.mapStage = document.getElementById('mapStage');
    if (!ui.mapViewport || !ui.mapStage) return;
    recomputeMapFit();

    if (ui.pendingMapFocus) {
      const f = ui.pendingMapFocus;
      ui.pendingMapFocus = null;
      ui.mapResetOnInit = false;
      ui.mapZoom = clamp(f.zoom || 1.55, 1, 3.2);
      ui.mapPanX = -(f.x - 500) * ui.mapFit * ui.mapZoom;
      ui.mapPanY = -(f.y - 280) * ui.mapFit * ui.mapZoom;
      clampMapPan();
      applyMapTransform(true);
    } else if (ui.mapResetOnInit) {
      ui.mapResetOnInit = false;
      setMapViewForMode(state.mapMode, true);
    } else {
      ui.mapZoom = clamp(ui.mapZoom, 1, 3.2);
      clampMapPan();
      applyMapTransform(false);
    }
    renderWaypoint();
    bindMapInteractions();
  }

  function bindMapInteractions() {
    const vp = ui.mapViewport;
    if (!vp) return;

    vp.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      if (e.target.closest('.map-card, .map-tools, .map-marker')) return;
      ui.mapDrag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, px: ui.mapPanX, py: ui.mapPanY };
      vp.classList.add('is-dragging');
      try { vp.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    });
    vp.addEventListener('pointermove', (e) => {
      const d = ui.mapDrag;
      if (!d || d.id !== e.pointerId) return;
      const dx = (e.clientX - d.sx) / ui.rigScale;
      const dy = (e.clientY - d.sy) / ui.rigScale;
      ui.mapPanX = d.px + dx;
      ui.mapPanY = d.py + dy;
      clampMapPan();
      applyMapTransform(false);
    });
    const endDrag = (e) => {
      const d = ui.mapDrag;
      if (!d || (e && d.id !== e.pointerId)) return;
      ui.mapDrag = null;
      vp.classList.remove('is-dragging');
      try { vp.releasePointerCapture(d.id); } catch (err) { /* noop */ }
    };
    vp.addEventListener('pointerup', endDrag);
    vp.addEventListener('pointercancel', endDrag);

    vp.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.13 : 0.885;
      ui.mapZoom = clamp(ui.mapZoom * factor, 1, 3.2);
      clampMapPan();
      applyMapTransform(false);
    }, { passive: false });

    vp.addEventListener('dblclick', (e) => {
      if (e.target.closest('.map-card, .map-tools, .map-marker')) return;
      zoomMap(1.25, true);
    });
  }

  function zoomMap(factor, glide) {
    if (state.tab !== 'MAP') return;
    ui.mapZoom = clamp(ui.mapZoom * factor, 1, 3.2);
    clampMapPan();
    applyMapTransform(!!glide);
    A.blip('select');
  }

  function recenterMap() {
    if (state.tab !== 'MAP') return;
    setMapViewForMode(state.mapMode, true);
    A.blip('select');
  }

  function setMapMode(mode) {
    if (!['WORLD', 'LOCAL'].includes(mode)) return;
    state.mapMode = mode;
    state.selectedMarker = null;
    ui.mapResetOnInit = true;
    saveState();
    renderAll();
    A.blip('tab');
  }

  function selectMarker(id) {
    if (!ui.powered || ui.booting) return;
    const m = markerById(id);
    if (!m) return;
    state.selectedMarker = state.selectedMarker === id ? null : id;
    saveState();
    renderView();
    A.blip(state.selectedMarker ? 'confirm' : 'select');
  }

  function closeMarker() {
    if (!state.selectedMarker) return;
    state.selectedMarker = null;
    saveState();
    renderView();
    A.blip('select');
  }

  function waypointToggle() {
    const m = markerById(state.selectedMarker);
    if (!m) return;
    let message;
    if (state.waypoint === m.id) {
      state.waypoint = null;
      message = 'ROUTE CLEARED';
    } else {
      state.waypoint = m.id;
      message = 'WAYPOINT SET · ' + m.name.toUpperCase();
    }
    saveState();
    renderView();
    A.blip('confirm');
    toast(message);
  }

  function renderWaypoint() {
    const group = document.getElementById('mapWaypoints');
    if (!group) return;
    const m = markerById(state.waypoint);
    if (!m) { group.innerHTML = ''; return; }
    const s = D.PLAYER_POS, e = { x: m.x, y: m.y };
    const dx = e.x - s.x, dy = e.y - s.y;
    const mx = (s.x + e.x) / 2 - dy * 0.17;
    const my = (s.y + e.y) / 2 + dx * 0.17;
    group.innerHTML = '<path class="m-waypoint" d="M ' + s.x + ' ' + s.y + ' Q ' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + e.x + ' ' + e.y + '"/>' +
      '<circle class="m-waypoint-ring" cx="' + e.x + '" cy="' + e.y + '" r="19"/>' +
      '<circle class="m-waypoint-ring" cx="' + e.x + '" cy="' + e.y + '" r="24" opacity=".35"/>';
  }

  function openMarkerOnMap(markerId, zoom) {
    const m = markerById(markerId);
    if (!m) return;
    state.tab = 'MAP';
    state.mapMode = 'WORLD';
    state.selectedMarker = markerId;
    saveState();
    ui.pendingMapFocus = { x: m.x, y: m.y, zoom: zoom || 1.55 };
    ui.mapResetOnInit = false;
    syncChrome();
    renderSubtabs();
    renderView({ resetScroll: true });
    renderFoot();
    renderHardwareState();
    sweep();
    A.blip('tab');
  }

  function openQuestFromMap() {
    const m = markerById(state.selectedMarker);
    if (!m || !m.questId) return;
    const idx = state.quests.findIndex((q) => q.id === m.questId);
    state.tab = 'DATA';
    state.sub.DATA = 'QUESTS';
    state.sel.quest = Math.max(0, idx);
    state.selectedMarker = null;
    saveState();
    syncChrome();
    renderSubtabs();
    renderView({ resetScroll: true });
    renderFoot();
    renderHardwareState();
    sweep();
    A.blip('tab');
  }

  function openWorkshopFromMap() {
    const m = markerById(state.selectedMarker);
    if (!m || !m.settlementId) return;
    const idx = state.settlements.findIndex((s) => s.id === m.settlementId);
    state.tab = 'DATA';
    state.sub.DATA = 'WORKSHOPS';
    state.sel.settlement = Math.max(0, idx);
    state.selectedMarker = null;
    saveState();
    syncChrome();
    renderSubtabs();
    renderView({ resetScroll: true });
    renderFoot();
    renderHardwareState();
    sweep();
    A.blip('tab');
  }

  /* ---------------- Radio scope ---------------- */
  function stopRadioScope() {
    ui.scopeToken += 1;
    if (ui.radioRaf) { cancelAnimationFrame(ui.radioRaf); ui.radioRaf = null; }
    ui.radioScope = null;
  }

  function drawRadioScope(scope, ts) {
    const ctx = scope.ctx;
    const canvas = scope.canvas;
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#020f08';
    ctx.fillRect(0, 0, W, H);

    // reticle grid
    ctx.strokeStyle = 'rgba(93,255,154,.10)';
    ctx.lineWidth = 1;
    for (let x = 64; x < W; x += 64) {
      ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); ctx.stroke();
    }
    for (let y = 30; y < H; y += 30) {
      ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(93,255,154,.24)';
    ctx.beginPath(); ctx.moveTo(0, H / 2 + 0.5); ctx.lineTo(W, H / 2 + 0.5); ctx.stroke();

    const r = radioState();
    const live = r.live && state.audio.activeStationId === r.selected.id;
    const wave = live ? A.getWaveform() : null;

    ctx.beginPath();
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    let plotted = false;
    if (live && wave) {
      const step = Math.max(1, Math.floor(wave.length / 300));
      const samples = [];
      let peak = 0;
      for (let i = 0; i < wave.length; i += step) {
        const v = (wave[i] - 128) / 128;
        samples.push(v);
        if (Math.abs(v) > peak) peak = Math.abs(v);
      }
      if (peak > 0.003) {
        // The synth is mixed quietly on purpose; normalise the scope trace so
        // even gentle passages read as a healthy carrier wave.
        const gain = Math.min(8, 0.95 / peak);
        ctx.strokeStyle = '#7dffb2';
        ctx.shadowColor = 'rgba(93,255,154,.7)';
        ctx.shadowBlur = 8;
        for (let k = 0; k < samples.length; k++) {
          const x = (k / (samples.length - 1)) * W;
          const y = H / 2 + clamp(samples[k] * gain, -1.05, 1.05) * H * 0.42;
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        plotted = true;
      }
    }
    if (!plotted) {
      const t = ts / 1000;
      ctx.strokeStyle = live ? 'rgba(93,255,154,.5)' : 'rgba(93,255,154,.42)';
      ctx.shadowBlur = 0;
      if (live) {
        // Live but momentarily silent: show a true zero-carrier line.
        ctx.moveTo(0, H / 2 + 0.5);
        ctx.lineTo(W, H / 2 + 0.5);
      } else {
        for (let x = 0; x <= W; x += 5) {
          const p = x / W;
          const y = H / 2 + Math.sin(p * 21 + t * 1.2) * 4.5 + Math.sin(p * 7 - t * 0.6) * 8 + Math.sin(p * 55 + t * 6) * 1.4;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
      }
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  function initRadioScope() {
    stopRadioScope();
    const canvas = document.getElementById('radioScope');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const token = ui.scopeToken;
    const scope = { canvas, ctx, token };
    ui.radioScope = scope;
    const loop = (ts) => {
      if (!ui.radioScope || ui.radioScope.token !== token || !ui.radioScope.canvas.isConnected) return;
      drawRadioScope(ui.radioScope, ts);
      ui.radioRaf = requestAnimationFrame(loop);
    };
    ui.radioRaf = requestAnimationFrame(loop);
  }

  /* ======================================================================
     Help overlay + reset
     ====================================================================== */
  function disarmResetButton() {
    clearTimeout(ui.resetArmTimer);
    ui.resetArmTimer = null;
    const btn = el.overlay ? el.overlay.querySelector('[data-action="reset"]') : null;
    if (!btn) return;
    btn.classList.remove('is-arming');
    delete btn.dataset.armed;
    btn.textContent = 'RESET DEMO DATA';
  }

  function openHelp() {
    if (!ui.powered || ui.booting || ui.helpOpen) return;
    ui.helpOpen = true;
    ui.helpReturnFocus = document.activeElement;
    disarmResetButton();
    el.overlay.hidden = false;
    el.overlay.scrollTop = 0;
    const closeBtn = el.overlay.querySelector('[data-action="help-close"]');
    if (closeBtn) {
      setTimeout(() => {
        try { closeBtn.focus({ preventScroll: true }); } catch (err) { try { closeBtn.focus(); } catch (e2) { /* noop */ } }
        el.overlay.scrollTop = 0;
      }, 0);
    }
    A.blip('select');
  }

  function closeHelp(restoreFocus) {
    if (!ui.helpOpen) return;
    disarmResetButton();
    ui.helpOpen = false;
    el.overlay.hidden = true;
    el.overlay.scrollTop = 0;
    if (restoreFocus !== false && ui.helpReturnFocus && document.body.contains(ui.helpReturnFocus)) {
      try { ui.helpReturnFocus.focus({ preventScroll: true }); } catch (err) { /* noop */ }
    }
    ui.helpReturnFocus = null;
  }

  function requestReset(sourceBtn) {
    if (!sourceBtn) return;
    if (sourceBtn.dataset.armed === 'true') { resetDemoData(); return; }
    sourceBtn.dataset.armed = 'true';
    sourceBtn.classList.add('is-arming');
    sourceBtn.textContent = 'PRESS AGAIN TO RESET';
    A.blip('select');
    toast('PRESS RESET AGAIN TO ERASE LOCAL DATA');
    clearTimeout(ui.resetArmTimer);
    ui.resetArmTimer = setTimeout(() => { disarmResetButton(); hideToast(); }, 3200);
  }

  function resetDemoData() {
    A.stop();
    clearTimeout(ui.bootTimer);
    state = defaultState();
    ui.lastContextKey = '';
    ui.mapZoom = 1;
    ui.mapPanX = 0;
    ui.mapPanY = 0;
    ui.mapFit = 0.85;
    ui.pendingMapFocus = null;
    ui.mapResetOnInit = false;
    ui.knobTurns = 0;
    A.setEnabled(true);
    A.setVolume(75);
    try { localStorage.removeItem(STORAGE_KEY); } catch (err) { /* noop */ }
    saveState();
    closeHelp(false);
    hideToast();
    renderAll();
    A.blip('confirm');
    toast('DEMO DATA RESTORED · VAULT 111 DEFAULTS');
  }

  /* ======================================================================
     Event wiring
     ====================================================================== */
  function handleAction(action, sourceBtn) {
    if (!ui.powered || ui.booting) return;
    switch (action) {
      case 'help-close': closeHelp(); break;
      case 'reset': requestReset(sourceBtn); break;
      case 'inv-primary': invPrimary(); break;
      case 'inv-components': toggleComponents(); break;
      case 'inv-sort': cycleInvSort(); break;
      case 'quest-track': toggleTrackQuest(); break;
      case 'quest-map': showQuestOnMap(); break;
      case 'shop-map': showSettlementOnMap(); break;
      case 'radio-toggle': toggleRadio(); break;
      case 'radio-scan': scanStations(); break;
      case 'vol-cycle': cycleVolume(); break;
      case 'map-zoom-in': zoomMap(1.25, true); break;
      case 'map-zoom-out': zoomMap(1 / 1.25, true); break;
      case 'map-recenter': recenterMap(); break;
      case 'marker-close': closeMarker(); break;
      case 'waypoint-toggle': waypointToggle(); break;
      case 'marker-quest': openQuestFromMap(); break;
      case 'marker-workshop': openWorkshopFromMap(); break;
      default: break;
    }
  }

  function onClick(e) {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn && tabBtn.closest('.tabs, .hw-tabs, .m-tabs')) {
      if (ui.booting) { finishBoot(); return; }
      if (!ui.powered) return;
      setTab(tabBtn.dataset.tab);
      return;
    }
    const subBtn = e.target.closest('[data-sub]');
    if (subBtn) { setSub(subBtn.dataset.sub); return; }

    const modeBtn = e.target.closest('[data-map-mode]');
    if (modeBtn) {
      if (ui.booting) { finishBoot(); return; }
      if (!ui.powered) return;
      setMapMode(modeBtn.dataset.mapMode);
      return;
    }

    const rowBtn = e.target.closest('[data-row]');
    if (rowBtn) {
      if (ui.booting) { finishBoot(); return; }
      if (!ui.powered) return;
      const type = rowBtn.dataset.row;
      const index = Number(rowBtn.dataset.index);
      if (type === 'station') activateStation(index, { play: true, toast: false });
      else selectRow(type, index);
      return;
    }

    const markerBtn = e.target.closest('.map-marker');
    if (markerBtn) {
      if (ui.booting) { finishBoot(); return; }
      if (!ui.powered) return;
      selectMarker(markerBtn.dataset.marker);
      return;
    }

    const gotoBtn = e.target.closest('[data-goto]');
    if (gotoBtn) {
      if (ui.booting) { finishBoot(); return; }
      if (!ui.powered) return;
      const parts = gotoBtn.dataset.goto.split(':');
      jumpTo(parts[0], parts[1]);
      return;
    }

    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
      if (ui.booting) { finishBoot(); return; }
      handleAction(actionBtn.dataset.action, actionBtn);
      return;
    }
  }

  function onKeyDown(e) {
    const key = e.key;
    const lower = key.length === 1 ? key.toLowerCase() : key;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (key === 'Tab' || key === 'Shift' || key === 'Control' || key === 'Alt' || key === 'Meta' || key === 'CapsLock') return;

    const repeating = e.repeat;
    if (lower === 'p') {
      if (repeating) return;
      e.preventDefault();
      togglePower();
      return;
    }
    if (ui.booting) {
      if (key === 'F5' || key === 'F11' || key === 'F12' || key === 'PrintScreen') return;
      e.preventDefault();
      finishBoot();
      return;
    }
    if (!ui.powered) return;

    if (ui.helpOpen) {
      if (key === 'Escape' || lower === 'h' || key === '?') {
        if (repeating) return;
        e.preventDefault();
        closeHelp();
      }
      return;
    }

    if (lower === 'h' || key === '?') {
      if (repeating) return;
      e.preventDefault();
      openHelp();
      return;
    }
    if (lower === 'm') {
      if (repeating) return;
      e.preventDefault();
      toggleSound();
      return;
    }
    if (key === 'Escape') {
      if (state.selectedMarker) closeMarker();
      return;
    }

    if (state.tab === 'MAP') {
      if (key === '+' || key === '=') { e.preventDefault(); zoomMap(1.2, true); return; }
      if (key === '-' || key === '_') { e.preventDefault(); zoomMap(1 / 1.2, true); return; }
      if (key === '0') { e.preventDefault(); recenterMap(); return; }
    }

    if (/^[1-5]$/.test(key)) {
      e.preventDefault();
      setTab(D.TABS[Number(key) - 1]);
      return;
    }
    if (key === 'ArrowLeft') { e.preventDefault(); cycleTab(-1); return; }
    if (key === 'ArrowRight') { e.preventDefault(); cycleTab(1); return; }
    if (lower === 'q' || lower === 'e') {
      if (repeating) return;
      e.preventDefault();
      cycleSub(lower === 'q' ? -1 : 1);
      return;
    }
    if (key === 'ArrowUp') { e.preventDefault(); stepRow(-1); return; }
    if (key === 'ArrowDown') { e.preventDefault(); stepRow(1); return; }
    if (key === 'Enter') {
      if (repeating) return;
      const ae = document.activeElement;
      if (ae && ae.matches && ae.matches('[data-row]')) {
        e.preventDefault();
        primaryAction();
        return;
      }
      if (ae && ae.matches && ae.matches('button, a, input, select, textarea, [role="button"]')) {
        return; // let the focused control handle Enter natively
      }
      e.preventDefault();
      primaryAction();
    }
  }

  function bindEvents() {
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKeyDown);

    // Screen click: skip boot / wake when off (the UI is inert at those times)
    el.screen.addEventListener('click', () => {
      if (ui.booting) { finishBoot(); return; }
      if (!ui.powered) togglePower();
    });

    // Power buttons
    el.powerBtns.forEach((btn) => btn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePower();
    }));

    // Help + radio shortcut (inside screen, protected by inert when powered off)
    el.btnHelp.addEventListener('click', (e) => { e.stopPropagation(); openHelp(); });
    el.btnRadioShortcut.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!ui.powered || ui.booting) return;
      jumpTo('RADIO');
    });

    // Hardware menu wheel
    const spinWheel = () => {
      el.hwWheel.classList.remove('is-spin');
      void el.hwWheel.offsetWidth;
      el.hwWheel.classList.add('is-spin');
      clearTimeout(ui.wheelSpinTimer);
      ui.wheelSpinTimer = setTimeout(() => el.hwWheel.classList.remove('is-spin'), 300);
    };
    el.hwWheel.addEventListener('click', () => {
      if (ui.booting) { finishBoot(); return; }
      if (!ui.powered) return;
      spinWheel();
      cycleTab(1);
    });
    el.hwWheel.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (!ui.powered || ui.booting) return;
      const now = performance.now();
      if (now - ui.wheelLock < 240) return;
      ui.wheelLock = now;
      spinWheel();
      cycleTab(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });

    el.rollerPrev.addEventListener('click', () => {
      if (ui.booting) { finishBoot(); return; }
      if (!ui.powered) return;
      cycleTab(-1);
    });
    el.knobTune.addEventListener('click', () => cycleTuneKnob());
    el.knobVol.addEventListener('click', () => cycleVolume());
    el.mTune.addEventListener('click', () => cycleTuneKnob());

    // Resize
    let resizeRaf = 0;
    window.addEventListener('resize', () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        fitRig();
        if (state.tab === 'MAP') refreshMapFit(false);
      });
    });
    window.addEventListener('orientationchange', () => setTimeout(() => { fitRig(); if (state.tab === 'MAP') refreshMapFit(false); }, 120));

    // Keep in-game clock hopping while looking at DATA / MAP
    setInterval(() => {
      if (ui.powered && !ui.booting && !ui.helpOpen && (state.tab === 'DATA' || state.tab === 'MAP')) renderFoot();
    }, 15000);
  }

  /* ======================================================================
     Init
     ====================================================================== */
  function init() {
    cacheDom();
    buildHardwareArt();
    A.setEnabled(state.audio.soundOn);
    A.setVolume(state.audio.volume);
    clampAll(state);
    if (state.trackedQuestId && !state.quests.some((q) => q.id === state.trackedQuestId)) state.trackedQuestId = null;
    if (state.selectedMarker && !D.MARKERS.some((m) => m.id === state.selectedMarker)) state.selectedMarker = null;
    if (state.waypoint && !D.MARKERS.some((m) => m.id === state.waypoint)) state.waypoint = null;

    fitRig();
    renderAll();
    bindEvents();
    runBoot(false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
