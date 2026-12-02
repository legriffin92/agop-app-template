# Adding a finished app to Ag-Op Center

For whoever wires the app in (the Ag-Op Center side). The app repo itself never changes Ag-Op Center. FieldPixels was added this way — `src/fieldpixelsapp.js` in Ag-Op Center is the worked example.

1. **Vendor the build.** Copy `dist/<app>.js` and `dist/<app>.css` into Ag-Op Center's `vendor/<app>/`, and add both paths to the whitelist (`MF_UI` in `server.js`) — nothing else in the folder is served.
2. **Catalog.** Add an entry to `APP_CATALOG` in `src/catalog.js` (`id, name, tier, status: 'beta', colors, desc`) and an icon in `ICONS`. App Manager can then change name, color, tier and who can use it.
3. **Wrapper** `src/<app>app.js` exposing `XApp.render(v)`:
   - loads the script once (script tag) and the stylesheet (link, switched with `media` on open/close);
   - draws Ag-Op's app bar (`appBar`, `wireNav`) and, for field apps, the Growers shelf + `FieldMap` picker;
   - mounts: `XApp.mount(box, { mode: 'agop', org, user, data: { growers: S.growers, farms: S.farms, fields: S.fields, seasons: S.seasons }, fieldId, toast, confirm: confirmSheet, onSave…, onSaveRx: (p) => RxFiles.saveFromApp(p, …), termsAccepted, onTermsAccepted })`;
   - sets `UI.teardown = () => XApp.unmount()` and, if it must not be rebuilt while working, a `busy()` check in `renderRouteKeep`.
4. **Routes.** Add the route to both dispatchers in `src/app.js` (`renderRoute` and `renderRouteKeep`) and the file to `build.js`.
5. **Server.** Only if the app saves its own data: an organization-scoped table with `server/db.js` `table()` (`org_id` in the key, `ON DELETE CASCADE`, `data` jsonb, soft delete), routes checked with `auth.roleIn` and the org from the URL — never from the request body.
6. **Terms** (if any): stored per person and version with `PUT /api/me/prefs { terms: { app, version } }`.
7. **Check** with `docs/app-criteria.md` in Ag-Op Center, then usage counting, phone layout and Home/app/org menu buttons from inside the app.
