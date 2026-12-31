// The author's own background (picture, GIF or video), fonts and colours. Stored in this browser only.
const open = () => new Promise((ok, no) => { const q = indexedDB.open('inkfold-backdrop', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const tx = async (mode, fn) => { const db = await open(); return new Promise((ok, no) => { const q = fn(db.transaction('p', mode).objectStore('p')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
const get = k => tx('readonly', s => s.get(k)), put = (k, v) => tx('readwrite', s => s.put(v, k));
const FONTS = { 'Theme default': '', Hanken: "'Hanken Grotesk'", Literata: "'Literata'", Newsreader: "'Newsreader'", 'EB Garamond': "'EB Garamond'", Parisienne: "'Parisienne'", Typewriter: "'Courier Prime'" };
let look = {}, url = '', media = null, active = null;
const blank = () => ({ place: look.place });
function makeMedia(blob) {
  const m = document.createElement(blob.type.startsWith('video') ? 'video' : 'img');
  if (m.tagName === 'VIDEO') Object.assign(m, { muted: true, loop: true, autoplay: true, playsInline: true });
  m.src = url; m.className = 'my-media'; return m;
}
async function showMedia() {
  document.querySelectorAll('.my-bg, .my-window').forEach(n => n.remove());
  if (url) URL.revokeObjectURL(url);
  const blob = await get('photo'); media = null; url = '';
  delete document.documentElement.dataset.backdrop;
  if (!blob) return;
  url = URL.createObjectURL(blob); media = makeMedia(blob);
  const svg = document.querySelector('.scene svg');
  if (look.place === 'window' && svg) {
    // inside the arched window of the Cozy Library room, behind the frame and curtains
    const f = document.createElementNS('http://www.w3.org/2000/svg', 'foreignObject');
    f.setAttribute('class', 'my-window'); Object.entries({ x: 520, y: 90, width: 560, height: 470 }).forEach(([k, v]) => f.setAttribute(k, v));
    f.appendChild(media); svg.querySelector('g[clip-path]').appendChild(f);
  } else {
    const d = Object.assign(document.createElement('div'), { className: 'my-bg' });
    d.appendChild(media); document.body.prepend(d); document.documentElement.dataset.backdrop = 'on';
  }
}
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return (.299 * r + .587 * g + .114 * b) / 255; };
function paint() {
  let css = '', v = '';
  const font = FONTS[look.font];
  if (font) v += `--font-ui:${font},system-ui,sans-serif;--font-display:${font},Georgia,serif;`;
  if (look.panel) { const ink = look.text || (lum(look.panel) > .55 ? '#1c1418' : '#fbf3ee');
    v += `--surface:${look.panel};--surface-2:${look.panel};--raise:${look.panel};--page:${look.panel};--bg-2:${look.panel};--bg:${look.panel};--text:${ink};--text-2:${ink};--muted:color-mix(in srgb,${ink} 65%,${look.panel});`; }
  else if (look.text) v += `--text:${look.text};--text-2:${look.text};`;
  if (look.accent) v += `--accent:${look.accent};--accent-strong:${look.accent};--accent-ink:${lum(look.accent) > .55 ? '#1c1418' : '#fff'};--accent-soft:color-mix(in srgb,${look.accent} 16%,transparent);`;
  if (v) css = `:root:root:root, :root:root #workspace { ${v.replace(/;/g, ' !important;')} }`;
  let s = document.getElementById('my-look');
  if (!s) s = document.head.appendChild(Object.assign(document.createElement('style'), { id: 'my-look' }));
  s.textContent = css;
}
// the most common colours in the picture, or in the video's current frame
function palette() {
  if (!media) return [];
  const c = Object.assign(document.createElement('canvas'), { width: 48, height: 48 }), x = c.getContext('2d', { willReadFrequently: true });
  try { x.drawImage(media, 0, 0, 48, 48); } catch { return []; }
  const d = x.getImageData(0, 0, 48, 48).data, n = new Map();
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const k = [d[i], d[i + 1], d[i + 2]].map(a => a >> 5).join(); const e = n.get(k) || [0, 0, 0, 0]; e[0]++; e[1] += d[i]; e[2] += d[i + 1]; e[3] += d[i + 2]; n.set(k, e); }
  return [...n.values()].sort((a, b) => b[0] - a[0]).slice(0, 6).map(e => '#' + e.slice(1).map(a => Math.round(a / e[0]).toString(16).padStart(2, '0')).join(''));
}
let hooks;
async function applyPreset(x) {
  look = { ...x.look }; active = x.name; await put('look', look); await put('active', active);
  if (x.blob) await put('photo', x.blob); else await tx('readwrite', s => s.delete('photo'));
  await hooks.pick(x.theme); paint(); await showMedia();
}
export async function openThemes(h) {
  hooks = h || hooks; let presets = (await get('presets')) || [];
  if (document.querySelector('dialog.look')) return;
  const d = document.createElement('dialog'); d.className = 'look';
  const draw = () => {
    const sw = palette(), drop = 'EyeDropper' in window;
    const row = (k, label) => `<div class="lk"><b>${label}</b><input type="color" data-k="${k}" value="${look[k] || '#888888'}">${drop ? `<button class="chip" data-drop="${k}">Eyedropper</button>` : ''}
      <span>${sw.map(c => `<button class="sw" data-k="${k}" data-c="${c}" style="background:${c}" aria-label="Use ${c}"></button>`).join('')}</span></div>`;
    d.innerHTML = `<h3>Themes</h3>
      <div class="lk themes">${hooks.list.map(([k, name, a, , c]) => `<button class="chip ${!active && hooks.current() === k ? 'on' : ''}" data-theme-pick="${k}"><i style="background:linear-gradient(135deg,${a} 50%,${c} 0)"></i>${name}</button>`).join('')}</div>
      <div class="lk"><b>My presets</b>${presets.map((x, i) => `<span><button class="chip" data-use="${i}"></button><button class="chip" data-del="${i}" aria-label="Delete preset">✕</button></span>`).join('') || '<small>None saved yet.</small>'}</div>
      <div class="lk"><input class="input name" maxlength="30" placeholder="Name this look" style="flex:1"><button class="chip" data-a="save">Save preset</button></div>
      <div class="lk"><b>Background</b><button class="chip" data-a="file">Upload picture, GIF or video</button><button class="chip" data-a="none">Remove</button></div>
      <div class="lk"><b>Show it</b><select data-k="place"><option value="">Full screen</option><option value="window">Behind the library window</option></select></div>
      <div class="lk"><b>Font</b><select data-k="font">${Object.keys(FONTS).map(f => `<option>${f}</option>`).join('')}</select></div>
      ${row('text', 'Font colour')}${row('panel', 'Panels and page')}${row('accent', 'Accent')}
      <p>Built-in themes are never changed. Editing a font or colour saves it to a preset of yours.</p>
      <p>The swatches are picked from your background. “Behind the window” needs the Cozy Library theme.</p>
      <div class="lk"><button class="btn btn-quiet" data-a="reset">Back to the built-in theme</button><button class="btn btn-primary" data-a="done">Done</button></div>`;
    d.querySelectorAll('[data-use]').forEach(b => { b.textContent = presets[b.dataset.use].name; b.classList.toggle('on', b.textContent === active); });
    d.querySelector('[data-k=place]').value = look.place || ''; d.querySelector('[data-k=font]').value = look.font || 'Theme default';
    if (media && media.readyState !== undefined && media.readyState < 2) media.addEventListener('loadeddata', draw, { once: true });
    else if (media && media.complete === false) media.addEventListener('load', draw, { once: true });
  };
  // editing a font or colour on a built-in theme starts a new preset instead of changing that theme
  const set = async (k, val) => {
    look[k] = val;
    if (k !== 'place') {
      let x = presets.find(x => x.name === active);
      if (!x) { let n = 1; while (presets.some(x => x.name === `My theme ${n}`)) n++; x = { name: `My theme ${n}`, theme: hooks.current(), blob: await get('photo') }; presets.push(x); active = x.name; await put('active', active); }
      x.look = { ...look }; await put('presets', presets);
    }
    await put('look', look); paint(); if (k === 'place') await showMedia(); draw();
  };
  const builtIn = async () => { active = null; look = blank(); await put('active', null); await put('look', look); paint(); };
  const keepPhoto = async () => { const x = presets.find(x => x.name === active); if (x) { x.blob = await get('photo'); await put('presets', presets); } };
  d.onchange = e => e.target.dataset.k && set(e.target.dataset.k, e.target.value);
  d.onclick = async e => {
    const t = (e.target.closest('button') || e.target).dataset;
    if (t.themePick) { await builtIn(); await hooks.pick(t.themePick); draw(); }
    else if (t.use) { await applyPreset(presets[t.use]); draw(); }
    else if (t.del) { const [gone] = presets.splice(t.del, 1); await put('presets', presets); if (gone.name === active) await builtIn(); draw(); }
    else if (t.a === 'save') {
      const name = d.querySelector('.name').value.trim() || `My theme ${presets.length + 1}`;
      presets = presets.filter(x => x.name !== name).concat({ name, theme: hooks.current(), look: { ...look }, blob: await get('photo') });
      active = name; await put('active', active); await put('presets', presets); draw();
    }
    else if (t.c) set(t.k, t.c);
    else if (t.drop) { try { const r = await new window.EyeDropper().open(); set(t.drop, r.sRGBHex); } catch { /* cancelled */ } }
    else if (t.a === 'done') { d.close(); d.remove(); }
    else if (t.a === 'reset') { await builtIn(); draw(); }
    else if (t.a === 'none') { await tx('readwrite', s => s.delete('photo')); await keepPhoto(); await showMedia(); draw(); }
    else if (t.a === 'file') { const i = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*,video/mp4,video/webm' });
      i.onchange = async () => { await put('photo', i.files[0]); await keepPhoto(); await showMedia(); draw(); }; i.click(); }
  };
  d.addEventListener('close', () => d.remove());
  document.body.appendChild(d); draw(); d.showModal();
}
let loaded;
export function appearanceButton(bar, h) {
  hooks = h;
  if (!bar) return;
  const b = Object.assign(document.createElement('button'), { className: 'btn btn-quiet', textContent: 'Themes' });
  b.onclick = () => openThemes(); bar.appendChild(b);
  loaded ||= (async () => {
    look = (await get('look')) || {}; active = (await get('active')) || null;
    // colours chosen before this update become a preset of their own
    if (!active && (look.font || look.text || look.panel || look.accent)) {
      const presets = (await get('presets')) || [];
      presets.push({ name: 'My custom look', theme: hooks.current(), look: { ...look }, blob: await get('photo') });
      active = 'My custom look'; await put('presets', presets); await put('active', active);
    }
    paint(); await showMedia();
  })();
}
