# Done checklist

Every box must be true before the app goes into Ag-Op Center.

## Structure
- [ ] Renamed from the starter (`python3 tools/rename.py …`): no `MyApp`, `myapp` or `mya` left.
- [ ] Only one global (`window.<YourApp>`). Check in the console: nothing else new on `window` after mounting.
- [ ] `python3 build.py` runs clean; `dist/` is committed and matches `src/`.
- [ ] `VERSION` bumped and shown in the app.

## Isolation
- [ ] Every id, class and data attribute uses the app's prefix.
- [ ] Every CSS rule is under the root class; no `:root`, `html`, `body`, bare-element or global `*` rules.
- [ ] The app fills its box (`height:100%`); no `100vh`, no page scrolling, no `position:fixed` except dialogs.
- [ ] Mount → Unmount → Mount in the dev harness: no errors, no doubled listeners, no leftover elements, maps or dialogs.
- [ ] Unmount while it's still loading: nothing appears afterwards.

## Data and safety
- [ ] All organization data comes from `opts.data`; nothing re-uploaded or retyped.
- [ ] Nothing changes the objects in `opts.data`.
- [ ] Saving only through host callbacks (`onSave`, `onSaveRx`, `onSaveRecord`, `store`); no localStorage/cookies for org data.
- [ ] No keys, tokens or passwords in the code; no calls to Ag-Op's API.
- [ ] Works with missing options (no `onSave` → no Save button; field with no boundary → a clear message).
- [ ] Deletes ask first (`opts.confirm`).

## Phones and tablets
- [ ] Checked with **Phone width** in the harness and on a real phone if possible.
- [ ] Touch targets ≥ 40 px; inputs 16 px; number inputs have `inputmode`.
- [ ] Nothing important hidden behind the on-screen keyboard.

## Outputs and terms
- [ ] Rx output matches the payload in `docs/host-contract.md` (zip + PDF + zones + geojson).
- [ ] Records match the record shape.
- [ ] Estimates/recommendations show a disclaimer; terms handled through `termsAccepted` / `onTermsAccepted`; PDFs carry a terms line.

## Docs
- [ ] `README.md` says what the app does, every option it uses, what it saves, and its version.
- [ ] Any new option or payload is described so Ag-Op Center's wrapper can be written from the README alone.
