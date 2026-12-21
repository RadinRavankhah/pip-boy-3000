# PLANS.md — Interface Roadmap & Real-World Applications

> **Scope.** This document treats the prototype as a **general-purpose monochrome terminal UI kit**: a physical-looking shell, a single high-contrast screen, a five-tab information architecture, list + detail panes, a pannable map, a tuner-style readout, physical-control affordances, keyboard/click/touch input, and local state. Everything below is about **non-game applications**. The current demo skin is only one example, not the subject.

**Goal:** turn a convincing one-off frontend into a reusable, hardware-friendly interface system, and map out the practical products and installations it could serve.

**Context / assumptions**

- The value is in the *interaction pattern*, not the current sample content: glanceable monochrome display, deterministic navigation, physical controls that remain usable with gloves or in bright light, and fully local operation.
- The code stays buildless and dependency-free by default; any framework, bundler or typed layer is opt-in.
- Real hardware is optional: keyboard, mouse and touch remain first-class. Physical knobs/buttons can be layered on later through browser APIs or a small bridge.
- Offline, privacy and low-distraction operation are design constraints worth preserving as the project grows.

**Proposed approach:** extract the reusable parts (tokens, layout primitives, state, input mapping, view registry, render cycle) from demo-specific content, then ship a few *profiles* — small JSON configs plus data adapters — that prove the kit in different domains. Keep the current demo as the reference skin.

---

## 1. What exists today (and why it generalizes)

| Capability | Current implementation | General-purpose value |
| --- | --- | --- |
| Device shell + CRT glass | Layered CSS gradients, scanlines, vignette, glow, rounded bezel, screws, vents, hazard stripe | A deliberate "appliance" frame: the screen is a fixed, trustworthy object rather than an infinite scrolling page |
| Five-tab information architecture | Tab bar with active bracket + icon rail | Bounded navigation: five destinations max, reachable by muscle memory |
| Sub-tabs + list/detail | Category bar, scrollable row list, detail stage, action bar, footer | The core pattern for logs, checklists, diagnostics, settings, inventories of anything |
| Pannable vector map | Inline SVG, drag/wheel/button zoom, markers, info cards, waypoint route | Any spatial data: floor plans, field sites, routes, sensor positions, vehicle telemetry over a map |
| Tuner + live waveform | Analog-style dial, synthesized audio, analyser-fed canvas scope, now-playing block | A generic "pick a channel, watch a live signal" pattern for instruments, scanners, telemetry streams |
| Physical controls | Painted tab labels, ribbed wheel, roller, gauge, scalloped knob, volume knob, power lamp | Direct mapping to rotary encoders, buttons, LEDs and gauges on real hardware |
| State + persistence | Single plain state object, `localStorage`, two-step reset, boot sequence, field guide | Deterministic appliance behavior: power on → known state → local config → sleep/wake |
| Three input methods | Keyboard shortcuts, pointer clicks, phone touch layout with a control strip | Accessibility and hardware-agnostic interaction |

**Design principles to keep**

1. **Glanceable:** one high-contrast palette, one focal screen, no infinite scroll in the main view.
2. **Bounded:** a small, fixed set of destinations; every action has a visible, physical-feeling affordance.
3. **Deterministic:** the same input always produces the same state change; state is inspectable and exportable.
4. **Local-first:** works with no network; no telemetry; data lives on the device.
5. **Hardware-shaped:** knobs, buttons and gauges are not decoration — they map to real controls where possible.
6. **Low-distraction:** no animations that demand attention; reduced-motion is respected.

---

## 2. Future potential upgrades

Status key: **Idea** → **Prototype** → **Ship**. Effort: S / M / L. Priority: P0 (foundation), P1 (high value), P2 (exploratory).

### 2.1 Theme + display engine (P0/P1)

| Upgrade | Why | Effort | Status |
| --- | --- | --- | --- |
| Token-based themes (green, amber, cyan, paper-white, red-night) | Different hardware and lighting conditions need different phosphor colors; one CSS variable file should drive screen, casing, glow and labels | S | Idea |
| Display-simulation controls (scanlines, curvature, persistence, burn-in, flicker, vignette) | Let real e-ink/LCD/CRT hardware dial the effect down to zero, or crank it up for an exhibit | S | Idea |
| Density modes (compact / normal / large) | Glove use, sunlight, low vision and small panels all need different type and row heights | S | Idea |
| Font fallback stack + self-hosted font option | Keep offline installers working without a CDN | S | Idea |
| High-contrast + reduced-glow accessibility mode | Monochrome glow can fail WCAG contrast; provide a hard-edged, no-blur variant | M | Idea |

