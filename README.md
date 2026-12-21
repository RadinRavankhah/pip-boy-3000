# Pip-Boy 3000 Mark IV — Fan Prototype

An interactive, fan-made recreation of the Fallout **Pip-Boy 3000 Mark IV** interface: an olive-drab casing with working hardware controls, a monochrome green CRT with scanlines and phosphor glow, and all five tabs — **STAT / INV / DATA / MAP / RADIO** — rebuilt from scratch in plain HTML, CSS and JavaScript. No frameworks, no build step, no game assets.

**Live demo:** <https://radinravankhah.github.io/pip-boy-3000/>

[![Pip-Boy 3000 Mark IV prototype showing the Status screen](docs/status.webp)](https://radinravankhah.github.io/pip-boy-3000/)

## What works

- **Boot sequence + CRT** — `PIP-OS(R) V7.1.0.8` boot text (with the classic `38911 BYTES FREE` / `NO HOLOTAPE FOUND` lines), a click-to-skip path, CRT glass, scanlines, rolling band, vignette and phosphor glow. The amber **POWER** button (or `P`) shuts the unit off and boots it again.
- **STAT** — `STATUS` (Vault Boy–style mascot, equipped weapon, damage/energy/rad resistances, HP / LEVEL / AP), `SPECIAL` (all seven stats with descriptions and an SVG emblem), `PERKS` (five perks with rank pips, effects and next-rank requirements).
- **INV** — 40 items across `WEAPONS / APPAREL / AID / MISC / JUNK / MODS / AMMO`. Equip weapons and apparel, use aid items (Stimpak heals, RadAway lowers rads, Nuka-Cola restores AP), drop junk, switch to **COMPONENT VIEW**, and sort by name, weight or value. Carry weight, caps and equipped weapon stay live in the footer.
- **DATA** — five quests (track/untrack, objectives, rewards, **SHOW ON MAP**), five settlements (population, happiness, food, water, power, defense, beds; **SHOW ON MAP**) and five character stats.
- **MAP** — a hand-drawn vector Commonwealth map with 15 markers. Drag to pan, wheel / `+` `−` / buttons to zoom (100–320%), `0` or the crosshair to recenter, switch between **WORLD MAP** and **LOCAL MAP**, open marker info cards, and set or clear a waypoint route from the player arrow. Tracked quests also draw a route.
- **RADIO** — five original stations (Diamond City Radio, Classical Radio, Radio Freedom, Silver Shroud Radio, Vault 111 Emergency). Every broadcast is synthesized live with the Web Audio API — there are no audio files. The tuner needle, live analyser oscilloscope, now-playing block, action button and footer all reflect real audio state; `TUNE IN`/`STOP`, `SCAN` and the volume cycle work from keyboard, touch or hardware.
- **Hardware that actually works** — the painted `STAT…RADIO` labels, the ribbed wheel, the side roller, the RADS gauge, the scalloped **TUNE** knob (its amber index tracks the selected frequency), the **VOL** knob, the four radio/soft keys and the **POWER** button. Mobile gets a dedicated tab strip with large touch targets.
- **Field guide** — `H`, `?` or the `MANUAL` button opens the operator's manual. It swaps to a touch guide on phones, and **RESET DEMO DATA** requires a second press to confirm.
- **State that persists** — inventory changes, HP/AP/rads, tracked quest, waypoint, active tab/sub-tab, selections, sort order and volume are saved to `localStorage` under `pipboy3000.v1`.
- **Responsive** — the desktop casing scales to fit the viewport; on phones the CRT fills the screen width with a hardware strip underneath.

## Screens

| RADIO — live synth + analyser | MAP — marker card + quest status |
| --- | --- |
| ![Radio tab on air](docs/radio.webp) | ![Map tab with Museum of Freedom selected](docs/map.webp) |
| **DATA — quest log** | **INV — weapons** |
| ![Quest log](docs/data.webp) | ![Weapons inventory](docs/inventory.webp) |

<p align="center"><img src="docs/mobile.webp" alt="Phone layout: Status, Inventory and Radio on air" width="900"></p>

## Controls

| Input | Action |
| --- | --- |
| `1`–`5` or `←` / `→` | Switch main tab (STAT / INV / DATA / MAP / RADIO) |
| `Q` / `E` | Switch sub-tab (STATUS → SPECIAL → PERKS, weapons → apparel → …, quests → workshops → stats) |
| `↑` / `↓` | Move the list selection |
| `Enter` | Primary action for the selected row (equip, use, track, tune in…) |
| `Tab` | Move focus through every button; `Shift+Tab` reverses |
| `M` | Mute / unmute all audio |
| `P` | Power the CRT off / on |
| `H` or `?` | Open the field guide (`Esc` closes it) |
| Map: drag / wheel | Pan / zoom the map |
| Map: `+` `−` `0` | Zoom in, zoom out, recenter |

On desktop you can also click the painted hardware: the **tab labels** on the right select tabs, the **ribbed wheel** and **roller** cycle tabs, the **TUNE** knob cycles and starts stations, the **VOL** knob cycles volume, the **RADS** gauge is clickable, and **POWER** sleeps or wakes the unit. On a phone, use the tab strip under the screen, the action buttons, and tap/drag directly on the map and radio.

## Run it locally

There is no build step. Either open `index.html` directly in a modern browser, or serve the folder:

```bash
git clone https://github.com/RadinRavankhah/pip-boy-3000.git
cd pip-boy-3000
python -m http.server 8080
# open http://localhost:8080
```

The two fonts (`Share Tech Mono` and `VT323`) load from Google Fonts; offline, the page falls back to `Courier New` and still works.

## Project layout

```text
pip-boy-3000/
├── index.html        # device shell, hardware controls, screen chrome, forms
├── styles.css        # worn casing, CRT glass, all views, responsive phone layout
├── js/
│   ├── data.js       # original demo content, SVG mascot/icons/map
│   ├── audio.js      # Web Audio synth: 5 stations, static, CRT blips, analyser
│   └── app.js        # state, persistence, rendering, boot, map, radio, keyboard
├── docs/             # screenshots used in this README
├── LICENSE
└── README.md
```

## Notes on the build

- **Everything visual is original.** The casing, CRT layers, mascot, item icons, map, emblems, dial marks and hazard stripe are CSS gradients or inline SVG written for this project. No textures, models, screenshots, sounds, music, voices or logos from the games are bundled.
- **Everything audible is synthesized at runtime.** Each station is a small Web Audio step sequencer (bass, lead, chords, percussion, noise beds); volume and mute go through a master gain and compressor. The analyzer scope is fed from the real master bus and auto-scales quiet passages.
- **All characters, items, quests, broadcasts and map art are original fan-made demo content.** The project is unaffiliated with Bethesda Softworks; "Fallout", "Pip-Boy" and "RobCo" are used only as fan reference.
- **Reset any time.** Open the field guide (`H`) and press **RESET DEMO DATA** twice, or clear the `pipboy3000.v1` key in your browser's site data.

## Verification

Checked in headless Chrome with real pointer and keyboard input:

- 37/37 automated checks passed across **1440×900, 1366×768, 1920×1080, 390×844 and 360×740**.
- Zero console errors, uncaught exceptions or failed network requests.
- Interaction coverage: tab/sub-tab switching, row selection, equip/use/sort/component view, quest tracking and map jump, marker cards, waypoint toggle, map drag and keyboard zoom, TUNE IN/STOP, live `AudioContext` + non-zero analyser waveform, mute, hardware TUNE knob, keyboard shortcuts, help open/close/focus, two-step reset, power cycle + boot replay, persistence after reload, mobile tap playback, reduced-motion boot, and no horizontal overflow at any tested width.

## Future plans

[PLANS.md](PLANS.md) catalogs potential upgrades (theming, hardware adapters, data profiles, offline install, accessibility) and real-world uses of this interface style outside its demo skin: DIY handhelds, vehicle dashboards with physical knobs and buttons, bench instruments, building panels, field loggers and more.

## Credits

- Fonts: [Share Tech Mono](https://fonts.google.com/specimen/Share+Tech+Mono) and [VT323](https://fonts.google.com/specimen/VT323), served by Google Fonts under the SIL Open Font License.
- Design, code, art and sound: built from scratch for this fan prototype.

## License

Code and original artwork are released under the [MIT License](LICENSE). Fan-made project — not affiliated with or endorsed by Bethesda Softworks.
