/* KMA web-app met wachtwoord. Versie: 75c5b3c6d891
   De app-bestanden staan versleuteld op de server (*.enc). Deze service worker ontsleutelt ze op het toestel
   met de sleutel die bij het inloggen is afgeleid van het wachtwoord. Zonder sleutel: naar login.html. */
const APP = 'cadetvolgsysteem', CACHE = 'kma-' + APP + '-75c5b3c6d891', START = 'volgsysteem.html';
const ENC = new Set(["cadetbeoordeling.pdf","fonts/DejaVuSans-Bold.ttf","fonts/DejaVuSans.ttf","fonts/LICENSE-DejaVu.txt","fonts/fonts.css","html5-qrcode.min.js","index.html","kma-5gt.js","kma-academie.jpg","kma-beoordeling.js","kma-bijlagen.js","kma-boek-bewijs.js","kma-boek-chapters.js","kma-boek-dashboard.js","kma-boek-feedback.js","kma-boek-gereedschap.js","kma-boek-gesprek.js","kma-boek-herinneringen.js","kma-boek-hex240.js","kma-boek-hexaco.js","kma-boek-instroom.js","kma-boek-kameraden.js","kma-boek-links.js","kma-boek-meting.js","kma-boek-nabespreking.js","kma-boek-oefenen.js","kma-boek-onderzoek.js","kma-boek-opbouw.js","kma-boek-plannen.js","kma-boek-reactie.js","kma-boek-reservekopie.js","kma-boek-tabs.js","kma-boek-vandaag.js","kma-boek-verbeterplan.js","kma-boek-voorbeelden.js","kma-boek-weekcyclus.js","kma-book-meta.js","kma-bridge.js","kma-bronnen.js","kma-chapters.css","kma-datapunten.js","kma-deelmap.js","kma-demo.js","kma-embleem.svg","kma-eula.js","kma-gegevens.js","kma-gemak.js","kma-handleiding-cvs.js","kma-hexaco-core.js","kma-html.js","kma-hulp.js","kma-koppel.js","kma-leary.js","kma-leertaken.js","kma-lijst.js","kma-melden.js","kma-norms.js","kma-oer.js","kma-onderbouwing.js","kma-onderzoek-core.js","kma-opco.js","kma-patterns.js","kma-pss.js","kma-snelstart.js","kma-toetsplan.js","kma-transfer.js","kma-ui-boek.js","kma-ui-volg.js","kma-ui.css","kma-ui.js","kma-ux-boek.js","kma-versie.js","kma-viz.js","kma-volg-aandacht.js","kma-volg-aanraden.js","kma-volg-aar.js","kma-volg-agenda.js","kma-volg-dashboard.js","kma-volg-dtf.js","kma-volg-feedforward.js","kma-volg-gesprek.js","kma-volg-gespreksmodus.js","kma-volg-groepsnotitie.js","kma-volg-inzicht.js","kma-volg-kalibratie.js","kma-volg-oer.js","kma-volg-onderzoek.js","kma-volg-plan.js","kma-volg-refl.js","kma-volg-snel.js","kma-volg-team.js","kma-volg-tijdlijn.js","kma-volg-visuals.js","kma-vormgeving.css","kma-web-veilig.js","kma-web.js","kma-weergave.js","pdf-lib.min.js","qrcode.min.js","volgsysteem.html"]);
const PLAIN = ["login.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable.png","apple-touch-icon.png"];
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', svg: 'image/svg+xml', json: 'application/json',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', mp4: 'video/mp4', pdf: 'application/pdf', ttf: 'font/ttf', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8' };
const BASE = new URL('./', self.location).pathname;
function idb() { return new Promise((ok, bad) => { const r = indexedDB.open('kma-gate', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => bad(r.error); }); }
function getKey() { return idb().then(db => new Promise(ok => { const q = db.transaction('k').objectStore('k').get(APP); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); })).catch(() => null); }
function dropKey() { return idb().then(db => new Promise(ok => { const tx = db.transaction('k', 'readwrite'); tx.objectStore('k').delete(APP); tx.oncomplete = ok; tx.onerror = ok; })).catch(() => {}); }
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(PLAIN.concat([...ENC].map(f => f + '.enc')))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kma-' + APP + '-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
function fromCache(url) {
  return caches.open(CACHE).then(c => c.match(url).then(hit => {
    const net = fetch(url).then(r => { if (r && r.ok) c.put(url, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
}
function toLogin() { return Response.redirect(BASE + 'login.html', 302); }
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(BASE)) return;
  let rel = decodeURIComponent(u.pathname.slice(BASE.length)) || START.replace(/^\.\//, '');
  if (rel === '' ) rel = 'index.html';
  if (!ENC.has(rel)) {
    if (PLAIN.indexOf(rel) >= 0) e.respondWith(fromCache(BASE + rel));
    return;
  }
  e.respondWith(getKey().then(key => {
    if (!key) return toLogin();
    return fromCache(BASE + rel + '.enc').then(r => {
      if (!r || !r.ok) return new Response('Niet gevonden', { status: 404 });
      return r.arrayBuffer().then(buf => crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, key, new Uint8Array(buf, 12)))
        .then(plain => new Response(plain, { headers: { 'Content-Type': TYPES[(rel.split('.').pop() || '').toLowerCase()] || 'application/octet-stream' } }))
        .catch(() => dropKey().then(toLogin));   // other password since the last login: log in again
    });
  }));
});