**What it looks like:** `themes/green.json`, `themes/amber.json`, etc., consumed by a `applyTheme(name)` function that sets CSS custom properties; a `DISPLAY` settings page with sliders; the current demo skin becomes `themes/green.json` plus a content pack.

### 2.2 From demo to toolkit (P0)

| Upgrade | Why | Effort | Status |
| --- | --- | --- | --- |
| **View registry / manifest** | Tabs and views become data: `{ id, label, icon, render, shortcuts, hardwareKey }`. Adding a sixth destination stops being a code edit in a giant router | M | Idea |
| State schema + versioned migrations | Save files survive refactors; invalid/corrupt data falls back to defaults instead of throwing | S | Idea |
| Content/data separation | Demo content moves to `content/*.json`; the kit ships with a `content/template.json` | S | Idea |
| Single render entry point + history/undo | Every mutation goes through `commit(label, fn)`, giving undo, replay and deterministic tests | M | Idea |
| Plugin adapters (`dataSource`, `view`, `input`, `theme`) | A profile can supply data from a file, an API, a serial device or a synthetic generator without touching core | L | Idea |
| Optional TypeScript / JSDoc types | Keep buildless JS but catch shape mistakes with `checkJs` or a `.d.ts` | M | Idea |
| Export/import of a full profile | Users can carry their layout, key map, data and theme to another device as one JSON file | S | Idea |

### 2.3 Input + real hardware (P1)

| Upgrade | Why | Effort | Status |
| --- | --- | --- | --- |
| Configurable key map (`hardware.json`) | Map "wheel up", "encoder A", "button 3" to actions like `nextTab`, `scroll`, `zoom`, `select` | S | Idea |
| WebHID / WebSerial / WebBluetooth adapter | A microcontroller can send encoder/button events to the browser without drivers | M | Idea |
| Gamepad API fallback | Cheap USB controllers and arcade buttons work out of the box | S | Idea |
| Rotary-encoder semantics (acceleration, detents, long-press, double-click) | Physical knobs feel wrong without velocity and pressed-knob actions | M | Idea |
| Hardware simulator page | Test a knob layout in the browser before soldering anything | S | Idea |
| Output to LEDs / haptics / buzzers | Confirm actions without looking at the screen; useful for gloves and vehicles | M | Idea |
| Reference bridge firmware spec | A tiny documented protocol (`{"ev":"enc","id":1,"delta":1}`) for ESP32 / RP2040 / Arduino | M | Idea |

### 2.4 Data, offline and distribution (P1)

| Upgrade | Why | Effort | Status |
| --- | --- | --- | --- |
| PWA manifest + service worker + install prompt | Real "appliance" behavior: full-screen, icon on home screen, works offline | S | Idea |
| Local data adapters: JSON, CSV, IndexedDB, Markdown notes | Field logs, checklists and sensor captures need durable storage | M | Idea |
| Streaming adapters: WebSocket, MQTT, SSE, OBD-II/CAN gateway, serial | Live telemetry without a custom backend for each domain | M | Idea |
| Profile system | `profile.json` selects theme, views, data source, key map and boot text — one file switches the entire product | M | Idea |
| Offline map tiles + GPX/GeoJSON import | Move from a decorative vector map to real navigable spatial data | L | Idea |
| Optional local sync / encrypted backup | Multiple devices, still privacy-preserving | L | Idea |

### 2.5 New view components (P1/P2)

- **Forms & checklists** — set values with a knob, confirm with a button; step-by-step pre-flight or maintenance lists.
- **Log / timeline** — timestamped entries, filters, jump-to-latest; works for trips, experiments, service records.
- **Charts** — sparklines, bar gauges, threshold bands, multi-channel strip charts rendered in canvas/SVG.
- **Alert system** — threshold rules, a priority queue, an amber lamp state, a persistent banner and an optional sound; never modal.
- **Gauge cluster** — radial/linear gauges for speed, voltage, temperature, pressure, battery, signal.
- **Split/dashboard mode** — two panes side by side on wide screens, stacked on phones.
- **Text editor / notes** — monospace scratchpad with local save; useful for field observations.
- **Camera / video pane** — WebRTC or local media source for inspection cameras, with a frozen-frame button.
- **Print/export** — CSV, JSON, PDF-ish printable report from the current view.

