# Data the app receives (`opts.data`)

The open organization's shared data, the same objects Ag-Op Center's own apps use. Treat it as **read only**. `dev/sample-data.js` has a working example of every shape.

## Growers › Farms › Fields
```js
growers: [{ id: 'g_…', name: 'Anderson Farms' }]
farms:   [{ id: 'fa_…', growerId: 'g_…', name: 'Russell North' }]
fields:  [{
  id: 'fi_…', farmId: 'fa_…', name: 'North 160',
  acres: 157.3,            // from the boundary (always; no hand-typed acres)
  geom: { type: 'MultiPolygon', coordinates: [...] } | null,   // WGS84 lon/lat; null = not mapped yet
}]
```
- A field belongs to one farm, a farm to one grower. Show names as **Grower › Farm › Field**.
- `geom` is always a MultiPolygon (holes allowed). Fields without a boundary have `geom: null` — skip them on maps and say so.
- The person may only see some growers (limited access); the host already filtered the lists.

## Cropping seasons
A cropping season = one field + one crop + the year that crop is **harvested** ("2026 Corn").
```js
seasons: [{
  id: 'se_…', fieldId: 'fi_…', year: 2026, crop: 'Corn',   // crop '' = not chosen yet
  double: false,     // true = a second (double) crop on the same field that year
  planned: true,     // true = planned, not yet planted
  goal, price,       // optional: this season's yield goal and expected sale price when set in Records
                     // (missing = the crop's defaults)
}]
```
- The main crop for a field and year is the season with `double: false`.
- Fall-sown crops (winter wheat) belong to the next year's harvest.

## Crops (optional)
```js
crops: [{ id, name: 'Corn', units: 'bu', … }]
```
The organization's crop list. Use these names when the app shows or saves a crop.

## Identity
```js
org:  { id, name }
user: { id, name }
```
Never send these anywhere outside the host callbacks.
