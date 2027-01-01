// Google Maps saved-lists helper. Paste the whole file into the page (javascript tool) on
// https://www.google.com/maps/@0,0,3z/data=!4m2!10m1!1e1?hl=en  (Saved > Lists, English UI).
// Drives the visible page only: no private endpoints. Re-paste after any full page load.
window.gml = (() => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const vis = e => !!e.offsetParent;
  const lab = e => e.getAttribute('aria-label') || '';
  const flat = s => (s || '').replace(/[\uE000-\uF8FF]/g, '').replace(/\s+/g, ' ').trim();
  const lines = e => e.innerText.split('\n').map(flat).filter(Boolean);
  const panel = () => document.querySelector('[role=main]');
  const q = s => [...panel().querySelectorAll(s)].filter(vis);
  const until = async (f, ms = 8000) => { for (let t = 0; t < ms; t += 250) { const v = f(); if (v) return v; await w(250); } return null; };
  const set = (el, v) => {
    const P = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement;
    el.focus(); Object.getOwnPropertyDescriptor(P.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const scroller = () => [panel(), ...panel().querySelectorAll('*')].find(e => e.scrollHeight > e.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(e).overflowY));
  const loadAll = async () => { const s = scroller(); if (!s) return; let p = -1, same = 0; while (same < 4) { s.scrollTop = s.scrollHeight; await w(400); same = s.scrollHeight === p ? same + 1 : 0; p = s.scrollHeight; } s.scrollTop = 0; await w(200); };
  const META = /^(Private|Shared|Public|Following)\b.*?([\d,]+) places?$/;
  const parse = e => { const l = lines(e), i = l.findIndex(x => META.test(x)); if (i < 1) return null; const m = l[i].match(META); return { name: l[i - 1], visibility: m[1], count: +m[2].replace(/,/g, ''), el: e }; };
  const cards = () => q('button').map(parse).filter(Boolean);
  const pick = (all, name, count) => {
    const hit = all.filter(c => c.name === name && (count === undefined || c.count === count));
    if (hit.length !== 1) throw new Error(`${hit.length} lists match "${name}"${count === undefined ? '' : ' with ' + count + ' places'}; nothing done`);
    return hit[0];
  };
  const rows = () => q('button').filter(b => lab(b) === 'Delete').map(del => {
    let r = del; while (r.parentElement && r.parentElement !== panel() && !r.parentElement.querySelector('input') && ![...r.parentElement.querySelectorAll('button')].some(b => (lab(b) === 'Delete' && b !== del) || lab(b) === 'More options')) r = r.parentElement;
    const main = [...r.querySelectorAll('button')].find(b => !lab(b) && flat(b.innerText));
    const note = [...r.querySelectorAll('textarea')].find(t => /note/i.test(lab(t)));
    return { r, del, main, name: main ? lines(main)[0] : '', detail: main ? lines(main).slice(1).join(' | ') : '', note: note ? note.value : '' };
  });
  const row = name => { const h = rows().filter(x => x.name === name); if (h.length !== 1) throw new Error(`${h.length} places match "${name}"; nothing done`); return h[0]; };
  const listId = () => (location.href.match(/!11m2!2s([\w-]+)/) || [])[1] || null;

  const titleBtn = () => q('button').find(b => lab(b) && lab(b) === flat(b.innerText) && !/^(Share|Add a place|Done)$/.test(lab(b)));
  const listName = () => { const i = q('input').find(x => x.maxLength === 40); if (i) return i.value; const b = titleBtn(); return b ? lab(b) : document.title.replace(/ - Google Maps$/, ''); };

  // The place pane opens beside the list; its label is the place name.
  const pane = () => [...document.querySelectorAll('[role=main]')].find(m => m !== panel() && vis(m) && lab(m));
  const paneIs = name => { const p = pane(); return p && flat(lab(p)) === name ? p : null; };
  const showPlace = async x => { for (let i = 0; i < 3 && !paneIs(x.name); i++) { x.main.click(); await until(() => paneIs(x.name), 4000); } if (!paneIs(x.name)) throw new Error('could not open ' + x.name); await w(600); return pane(); };
  // The place in the address bar, and a wait for it to move on from prev and hold still for a second.
  const place = () => { const u = location.href, c = u.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/); if (!c) return null; const fid = (u.match(/!1s(0x[0-9a-f]+:0x[0-9a-f]+)/) || [])[1] || null; return { fid, lat: +c[1], lng: +c[2], key: fid || c[1] + ',' + c[2] }; };
  const settled = async (name, prev, ms = 7000) => { let last = null, same = 0, seen = null; for (let t = 0; t < ms; t += 250) { await w(250); const p = place(); if (!p || p.key === prev) { last = null; same = 0; continue; } same = p.key === last ? same + 1 : 0; last = p.key; if (same >= 3) { if (paneIs(name)) return { ...p, sure: true }; seen = { ...p, sure: false }; } } return seen; };
  const menu = () => [...document.querySelectorAll('[role=menuitemradio]')].filter(vis);

  const api = {
    // Every list: name, visibility, count. Names are not unique.
    async index() { await loadAll(); return cards().map(({ el, ...c }) => c); },
    // Open a list from the index. Pass count when two lists share a name.
    async open(name, count) { if (!cards().some(c => c.name === name)) await loadAll(); pick(cards(), name, count).el.click(); if (!await until(() => q('button').some(b => lab(b) === 'More options') && listId())) throw new Error('list did not open'); await w(1200); return api.read(); },
    async back() { const b = [...document.querySelectorAll('button')].find(x => lab(x) === 'Back' && vis(x)); if (b) b.click(); await until(() => cards().length > 3); return cards().length; },
    // The open list. count is Google's own number: if items.length differs, the read is incomplete or you are not the owner.
    async read() { await loadAll(); const t = flat(panel().innerText), m = t.match(/(Private|Shared|Public|Following) · ([\d,]+) place/); const d = q('textarea').find(x => /description/i.test(lab(x)));
      return { name: listName(), id: listId(), visibility: m && m[1], count: m && +m[2].replace(/,/g, ''), description: d ? d.value : '', items: rows().map(({ name, detail, note }) => ({ name, detail, note })) }; },
    // Same as read(), plus the permanent place id and coordinates (opens each place in turn, about 2 s each).
    // Maps updates the address after the click, and for a moment it still holds the previous place. So wait until
    // the place's own pane is open and the address shows a different place that has stopped changing.
    // An item that could not be confirmed gets unconfirmed: true.
    async readFull() { const out = await api.read(); const rs = rows(); let prev = null;
      for (let i = 0; i < rs.length; i++) {
        const it = out.items[i]; if (i === 0 && !paneIs(it.name)) prev = (place() || {}).key || null;
        let got = null;
        for (let t = 0; t < 2 && !(got && got.sure); t++) { if (!paneIs(it.name) || t) rs[i].main.click(); got = await settled(it.name, prev) || got; }
        it.fid = got ? got.fid : null; it.lat = got ? got.lat : null; it.lng = got ? got.lng : null;
        if (!got || !got.sure) it.unconfirmed = true; if (got) prev = got.key;
      } return out; },
    async create(name) { if (name.length > 40) throw new Error('list names are limited to 40 characters'); const b = q('button').find(x => /New list$/.test(flat(x.innerText))); if (!b) throw new Error('go to the list index first'); b.click(); if (!await until(() => /Untitled list/.test(document.title))) throw new Error('no new list'); await w(800); await api.rename(name); return api.read(); },
    async rename(name) { if (name.length > 40) throw new Error('list names are limited to 40 characters'); if (pane()) throw new Error('a place is open: go back() and open() the list again before renaming'); const find = () => q('input').find(i => i.maxLength === 40); let i = find(); if (!i) { const b = titleBtn(); if (!b) throw new Error('title not editable'); b.click(); i = await until(find); } set(i, name); i.blur(); await w(1500); return listName() === name; },
    async describe(text) { const d = q('textarea').find(x => /description/i.test(lab(x))); set(d, text); d.blur(); await w(1200); return d.value === text; },
    // Suggestions for a query in the open list. Read them, then call addChoice(n).
    async suggest(query) { const find = () => q('input').find(i => /Search for a place to add/i.test(i.placeholder + lab(i))); let i = find(); if (!i) { q('button').find(b => lab(b) === 'Add a place').click(); i = await until(find); } set(i, ''); await w(300); set(i, query); await w(2500); return [...document.querySelectorAll('[role=option]')].filter(vis).map((o, n) => n + ': ' + flat(o.innerText)); },
    async addChoice(n) { const names = rows().map(r => r.name); const o = [...document.querySelectorAll('[role=option]')].filter(vis)[n]; if (!o) throw new Error('no such suggestion'); o.click(); await until(() => rows().length > names.length, 6000); await w(500); return rows().length > names.length ? { added: rows()[0].name, total: rows().length } : { added: null, total: rows().length, why: 'count unchanged: already in the list, or not saved' }; },
    async note(place, text) { const x = row(place); let t = [...x.r.querySelectorAll('textarea')].find(e => /note/i.test(lab(e))); if (!t) { [...x.r.querySelectorAll('button')].find(b => lab(b) === 'Add note').click(); t = await until(() => [...row(place).r.querySelectorAll('textarea')].find(e => /note/i.test(lab(e)))); } set(t, text); t.blur(); await w(1200); return row(place).note; },
    async remove(place) { const n = rows().length; row(place).del.click(); await until(() => rows().length < n); return { removed: rows().length === n - 1, total: rows().length }; },
    // Save the exact place (no search, no guessing) from the open list into another list. Never un-saves.
    async copyTo(place, target, count) { const p = await showPlace(row(place)); const sb = [...p.querySelectorAll('button')].find(b => vis(b) && /^Saved?( \(\d+\))?$/.test(flat(b.innerText))); if (!sb) throw new Error('no Save button for ' + place);
      sb.click(); if (!await until(() => menu().length > 1)) throw new Error('save menu did not open'); await w(500);
      const close = async () => { if (menu().length) sb.click(); await until(() => !menu().length, 3000); };
      let hit; try { hit = pick(menu().map(parse).filter(Boolean), target, count); } catch (e) { await close(); throw e; }
      if (hit.el.getAttribute('aria-checked') === 'true') { await close(); return { place, target, result: 'already there' }; }
      hit.el.click(); await until(() => !menu().length); await w(1200); return { place, target, result: 'saved' }; },
    // Show a value as page text so a page-text tool can read it whole. Reload the page afterwards.
    show(v) { document.body.textContent = 'GML-BEGIN ' + JSON.stringify(v) + ' GML-END'; return 'shown'; },
  };
  return api;
})();
'gml ready';