### 2.6 Audio + alerts (P2)

- Generic UI sound set (select, confirm, error, power) with a master mute and volume curve.
- Text-to-speech readout of the selected row or an alert (eyes-free operation).
- Threshold-based tones: a slow beep that speeds up as a value approaches a limit.
- "Signal" abstraction: the tuner pattern becomes a channel picker for any live stream (serial port, radio, sensor bus).

### 2.7 Accessibility + safety (P0/P1)

- Full keyboard traversal order, visible focus, ARIA live regions for alerts and state changes.
- Font scaling without layout breakage; minimum touch target sizes; pointer-independent navigation.
- Reduced-motion, reduced-glow, high-contrast and colorblind-safe palette options (monochrome helps here).
- Explicit **non-safety-critical** disclaimer for vehicle/industrial profiles: this is an information display, not a control system for steering, braking, power or machinery.
- Hard limits on interaction while in motion, configurable per profile (e.g., vehicle profile locks text entry and reduces the number of available destinations).

### 2.8 Quality, testing, distribution (P0)

- Visual regression screenshots across themes, viewports and density modes.
- State-migration tests and deterministic replay from recorded input sequences.
- A hardware event simulator that feeds fake encoder/button events into the same input layer as real devices.
- Performance budget: first render < 100 ms, input-to-screen < 50 ms, no layout thrash on streaming updates.
- Publish as a GitHub template + optional npm package exposing the CSS tokens and core JS modules.

---

## 3. Use cases (completely unrelated to the demo skin)

Each entry describes **why this interface fits**, **typical screens**, **hardware mapping**, **data sources**, and **constraints / safety**.

### 3.1 DIY handheld mobile device ⭐

A self-built pocket computer: a small single-board computer (Raspberry Pi Zero / CM4, ESP32-P4, or an old phone board), a 3.5–5" SPI/HDMI display, 1–2 rotary encoders, 5–8 tactile buttons, a battery, and a 3D-printed case with the screen behind a protective bezel.

- **Why it fits:** the five-tab shell is ideal when you have five buttons; monochrome high contrast is readable outdoors; boot-to-known-state and local storage suit a device with no network; the physical-control strip is exactly what you'd wire to real GPIO.
- **Typical screens:** offline notes + checklists, local file browser, sensor log, GPS position/waypoints, mesh-message inbox, battery/power budget, device settings.
- **Hardware mapping:** encoder = scroll/zoom/set value; encoder press = select; five face buttons = the five tabs; side roller = next category; amber lamp = unread alert / low battery; power button = sleep with screen blanked.
- **Data:** local files, I²C/SPI sensors (temperature, humidity, air quality), GPS over serial, LoRa/mesh packets over serial, Bluetooth sensor beacons.
- **Constraints:** 480×320 to 800×480 displays, limited GPU, no hover, glove-friendly spacing, power budget (e-ink or dimmed LCD), no cloud dependency, physical debouncing.

**First prototype to try:** run the existing page in kiosk mode on a Pi + touchscreen, add a `hardware.json` that maps one USB encoder to `scroll` and its press to `select`, and swap demo content for a local JSON of field notes.

### 3.2 Car, motorcycle or boat monitor with physical knobs and buttons ⭐

An aftermarket information panel (not a replacement for the instrument cluster): a sunlight-readable display in a dash mount or DIN slot, a knurled knob, a few sealed buttons, and an amber alert lamp.

- **Why it fits:** glanceability, bounded destinations, glove-friendly physical controls, night/day monochrome palettes, and no distracting infinite content. The tuner-style dial is a natural fit for cycling through pages; the gauge motif maps to real telemetry.
- **Typical screens:** trip computer (distance, average speed, energy/fuel, range), diagnostics (error codes, coolant, voltage, tire pressures), navigation/waypoints, maintenance checklist, media/channel picker, settings.
- **Hardware mapping:** knob = scroll values / zoom map / change page; knob press = confirm; buttons = five fixed destinations; roller = cycle sub-pages; amber lamp = warning threshold; long-press power = dim/sleep.
- **Data:** OBD-II / CAN bus via a serial or Bluetooth adapter, GPS, IMU, tire-pressure sensors, marine NMEA 0183/2000, local trip log.
- **Constraints / safety:** **informational only** — never control steering, braking, throttle or lights; no text entry and no scrolling lists while the vehicle is moving (lockable via profile); daytime high-contrast white/amber theme and night dim-green/red theme; vibration, temperature and glare; power on/off with ignition; large hit areas.

