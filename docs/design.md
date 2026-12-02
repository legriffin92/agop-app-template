# Design — looking like Ag-Op Center

The app should feel like part of Ag-Op Center, not a separate site. `src/style.css` already has these as variables on `.mya`.

## Colors (solid — no gradients)
| Use | Color |
|---|---|
| Primary (green) — main button, selected, positive numbers | `#2f9e57` (hover/dark `#1f7a43`, light background `#e7f5ec`) |
| Secondary (blue) — links, focus rings, info | `#1f6fb8` (dark `#165590`, light `#e6f0fa`) |
| Text | `#15302a`; secondary text `#465a56`; muted `#7a8a87` |
| Lines / borders | `#dde6e3`; very light `#eef3f1` |
| Page background | `#f3f7f5`; cards `#ffffff` |
| Danger (delete, negative) | `#c8423a` · Warning `#c98a12` |

## Type
- **Inter** (falls back to the system font). Body 14 px, small/muted 12–13 px, card titles 16 px bold, section titles 12 px bold uppercase with letter spacing.
- Inputs use 16 px so iPhones don't zoom in.

## Shapes
- Cards: white, 1 px `#dde6e3` border, 16 px radius, soft shadow `0 1px 2px rgba(16,40,32,.06), 0 6px 18px rgba(16,40,32,.07)`.
- Inputs and buttons: 40 px tall (touch), 10 px radius.
- One green primary button per screen; others white with a border; quiet actions as text buttons.
- Pills/badges: small rounded labels (11 px bold) for status — green Running/Approved, blue Scheduled, grey Draft/Off, amber Needs attention.

## Layout
- Computer/iPad: a map or main view on the left, a ~340 px panel of controls on the right.
- Phones (≤ 760 px wide): stack — map on top, controls below; nothing side by side that needs more than ~360 px.
- Leave room at the bottom for the on-screen keyboard; scroll inputs into view when focused.

## Maps
- Leaflet 1.9.4. Satellite imagery (Esri World Imagery) as the base for field work.
- Field outlines white; the selected field yellow `#ffd84d`, 3 px.
- Zone/rate maps: a sequential ramp (light → dark green for higher rates), with a legend showing each zone's rate and acres.

## Words
- Short, plain labels: "Pick a field", "Save to Rx Files", "Rate (lb/ac)".
- Always show units. Round acres to 0.1, rates to sensible steps.
- Say what happened after an action ("Saved to Rx Files"), and what to do when something's missing ("This field has no boundary yet").
