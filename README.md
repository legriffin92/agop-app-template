# Ag-Op Center app template

A starter for building a new app that mounts inside **Ag-Op Center**. Use it as a GitHub template ("Use this template"), or copy the folder.

**Using an AI agent?** Point it at this repo and tell it to read **`AGENTS.md`** first. It holds the rules, and `docs/` holds the details.

## Quick start
```bash
python3 tools/rename.py "Yield Calc" yieldcalc ycl   # display name, app id, 2–4 letter prefix
python3 build.py                                      # → dist/yieldcalc.js + dist/yieldcalc.css
python3 -m http.server 8000                           # then open http://localhost:8000/dev/
```
The dev page is a stand-in for Ag-Op Center. It has sample growers, farms, fields and seasons, plus buttons to remount, unmount and switch to phone width. Saves show up in the log at the bottom.

## What's here
| Path | What it is |
|---|---|
| `AGENTS.md` | The brief for AI agents: what Ag-Op Center is, the hard rules, and what "done" means |
| `src/app.js`, `src/markup.html`, `src/style.css` | The app (a working starter: field picker, satellite map, a rate × acres calculator, Save) |
| `build.py` | Bundles `src/` into `dist/` (one global, everything else private) |
| `dev/` | Test harness: fake host, sample data. Never shipped |
| `docs/host-contract.md` | `mount(el, opts)` / `unmount()`, every option, and the Rx Files and Records payloads |
| `docs/data.md` | Shapes of growers, farms, fields, boundaries and cropping seasons |
| `docs/design.md` | Colors, type, spacing and layout so it looks like Ag-Op Center |
| `docs/checklist.md` | Every box ticked before it goes in |
| `docs/adding-to-agop.md` | The Ag-Op Center side: vendoring, catalog, wrapper and routes |
| `tools/rename.py` | Renames the starter (`MyApp` / `myapp` / `mya`) to your app |

## This app
*Replace this section once renamed:* what the app does, who it's for, the options it uses from the host, what it saves, and the current version (`VERSION` in `build.py`).