**First prototype to try:** a `car.json` profile with a mock OBD-II stream over WebSocket, a gauge-cluster view, and an "alert" state when voltage drops below a configured threshold.

### 3.3 Home / building control wall panel

A fixed panel by an entryway or in a workshop: lights, climate, energy, door/window state, irrigation, air quality.

- **Why it fits:** bounded destinations beat a phone full of apps; physical knobs for temperature/brightness; always-on low-distraction display; local-only operation keeps the house working when the internet is down.
- **Hardware:** knob = set value; buttons = rooms/pages; lamp = alert; no power button needed (always-on with dim schedule).
- **Data:** MQTT / Home Assistant / Matter / local REST, plus local schedule storage.
- **Constraints:** wall-mounted portrait or landscape, large type for across-the-room legibility, screen burn-in on OLED, no accidental toggles (confirm on destructive actions).

### 3.4 Workshop bench instrument front end

A browser-based face for a USB oscilloscope, logic analyzer, bench power supply, multimeter, spectrum analyzer or solder-fume/air sensor.

- **Why it fits:** the tuner dial + waveform scope is already the right metaphor; list/detail panes become "capture list / capture detail"; knobs map to timebase, voltage scale, trigger level.
- **Hardware:** encoder 1 = timebase, encoder 2 = vertical scale, press = run/stop, buttons = measure/cursors/save/settings.
- **Data:** WebSerial/WebUSB from the instrument, or a WebSocket bridge to a local daemon.
- **Constraints:** 60 fps canvas rendering, precise numeric readouts, freeze/save frame, calibration metadata, no dropped samples.

### 3.5 Field research / environmental logger

A rugged clipboard replacement for ecology, geology, agriculture, archaeology or weather stations.

- **Why it fits:** offline notes, checklists, timestamped entries, GPS waypoints, marker-based spatial view, and a physical control strip usable with gloves.
- **Screens:** site list, observation form, specimen log, map of sample points, sensor strip charts, sync/export.
- **Hardware:** knob = move through form fields or zoom map; buttons = next page / capture / mark waypoint; lamp = unsynced data.
- **Data:** GPS, camera notes, Bluetooth sensors, soil/air/water probes, offline background maps, CSV export.
- **Constraints:** sunlight, rain, dust, long battery life, data integrity, immutable timestamps, no reliance on cell coverage.

### 3.6 Amateur radio / scanner / SDR control panel

A frequency-and-channel front end for a receiver, transceiver or software-defined radio.

- **Why it fits:** the existing dial, signal bars, channel list and live scope are a near-complete control surface already.
- **Hardware:** big knob = tune; small knob = volume/squelch; buttons = band, mode, memory, scan, log; lamp = squelch open / alert.
- **Data:** serial CAT control, WebSDR streams, local channel memory, logbook export.
- **Constraints:** licensing/regulatory compliance, precise frequency formatting, fast knob acceleration, no audio clipping.

### 3.7 Accessibility / distraction-free computing terminal

A single-purpose writing, reading or communication terminal for low-vision users, focus work, or people who want fewer distractions.

- **Why it fits:** high contrast, one screen, no notifications, predictable keyboard/physical navigation, optional speech readout, no infinite feeds.
- **Hardware:** one knob = scroll; five buttons = documents / edit / library / settings / help; lamp = unread message.
- **Constraints:** WCAG contrast, screen-reader semantics, font scaling, switch-device and sip-and-puff compatibility, no timeouts that punish slow input.

### 3.8 Industrial HMI, kiosk, museum exhibit or education kit

- **Industrial HMI:** machine status, alarm list, setpoint entry with a knob, maintenance checklist, local-only network.
- **Museum / exhibit:** a tactile "retro computer" visitors can actually operate; durable buttons, reset-to-default on idle, no network dependency.
- **Education:** a teaching kit for state machines, input handling, SVG rendering and human-computer interaction; students write a new `profile.json` and a data adapter.
- **Constraints:** tamper resistance, auto-reset, kiosk mode, sanitized external data, documented restart behavior.

