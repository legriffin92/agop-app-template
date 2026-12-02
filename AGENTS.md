# AGENTS.md — building an app for Ag-Op Center

Read this first, then the files in `docs/`. This repo is a starter for a new app that will be **mounted inside Ag-Op Center** (agopcenter.com).

## What Ag-Op Center is
An iPad-style web app for agronomy work: a Home screen of app tiles, and apps that share one organization's data — Growers › Farms › Fields (with boundaries), Cropping seasons, Records, Crops, Fertilizers, Rx Files. People belong to one or more organizations and switch between them. It runs on phones, tablets and computers. Plain JavaScript, no framework, no build step beyond concatenation; Node server with Postgres.

## What you are building
A **mounted app**: one self-contained JavaScript module plus one stylesheet that Ag-Op Center loads on demand and mounts into a box.

```js
const api = await MyApp.mount(el, opts);   // draw into el; resolves when ready
MyApp.unmount();                           // remove everything; Ag-Op calls this when the person leaves the app
MyApp.version                              // 'v0.1'
```

- Source: `src/app.js` (logic), `src/markup.html` (HTML), `src/style.css` (styles).
- Build: `python3 build.py` → `dist/myapp.js` and `dist/myapp.css`. Commit `dist/` too.
- Try it: `python3 -m http.server 8000` in the repo root, open http://localhost:8000/dev/ — a fake Ag-Op host with sample data. Tick **Phone width** to check phones. Use **Remount/Unmount** to check clean-up.
- Rename the starter first: `python3 tools/rename.py "Yield Calc" yieldcalc ycl` (display name, id, 2–4 letter prefix).

The app gets everything it needs through `opts` (see `docs/host-contract.md`). Ag-Op Center writes a small wrapper on its side that loads your files, picks the field, passes the organization's data and handles saving. **You do not edit Ag-Op Center** and you do not need its code.

## Hard rules
1. **One global only:** `window.MyApp`. Everything else lives inside the bundle's closure.
2. **Prefix everything:** DOM ids, classes and data attributes start with your prefix (`mya-`). Nothing generic (`main`, `map`, `status`, `btn`, `card`) — Ag-Op Center already uses those.
3. **CSS stays inside the app:** every rule under the root class (`.mya`). No rules on `:root`, `html`, `body`, bare elements or `*` outside `.mya`. CSS variables are declared on `.mya`.
4. **Fill the box, don't own the window:** the root is `height:100%`; never `100vh`, never `position:fixed` for layout (fixed is fine for a modal dialog), never scroll or resize the page.
5. **Clean up on unmount:** remove window/document listeners, timers, intervals, observers, Leaflet maps, overlays and dialogs. Async work that finishes after unmount must be dropped (check an `alive` flag). Mount → unmount → mount again must work with no leftovers and no doubled listeners.
6. **No secrets in the browser:** no API keys, tokens or passwords in the code. Anything that needs a key is done by Ag-Op Center's server and passed in, or asked for through a callback.
7. **No storage of your own:** no localStorage, cookies or IndexedDB for organization data. Data is saved through the host callbacks (`onSave`, `onSaveRx`, `store`). Small UI preferences (last tab) may use `opts.prefs` if the host gives it.
8. **Use the shared data, don't copy it:** growers, farms, fields, boundaries and seasons come from `opts.data`. Never ask the user to upload or retype fields Ag-Op already has.
9. **Libraries:** load on first mount, pinned versions, reuse what's already on the page. Leaflet **1.9.4** is already on `window.L` in Ag-Op Center — check before loading. No frameworks (React, Vue…) unless agreed first.
10. **No network calls to Ag-Op's API.** The host passes data in and takes results out. Outside public services (weather, imagery tiles) are fine if they need no key.
11. **Phones and tablets first-class:** touch targets ≥ 40 px, inputs ≥ 16 px font (stops iOS zoom), `inputmode="decimal"`/`numeric` on number inputs, nothing important hidden behind the on-screen keyboard, no hover-only controls.
12. **Plain words in the UI:** short labels, no jargon. Show units (ac, lb/ac, gal/ac). Recommendations carry a short "estimate" note and the app's terms.

## How things look
Follow `docs/design.md`: light theme, Inter, Ag-Op green `#2f9e57` and blue `#1f6fb8`, solid colors (no gradients), white rounded cards (16 px), 10 px rounded inputs and buttons, one green primary button per screen.

## Outputs
- **Prescriptions (Rx)** go to Ag-Op's Rx Files app through `opts.onSaveRx(payload)` with the payload in `docs/host-contract.md` (shapefile zip + applicator PDF + zones).
- **Field activities** (planting, spraying, fertilizer, harvest…) go to Records through `opts.onSaveRecord(record)`.
- **Anything else** the app saves goes through `opts.onSave(result)` or `opts.store`.
- The host answers each save with a short message ("Saved to Rx Files") to show.

## When you're done
Work through `docs/checklist.md`. Every box must be true. Then bump `VERSION` in `build.py`, run the build, update `README.md` (what the app does, its options, its version) and commit `src/` and `dist/`.

## Don't
- Don't add a login, user accounts, organizations or billing — Ag-Op Center owns those.
- Don't add a field upload/drawing flow unless the app is specifically about boundaries.
- Don't change files outside this repo or assume Ag-Op Center's internal functions exist.
- Don't use Nutrien or NutriScription names in the app.
