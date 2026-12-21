/* ==========================================================================
   PIP-OS // PipAudio
   A tiny Web Audio synth that generates every radio broadcast live.
   No audio files, no recordings — just oscillators, filtered noise and a
   look-ahead step sequencer. Five original "stations" in different styles.
   ========================================================================== */
(function () {
  'use strict';

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const LOOKAHEAD = 0.22;
  const TICK_MS = 55;
  const BASE_GAIN = 1.9;

  const NOTE_BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function noteFreq(note) {
    if (typeof note === 'number') return note;
    const m = /^([A-G])([#b]?)(-?\d)$/.exec(note);
    if (!m) return 440;
    const midi = (Number(m[3]) + 1) * 12 + NOTE_BASE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  const PipAudio = {
    available: !!AudioCtx,
    ctx: null,
    master: null,
    analyser: null,
    noiseBuffer: null,
    impulse: null,
    enabled: true,
    volume: 75,
    current: null,
    _wave: null,

    /* ---------- setup ---------- */
    _targetGain() {
      return this.enabled ? (this.volume / 100) * BASE_GAIN : 0;
    },

    _ensure() {
      if (!this.available) return null;
      if (!this.ctx) {
        try {
          this.ctx = new AudioCtx();
        } catch (err) {
          this.available = false;
          return null;
        }
        this.master = this.ctx.createGain();
        this.master.gain.value = this._targetGain();
        this.comp = this.ctx.createDynamicsCompressor();
        this.comp.threshold.value = -20;
        this.comp.knee.value = 20;
        this.comp.ratio.value = 5;
        this.comp.attack.value = 0.004;
        this.comp.release.value = 0.22;
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 512;
        this.analyser.smoothingTimeConstant = 0.72;
        this.master.connect(this.comp);
        this.comp.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
        this._wave = new Uint8Array(this.analyser.fftSize);
        this.noiseBuffer = this._makeNoise(2.0);
        this.impulse = this._makeImpulse(1.9, 2.8);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    },

    _makeNoise(seconds) {
      const ctx = this.ctx;
      const len = Math.floor(ctx.sampleRate * seconds);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      return buf;
    },

    _makeImpulse(seconds, decay) {
      const ctx = this.ctx;
      const len = Math.floor(ctx.sampleRate * seconds);
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const data = buf.getChannelData(c);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
        }
      }
      return buf;
    },

    /* ---------- public mix controls ---------- */
    setEnabled(on) {
      this.enabled = !!on;
      if (this.ctx && this.master) {
        const t = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setTargetAtTime(this._targetGain(), t, 0.035);
      }
    },

    setVolume(volume) {
      this.volume = Math.max(0, Math.min(100, Number(volume) || 0));
      if (this.ctx && this.master) {
        const t = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setTargetAtTime(this._targetGain(), t, 0.035);
      }
    },

    /* ---------- short UI sounds ---------- */
    blip(kind) {
      if (!this.enabled) return;
      const ctx = this._ensure();
      if (!ctx) return;
      const table = {
        tab: ['triangle', 620, 860, 0.055, 0.034],
        select: ['triangle', 760, 760, 0.032, 0.024],
        confirm: ['triangle', 540, 940, 0.09, 0.038],
        error: ['square', 230, 170, 0.11, 0.03],
        tune: ['sine', 880, 1180, 0.06, 0.03],
        power: ['sawtooth', 140, 55, 0.22, 0.04]
      };
      const spec = table[kind] || table.select;
      const type = spec[0], f1 = spec[1], f2 = spec[2], dur = spec[3], gain = spec[4];
      const t = ctx.currentTime + 0.006;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, t);
      if (f2 !== f1) osc.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    },

    /* ---------- radio transport ---------- */
    tune(id) {
      const ctx = this._ensure();
      if (!ctx || !STATIONS[id]) return false;
      this._startStation(id);
      return true;
    },

    stop() {
      this._stopSession(0.14);
    },

    isPlaying() {
      return !!this.current;
    },

    isRunning() {
      return !!(this.current && this.ctx && this.ctx.state === 'running');
    },

    whenRunning(callback) {
      if (!this.ctx) return;
      if (this.ctx.state === 'running') { callback(); return; }
      this.ctx.resume().then(() => {
        if (this.ctx && this.ctx.state === 'running') callback();
      }).catch(function () {});
    },

    getCurrentId() {
      return this.current ? this.current.id : null;
    },

    getWaveform() {
      if (!this.analyser || !this._wave) return null;
      this.analyser.getByteTimeDomainData(this._wave);
      return this._wave;
    },

    _startStation(id) {
      const ctx = this.ctx;
      const def = STATIONS[id];
      this._stopSession(0.1);

      const out = ctx.createGain();
      out.gain.value = 0.0001;
      out.connect(this.master);

      const input = ctx.createGain();
      input.gain.value = 1;
      input.connect(out);

      const session = {
        id: id,
        def: def,
        ctx: ctx,
        input: input,
        out: out,
        timer: null,
        step: 0,
        nextTime: ctx.currentTime + 0.16,
        nodes: []
      };

      if (def.reverb) {
        const conv = ctx.createConvolver();
        conv.buffer = this.impulse;
        const wet = ctx.createGain();
        wet.gain.value = def.reverb;
        input.connect(conv);
        conv.connect(wet);
        wet.connect(out);
      }

      if (def.static && def.static > 0) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;
        const filt = ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = def.staticFreq || 1500;
        filt.Q.value = 0.55;
        const g = ctx.createGain();
        g.gain.value = def.static;
        src.connect(filt);
        filt.connect(g);
        g.connect(out);
        src.start();
        session.nodes.push(src);
      }

      const now = ctx.currentTime;
      out.gain.exponentialRampToValueAtTime(def.level || 0.85, now + 0.26);

      this.current = session;
      this._tuneBurst();

      session.timer = setInterval(() => this._tick(session), TICK_MS);
      this._tick(session);
    },

    _stopSession(fade) {
      const s = this.current;
      if (!s) return;
      this.current = null;
      clearInterval(s.timer);
      const ctx = this.ctx;
      const now = ctx.currentTime;
      try {
        s.out.gain.cancelScheduledValues(now);
        s.out.gain.setValueAtTime(Math.max(s.out.gain.value, 0.0001), now);
        s.out.gain.exponentialRampToValueAtTime(0.0001, now + fade);
      } catch (err) { /* gain already closed */ }
      setTimeout(() => {
        s.nodes.forEach((n) => { try { n.stop(); } catch (err) { /* noop */ } });
        try { s.input.disconnect(); s.out.disconnect(); } catch (err) { /* noop */ }
      }, (fade + 0.3) * 1000);
    },

    _tick(session) {
      const ctx = session.ctx;
      if (this.current !== session) return;
      if (ctx.state !== 'running') return;
      if (session.nextTime < ctx.currentTime - 0.06) session.nextTime = ctx.currentTime + 0.04;
      while (session.nextTime < ctx.currentTime + LOOKAHEAD) {
        const dt = 60 / session.def.bpm / 4;
        session.def.step(session, session.step, session.nextTime, dt, this);
        session.step += 1;
        session.nextTime += dt;
      }
    },

    _tuneBurst() {
      const ctx = this.ctx;
      if (!ctx) return;
      const t = ctx.currentTime + 0.004;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 1.4;
      bp.frequency.setValueAtTime(520, t);
      bp.frequency.exponentialRampToValueAtTime(2900, t + 0.2);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.15, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(t);
      src.stop(t + 0.33);
    }
  };

  /* ======================================================================
     Synth voice helpers
     ====================================================================== */
  function tone(session, opts) {
    const ctx = session.ctx;
    const when = Math.max(opts.when, ctx.currentTime + 0.004);
    const dur = Math.max(opts.dur || 0.12, 0.02);
    const attack = opts.attack == null ? 0.008 : opts.attack;
    const release = opts.release == null ? 0.08 : opts.release;
    const peak = Math.max(opts.gain == null ? 0.05 : opts.gain, 0.0002);
    const f = noteFreq(opts.note);

    const osc = ctx.createOscillator();
    osc.type = opts.type || 'triangle';
    osc.frequency.setValueAtTime(f, when);
    if (opts.detune) osc.detune.setValueAtTime(opts.detune, when);
    if (opts.slideTo) {
      const slideTime = opts.slideTime == null ? dur * 0.85 : opts.slideTime;
      osc.frequency.exponentialRampToValueAtTime(noteFreq(opts.slideTo), when + slideTime);
    }
    if (opts.vibrato) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = opts.vibrato.rate || 5;
      lfoGain.gain.value = opts.vibrato.depth || 4;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(when);
      lfo.stop(when + dur + release + 0.05);
    }

    const g = ctx.createGain();
    const holdEnd = when + Math.max(dur, attack + 0.012);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(peak, when + attack);
    g.gain.setValueAtTime(peak, holdEnd);
    g.gain.exponentialRampToValueAtTime(0.0001, holdEnd + release);

    let tail = osc;
    if (opts.cutoff) {
      const filt = ctx.createBiquadFilter();
      filt.type = opts.filterType || 'lowpass';
      filt.frequency.setValueAtTime(opts.cutoff, when);
      filt.Q.value = opts.q == null ? 0.8 : opts.q;
      osc.connect(filt);
      tail = filt;
    }
    tail.connect(g);
    g.connect(session.input);
    osc.start(when);
    osc.stop(holdEnd + release + 0.04);
  }

  function noiseHit(session, when, opts) {
    const ctx = session.ctx;
    const t = Math.max(when, ctx.currentTime + 0.003);
    const decay = opts.decay || 0.1;
    const attack = opts.attack || 0.003;
    const src = ctx.createBufferSource();
    src.buffer = PipAudio.noiseBuffer;
    src.loop = true;
    const filt = ctx.createBiquadFilter();
    filt.type = opts.type || 'bandpass';
    filt.frequency.value = opts.freq || 1800;
    filt.Q.value = opts.q == null ? 0.8 : opts.q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(opts.gain || 0.08, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    src.connect(filt);
    filt.connect(g);
    g.connect(session.input);
    src.start(t, Math.random() * 1.4);
    src.stop(t + decay + 0.04);
  }

  function kick(session, when, gain) {
    const ctx = session.ctx;
    const t = Math.max(when, ctx.currentTime + 0.003);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(128, t);
    o.frequency.exponentialRampToValueAtTime(43, t + 0.11);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.2, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g);
    g.connect(session.input);
    o.start(t);
    o.stop(t + 0.23);
  }

  function snare(session, when, gain) {
    const g = gain || 0.085;
    noiseHit(session, when, { freq: 1900, q: 0.65, gain: g, attack: 0.002, decay: 0.14 });
    tone(session, { note: 185, when: when, dur: 0.03, gain: g * 0.45, type: 'triangle', attack: 0.002, release: 0.05 });
  }

  function hat(session, when, gain, open) {
    noiseHit(session, when, { type: 'highpass', freq: 6800, q: 0.7, gain: gain || 0.026, attack: 0.002, decay: open ? 0.13 : 0.035 });
  }

  /* ======================================================================
     Station definitions
     ====================================================================== */
  const STATIONS = {
    /* 1950s rockabilly / doo-wop in C — bright, bouncy, cheerful */
    diamond: {
      bpm: 112, level: 0.9, static: 0.022, staticFreq: 1700, reverb: 0.06,
      step(s, step, t, dt, A) {
        const bar = Math.floor(step / 16) % 4;
        const x = step % 16;
        const chords = [
          { bass: 'C3', pad: ['C4', 'E4', 'G4'] },
          { bass: 'A2', pad: ['A3', 'C4', 'E4'] },
          { bass: 'F2', pad: ['F3', 'A3', 'C4'] },
          { bass: 'G2', pad: ['G3', 'B3', 'D4'] }
        ];
        const c = chords[bar];
        const melody = [
          ['E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'C5', 'D5'],
          ['E5', 'G5', 'A5', 'C6', 'B5', 'G5', 'E5', 'D5'],
          ['E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'C5', 'E5'],
          ['D5', 'E5', 'G5', 'E5', 'D5', 'B4', 'G4', 'B4']
        ];

        if (x === 0) {
          c.pad.forEach((n) => tone(s, { note: n, when: t, dur: dt * 11, gain: 0.016, type: 'triangle', attack: 0.09, release: 0.3, cutoff: 1500 }));
        }
        // Walking electric bass
        if (x === 0 || x === 8) tone(s, { note: c.bass, when: t, dur: dt * 1.1, gain: 0.09, type: 'triangle', attack: 0.006, release: 0.08, cutoff: 750 });
        if (x === 6 || x === 12) tone(s, { note: noteFreq(c.bass) * 1.4983, when: t, dur: dt * 0.8, gain: 0.07, type: 'triangle', attack: 0.006, release: 0.07, cutoff: 800 });

        // Off-beat doo-wop chord stabs
        if (x === 4 || x === 12 || (bar === 3 && x === 10)) {
          c.pad.forEach((n) => tone(s, { note: n, when: t, dur: dt * 0.45, gain: 0.027, type: 'triangle', attack: 0.004, release: 0.09, cutoff: 2100 }));
        }
        // Square-wave lead on eighth notes
        if (x % 2 === 0) {
          const n = melody[bar][x / 2];
          tone(s, { note: n, when: t, dur: dt * 1.35, gain: 0.043, type: 'square', attack: 0.005, release: 0.1, cutoff: 2350, q: 1.1 });
        }
        // Drums
        if (x === 0 || x === 8 || (bar === 1 && x === 10)) kick(s, t, 0.2);
        if (x === 4 || x === 12) snare(s, t, 0.075);
        if (bar === 3 && x === 15) snare(s, t, 0.055);
        if (x % 2 === 0) hat(s, t, x % 4 === 2 ? 0.03 : 0.017, x === 14);
      }
    },

    /* Solo chamber synth — slow arpeggios, long release, gentle melody */
    classical: {
      bpm: 68, level: 0.86, static: 0.008, staticFreq: 2200, reverb: 0.36,
      step(s, step, t, dt, A) {
        const bar = Math.floor(step / 16) % 4;
        const x = step % 16;
        const chords = [
          { bass: 'A2', pad: ['A3', 'C4', 'E4', 'A4'], top: ['E5', 'A5'] },
          { bass: 'F2', pad: ['F3', 'A3', 'C4', 'F4'], top: ['F5', 'C5'] },
          { bass: 'C3', pad: ['C4', 'E4', 'G4', 'C5'], top: ['G5', 'E5'] },
          { bass: 'G2', pad: ['G3', 'B3', 'D4', 'G4'], top: ['D5', 'B4'] }
        ];
        const c = chords[bar];
        const order = [0, 1, 2, 3, 2, 1, 2, 3];

        if (x === 0) {
          tone(s, { note: c.bass, when: t, dur: dt * 10, gain: 0.06, type: 'sine', attack: 0.06, release: 0.8 });
          c.pad.slice(0, 3).forEach((n, i) => {
            tone(s, { note: n, when: t, dur: dt * 13, gain: 0.018, type: 'sine', attack: 0.55, release: 1.2, detune: i % 2 ? 5 : -4 });
          });
        }
        if (x % 2 === 0) {
          const n = c.pad[order[x / 2]];
          const accent = (x === 0 || x === 8) ? 1.12 : 0.86;
          tone(s, { note: n, when: t, dur: dt * 1.3, gain: 0.05 * accent, type: 'triangle', attack: 0.006, release: 0.95, cutoff: 3200 });
          if (x === 2 || x === 10) {
            tone(s, { note: noteFreq(n) * 2, when: t + 0.01, dur: dt * 0.7, gain: 0.012, type: 'sine', attack: 0.004, release: 0.7 });
          }
        }
        if (x === 0 || x === 8) {
          const n = c.top[x === 0 ? 0 : 1];
          tone(s, { note: n, when: t, dur: dt * 2.4, gain: 0.038, type: 'triangle', attack: 0.05, release: 0.75, vibrato: { rate: 4.6, depth: 3.2 }, cutoff: 4000 });
        }
        if (bar === 3 && x === 14) {
          tone(s, { note: 'E5', when: t, dur: dt * 1.4, gain: 0.025, type: 'triangle', attack: 0.02, release: 0.6 });
        }
      }
    },

    /* Patriotic march — snare, low brass, sturdy bass drum */
    freedom: {
      bpm: 104, level: 0.86, static: 0.02, staticFreq: 1600, reverb: 0.13,
      step(s, step, t, dt, A) {
        const bar = Math.floor(step / 16) % 4;
        const x = step % 16;
        const bars = [
          { bass: 'C3', brass: ['C3', 'G3', 'C4', 'E4'], line: [[0, 'G4'], [4, 'C5'], [8, 'E5'], [12, 'D5']] },
          { bass: 'F2', brass: ['F3', 'A3', 'C4', 'F4'], line: [[0, 'C5'], [4, 'A4'], [8, 'F4'], [12, 'A4']] },
          { bass: 'C3', brass: ['C3', 'G3', 'C4', 'E4'], line: [[0, 'G4'], [4, 'C5'], [8, 'E5'], [12, 'G5']] },
          { bass: 'G2', brass: ['G3', 'B3', 'D4', 'G4'], line: [[0, 'F5'], [4, 'D5'], [8, 'B4'], [12, 'D5']] }
        ];
        const b = bars[bar];

        const brass = (dur, g) => {
          b.brass.forEach((n, i) => tone(s, {
            note: n, when: t, dur: dur, gain: g, type: 'sawtooth', attack: 0.014, release: 0.07,
            cutoff: 760, q: 0.9, detune: i === 0 ? -4 : 3
          }));
        };
        if (x === 0) brass(dt * 3.1, 0.024);
        if (x === 6) brass(dt * 1.1, 0.018);
        if (x === 8) brass(dt * 3.2, 0.022);
        if (x === 14) brass(dt * 0.9, 0.017);

        if (x % 4 === 0) {
          tone(s, { note: b.bass, when: t, dur: dt * 1.1, gain: 0.055, type: 'square', attack: 0.008, release: 0.06, cutoff: 480 });
        }
        if (x === 6 || x === 14) {
          tone(s, { note: noteFreq(b.bass) * 1.5, when: t, dur: dt * 0.7, gain: 0.038, type: 'square', attack: 0.006, release: 0.05, cutoff: 520 });
        }
        b.line.forEach(([at, n]) => {
          if (x === at) {
            tone(s, { note: n, when: t, dur: dt * 2.2, gain: 0.037, type: 'sawtooth', attack: 0.025, release: 0.09, cutoff: 2000, q: 1.2 });
            tone(s, { note: noteFreq(n) / 2, when: t, dur: dt * 2.0, gain: 0.02, type: 'triangle', attack: 0.02, release: 0.08 });
          }
        });

        if (x === 0 || x === 8) kick(s, t, 0.19);
        if (x === 4 || x === 12) snare(s, t, 0.085);
        if (x === 14) snare(s, t, 0.045);
        if (bar % 2 === 1 && x >= 13) snare(s, t, 0.035 + (x - 13) * 0.012);
      }
    },

    /* Noir theremin & walking upright bass — smoky, mysterious, late night */
    shroud: {
      bpm: 76, level: 0.86, static: 0.03, staticFreq: 1200, reverb: 0.32,
      step(s, step, t, dt, A) {
        const bar = Math.floor(step / 16) % 4;
        const x = step % 16;
        const bars = [
          { pad: ['D3', 'F3', 'A3'], walk: ['D2', 'F2', 'A2', 'Ab2'],
            lead: [[0, 'A4', 'D5', 0.6], [8, 'F5', 'E5', 0.55]] },
          { pad: ['Bb2', 'D3', 'F3'], walk: ['Bb1', 'D2', 'F2', 'E2'],
            lead: [[0, 'D5', 'F5', 0.6], [8, 'Bb4', null, 0.7]] },
          { pad: ['G3', 'Bb3', 'D4'], walk: ['G2', 'Bb2', 'D3', 'C3'],
            lead: [[0, 'G4', 'Bb4', 0.55], [8, 'D5', 'C5', 0.5]] },
          { pad: ['A3', 'C#4', 'E4'], walk: ['A2', 'C#3', 'E3', 'Eb3'],
            lead: [[0, 'C#5', 'E5', 0.55], [8, 'A4', null, 0.85]] }
        ];
        const b = bars[bar];

        if (x === 0) {
          b.pad.forEach((n, i) => tone(s, { note: n, when: t, dur: dt * 13, gain: 0.018, type: 'triangle', attack: 0.45, release: 0.95, cutoff: 1100, detune: i === 1 ? 5 : -4 }));
        }
        if (x % 4 === 0) {
          const n = b.walk[x / 4];
          tone(s, { note: n, when: t, dur: dt * 1.35, gain: 0.072, type: 'triangle', attack: 0.012, release: 0.09, cutoff: 700 });
        }
        if (x === 2 || x === 6 || x === 10 || x === 14) {
          noiseHit(s, t, { freq: 2700, q: 0.5, gain: 0.018, attack: 0.02, decay: 0.09 });
        }
        b.lead.forEach(([at, n, slide, dur]) => {
          if (x === at) {
            const when = t;
            const hold = dt * dur * 2;
            tone(s, { note: n, when: when, dur: hold, gain: 0.05, type: 'sine', attack: 0.09, release: 0.28, slideTo: slide, slideTime: hold * 0.82, vibrato: { rate: 5.1, depth: 6 } });
            tone(s, { note: n, when: when, dur: hold, gain: 0.018, type: 'sine', attack: 0.1, release: 0.28, slideTo: slide, slideTime: hold * 0.82, detune: 9, vibrato: { rate: 4.6, depth: 4 } });
          }
        });
        if (bar === 0 && x === 4) tone(s, { note: 'A5', when: t, dur: dt * 0.7, gain: 0.018, type: 'triangle', attack: 0.004, release: 0.5 });
        if (bar === 2 && x === 4) tone(s, { note: 'D6', when: t, dur: dt * 0.7, gain: 0.016, type: 'triangle', attack: 0.004, release: 0.5 });
        if (x === 0 && bar === 0) kick(s, t, 0.08);
      }
    },

    /* Automated distress beacon — Morse SOS ... --- ... over heavy static */
    emergency: {
      bpm: 120, level: 0.9, static: 0.13, staticFreq: 1150, reverb: 0.08,
      step(s, step, t, dt, A) {
        const x = step % 64;
        const beep = (freq, dur, gain) => {
          tone(s, { note: freq, when: t, dur: dur, gain: gain, type: 'sine', attack: 0.006, release: 0.035 });
          tone(s, { note: freq * 2, when: t, dur: dur, gain: gain * 0.22, type: 'sine', attack: 0.006, release: 0.03 });
        };
        if (x === 0 || x === 2 || x === 4) beep(760, 0.085, 0.07);
        if (x === 10 || x === 14 || x === 18) beep(760, 0.31, 0.07);
        if (x === 24 || x === 26 || x === 28) beep(760, 0.085, 0.07);

        if (x === 0) {
          tone(s, { note: 'A1', when: t, dur: dt * 56, gain: 0.028, type: 'sine', attack: 0.3, release: 0.4 });
          tone(s, { note: 'E2', when: t, dur: dt * 30, gain: 0.011, type: 'triangle', attack: 0.6, release: 0.6 });
        }
        if (x === 40 || x === 52) noiseHit(s, t, { freq: 320, q: 0.8, gain: 0.05, attack: 0.004, decay: 0.08 });
        if (x === 33 || x === 47 || x === 59) noiseHit(s, t, { type: 'highpass', freq: 4200, gain: 0.02, attack: 0.005, decay: 0.05 });
      }
    }
  };

  window.PipAudio = PipAudio;
})();