### 3.9 Off-grid / emergency information panel

A go-kit display for offline manuals, checklists, power budget, water/food inventory, weather radio channels and local maps.

- **Why it fits:** boots to a known state, works without a network, stores everything locally, physical controls work when touch fails.
- **Constraints:** extreme power budget (e-ink ideal), no cloud auth, solar/battery gauge, printed fallback instructions, minimal moving parts.

### 3.10 Live-performance / music controller

A stage panel for setlists, cue sheets, synth patch selection, metronome/BPM, loop status and MIDI channel monitoring.

- **Why it fits:** big readable labels, knob-based value changes, five destinations, amber "next cue" lamp, no pop-ups mid-set.
- **Data:** WebMIDI, local setlist JSON, timecode over WebSocket.
- **Constraints:** low latency, dark-stage theme, no accidental destructive action, footswitch input mapping.

### 3.11 Cycling, hiking, sailing or drone ground station

- **Screens:** route/waypoints, battery/range, speed/heading, wind or signal strength, checklist, log.
- **Hardware:** handlebar-mounted knob/buttons, glove-friendly targets, waterproof casing.
- **Safety:** informational only; pre-ride configuration; lock interaction above a speed threshold; never primary navigation or flight control.

---

## 4. Roadmap / phases

| Phase | Theme | Candidate work | Exit criteria ("done when") |
| --- | --- | --- | --- |
| **P0 — Foundation** | Make it a kit | Extract `tokens.css`; add `themes/*.json`; create `views.manifest.js`; move demo content to `content/demo.json`; add state schema + migration; add profile import/export | A second theme + a second content pack render correctly with **no changes to the render cycle**; existing 37 checks still pass |
| **P1 — Hardware** | Real controls | `hardware.json` key map; input abstraction layer; Gamepad API adapter; WebHID prototype; hardware simulator page; encoder acceleration | An encoder and five buttons drive the same actions as keyboard/mouse; a recorded event sequence replays deterministically in tests |
| **P2 — Data & offline** | Real information | PWA + service worker; JSON/CSV/IndexedDB adapters; WebSocket/MQTT/serial adapters; charts, forms, alerts, gauge cluster; offline map + GeoJSON | A `car.json` and a `field.json` profile each boot offline, stream mock data, raise a threshold alert, and export a CSV |
| **P3 — Verticals** | Prove the use cases | Three polished profiles (vehicle, handheld field, bench instrument) with docs, default key maps and safety notes | Each profile has a README, a screenshot, a hardware wiring table and a "safety / non-goals" section |
| **P4 — Distribution** | Share it | GitHub template, optional npm package for tokens/core, visual regression suite, a11y audit, performance budget | `npx create-terminal-ui`-style starter or a "Use this template" flow produces a running themed profile in under 5 minutes |

**Priority matrix**

| | Low effort | High effort |
| --- | --- | --- |
| **High impact** | Theme tokens, key map, PWA install, profile import/export, alert lamp | View registry, data adapters, offline maps |
| **Lower impact** | Extra scanline effects, decorative casing variants, more demo content | WebBluetooth bridge, encrypted sync, native packaging |

---

## 5. Concrete near-term experiments (small, reversible)

Each of these is a 1–2 hour probe that validates an idea before any large refactor.

| # | Experiment | Files likely to change | Success criteria |
| --- | --- | --- | --- |
| 1 | **Theme swap** | `themes/amber.json`, `styles.css` (token block), `js/app.js` (`applyTheme()`) | A single function call changes screen, casing, glow and label colors; the green skin still passes visual checks |
| 2 | **Tab manifest** | `js/views.manifest.js`, `js/app.js` (router) | Adding a sixth view requires only one manifest entry and a render function; no switch-case edit |
| 3 | **Hardware key map** | `hardware.json`, `js/input.js`, `js/app.js` (`bindHardware()`) | A recorded `{"ev":"enc","id":1,"delta":1}` event scrolls the active list |
| 4 | **Profile export** | `js/state.js`, `js/app.js` (field guide action) | Export → reset → import restores tab, selection, theme and data byte-for-byte |
| 5 | **Offline install** | `manifest.webmanifest`, `sw.js`, `index.html` | Page installs, loads offline after one visit, and boots straight into the last profile |
| 6 | **Mock vehicle feed** | `examples/car.json`, `examples/adapter.js`, `docs/` | Voltage/speed values update a gauge and trigger an amber alert at a configurable threshold, with no backend |

