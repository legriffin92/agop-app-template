# Host contract — how Ag-Op Center talks to the app

Ag-Op Center loads `dist/myapp.js` and `dist/myapp.css` the first time someone opens the app, then:

```js
const api = await MyApp.mount(box, opts);  // box: an empty element that fills the app area
// … the person uses the app …
MyApp.unmount();                            // when they leave: Home, another app, another organization
```

The stylesheet is switched off (`media="not all"`) while the app is closed and back on when it opens again. Mount may be called again later in the same page — it must start clean.

## `MyApp` (what the module exposes)
| Member | Meaning |
|---|---|
| `mount(elOrSelector, opts)` | Draws the app into the element. Returns a promise of a small API object (e.g. `{ setField(id) }`). If `unmount()` runs before it finishes, resolve to `null` and draw nothing. |
| `unmount()` | Removes the app's DOM, listeners, timers, maps and dialogs. Safe to call twice. |
| `version` | `'v0.1'` — shown in the app and stored with anything it saves. |
| `loadLibraries()` | Optional: preload libraries. |
| `TERMS_VERSION` | Only if the app has terms (see below). |

## `opts` (what the host passes in)
Everything is optional; the app must work with what's given and fail gently without it.

| Option | Type | Meaning |
|---|---|---|
| `mode` | `'agop'` | Running inside Ag-Op Center (a standalone public version of the app can use other modes). |
| `org` | `{ id, name }` | The organization that's open. |
| `user` | `{ id, name }` | Who's signed in. |
| `data` | `{ growers, farms, fields, seasons, crops? }` | The organization's shared data — see `docs/data.md`. Read only: never change these objects. |
| `fieldId` | string | A field to start on (when the host has a field picked). |
| `field`, `fieldName` | GeoJSON geometry, string | For single-field apps the host may pass the boundary directly. |
| `toast(msg)` | function | Show a short message at the bottom of the screen. |
| `confirm(title, text)` | function → Promise<boolean> | Ag-Op's "Are you sure?" sheet. Use it for anything that deletes. |
| `onBack()`, `backLabel` | function, string | Show a ← Back button (e.g. back to Ag-Op's field picker). |
| `onSave(result)` | async function → message | Save the app's own result. Resolve with a short message to show; throw an `Error` with a readable message if it failed. |
| `onSaveRx(payload)` | async function → message | Save a prescription to Rx Files (payload below). |
| `onSaveRecord(record)` | async function → message | Save a field activity to Records. |
| `store` | `{ get(key), set(key, value) }` (async) | Per-organization storage for this app's own data (JSON). The host backs it with an organization-scoped table. |
| `prefs` | `{ get(key), set(key, value) }` | Per-person UI preferences (last tab, units). |
| `termsAccepted`, `onTermsAccepted(rec)` | boolean, function | If the app has terms: show them when `termsAccepted` is false; call `onTermsAccepted({ version, accepted: true })` when accepted. Don't keep acceptance yourself. |
| `autoRun` | boolean | Start straight away (when the host already has everything). |

Only add new options when the app needs them, and list them in the README with what Ag-Op should pass.

## Rx payload (`onSaveRx`)
The same payload FieldPixels sends; Rx Files stores it, previews it and exports it for applicators.

```js
{
  source: 'MyApp', appVersion: 'v0.1', created: ISO date string, status: 'Draft',
  name: 'Smith Farms – North 40 – Seed – 2026',   // Grower – Field – Product – Year by default
  fileBase: 'Smith_Farms_North_40_Seed_2026',      // file-safe: used for the zip and PDF names
  category: 'Seed' | 'Dry Fert' | 'Liquid Fert' | 'Lime' | 'Other',
  product: 'Seed', units: 'seeds/ac', rateColumn: 'RATE',
  low, high, direction: 'up' | 'down',            // rate range and which way it follows the map
  basedOn: 'All years',                            // what the zones came from
  field: { id, name, acres },
  avgRate, totalProduct,
  zones: [{ zone, label, rate, acres }],
  geojson: FeatureCollection,                      // zone polygons, WGS84; properties ZONE, RATE, ACRES
  files: {
    shapefile: { name: 'Smith_Farms_North_40_Seed_2026.zip', blob },  // .shp .shx .dbf .prj (.cpg), WGS84
    pdf: { name: 'Smith_Farms_North_40_Seed_2026.pdf', blob },        // applicator sheet: map, legend, rates, totals
  },
}
```

## Record (`onSaveRecord`)
```js
{
  type: 'planting' | 'harvest' | 'tillage' | 'spraying' | 'fertilizer' | 'samples' | 'scouting' | 'irrigation' | 'other',
  date: 'YYYY-MM-DD', fieldIds: [fieldId, …], crop: 'Corn', acres: null,   // null = the fields' acres
  status: 'completed' | 'planned', operator: '', notes: '',
  data: { … },   // type-specific details (products, rates, units); describe them in the README
}
```
Ag-Op files the record into the right cropping season itself.

## Terms
Tools that give estimates or recommendations need terms: a short disclaimer in the app, `TERMS_VERSION` (a date string) on the module, the Terms pop-up when `termsAccepted` is false, and a terms line on any PDF.
