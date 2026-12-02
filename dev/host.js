/* A fake Ag-Op Center host: mounts the app the way the real wrapper (src/<app>app.js in Ag-Op Center) does,
   with sample data and stand-ins for the host's callbacks. Harness only — this file never ships. */
(() => {
  const box = document.getElementById('app-box'), log = document.getElementById('h-log');
  const say = (...a) => { log.textContent = a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ') + '\n' + log.textContent; };
  let t;
  const toast = (msg) => { const el = document.getElementById('h-toast'); el.textContent = msg; el.hidden = false; clearTimeout(t); t = setTimeout(() => (el.hidden = true), 2600); };

  async function mountApp() {
    const D = window.SAMPLE_DATA;
    await window.MyApp.mount(box, {
      mode: 'agop',
      org: D.org, user: D.user,
      data: { growers: D.growers, farms: D.farms, fields: D.fields, seasons: D.seasons },
      fieldId: D.fields[0].id,
      toast,
      // the host saves and answers with a short message to show
      onSave: async (result) => { say('onSave', result); await new Promise((r) => setTimeout(r, 300)); return 'Saved'; },
      onBack: () => { say('onBack'); window.MyApp.unmount(); },
      backLabel: 'Fields',
    });
    say('mounted', window.MyApp.version);
  }
  document.getElementById('h-remount').onclick = () => { window.MyApp.unmount(); mountApp(); };
  document.getElementById('h-unmount').onclick = () => { window.MyApp.unmount(); say('unmounted'); };
  document.getElementById('h-phone').onchange = (e) => { box.classList.toggle('phone', e.target.checked); window.dispatchEvent(new Event('resize')); };
  mountApp().catch((e) => say('mount failed:', e.message));
})();