---

## 6. Files likely to change (proposed structure)

```text
repo/
├── PLANS.md                     # this document
├── README.md                    # + pointer to PLANS.md
├── index.html
├── manifest.webmanifest         # PWA (P2)
├── sw.js                        # offline cache (P2)
├── themes/                      # token packs (P0)
│   ├── green.json
│   ├── amber.json
│   └── high-contrast.json
├── profiles/                    # product configurations (P1/P2)
│   ├── demo.json
│   ├── handheld.json
│   ├── car.json
│   └── bench.json
├── content/                     # data packs, separate from code (P0)
│   └── demo.json
├── examples/                    # mock feeds for prototypes (P2)
│   ├── car.json
│   ├── field.json
│   └── adapter.js
├── css/
│   ├── tokens.css               # extracted variables (P0)
│   ├── shell.css                # casing + CRT
│   └── views.css                # layout primitives
└── js/
    ├── core/
    │   ├── state.js             # schema, migrations, commit/undo (P0)
    │   ├── render.js            # single render entry point (P0)
    │   ├── input.js             # keyboard/pointer/touch/hardware (P1)
    │   └── registry.js          # views, themes, adapters (P0)
    ├── adapters/                # json, csv, serial, ws, mqtt (P2)
    ├── views/                   # list, detail, map, gauge, form, chart, log (P2)
    ├── audio.js                 # existing synth, generalized (P2)
    └── app.js                   # bootstrap + profile loader
```

---

## 7. Tests / validation

- **Regression:** keep the existing headless-Chrome matrix (1440×900, 1366×768, 1920×1080, 390×844, 360×740) plus screenshot diffs per theme.
- **Input matrix:** keyboard, mouse, touch, simulated encoder, gamepad, and "all inputs disabled" (kiosk read-only) paths.
- **State tests:** migration from each older schema version, corrupt-data fallback, export/import round-trip, undo/redo replay.
- **Offline tests:** airplane-mode boot, service-worker cache hit, streaming adapter reconnect behavior.
- **Accessibility:** automated contrast/ARIA audit, keyboard-only completion of every primary task, font scaling to 200% without clipping, reduced-motion and reduced-glow snapshots.
- **Performance:** input-to-render < 50 ms, first paint < 100 ms on the target single-board computer, steady-state memory with a streaming feed.
- **Hardware:** button debounce, encoder acceleration, long-press/double-click, sleep/wake, alert lamp state — driven by the event simulator first, then real hardware.

---

## 8. Risks, tradeoffs and open questions

- **Skeuomorphism vs legibility.** The worn casing and glow are the charm, but on real hardware they cost contrast and pixels. Mitigation: density modes, reduced-glow theme, and a "flat appliance" shell option.
- **Browser hardware APIs are uneven.** WebHID/WebSerial are Chromium-first; a local bridge (WebSocket to a tiny daemon) is the portable fallback.
- **Scope creep.** Eleven use cases are not eleven products. The profile system must stay small: one JSON config + one data adapter + one optional view module.
- **Safety-critical misuse.** Vehicle, marine and industrial profiles must be explicitly informational and lock interaction in motion; this needs to be in the docs and in the profile schema, not just a footnote.
- **Font licensing / offline fonts.** Self-hosting the two web fonts (or a metrically similar OFL alternative) matters for offline installers.
- **Monochrome limitation.** Some data (multichannel charts, status severity) needs shape, position, blink and text — not just color. Design a small icon/pattern vocabulary.
- **Open questions:** Should the kit ever accept a framework, or stay vanilla forever? Is a local sync daemon worth the complexity? Which single-board computer is the reference target? Should profiles be signed/validated before loading external adapters?

---

## 9. Non-goals

- No new narrative or lore content; the demo content pack stays frozen as a reference skin.
- No cloud account, telemetry, analytics or remote control requirement.
- No replacement for certified safety-critical instrument clusters, flight controls or machinery HMIs.
- No mobile app store packaging until the web/PWA path is proven on real hardware.
