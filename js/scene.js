// Cozy Library backdrop, painted in SVG. Sky and sun follow the device clock (rise 6:00, set 18:00).
let el;
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t))})`;
let seed = 7; const rnd = (a, b) => a + (seed = seed * 16807 % 2147483647) / 2147483647 * (b - a);
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const rect = (x, y, w, h, f, x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${x2}/>`;
const dot = (x, y, r, f, x2 = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`;
function bookcase(x0) {
  let s = rect(x0, 0, 330, 1000, '#24140d');
  for (let y = 150; y <= 1000; y += 140) {
    for (let x = x0 + 18; x < x0 + 300;) {
      const w = rnd(14, 32), h = rnd(82, 122), c = ['#6e2a2c', '#27463a', '#8a6a34', '#2d3a5a', '#7a4b2a', '#b79a6b', '#4b2942'][Math.floor(rnd(0, 7))];
      s += rect(x, y - h, w, h, c, 'rx="2"') + rect(x, y - h, w, h, 'url(#round)') + rect(x, y - h + 12, w, 3, '#d9b46a') + rect(x, y - 18, w, 3, '#d9b46a');
      x += w + 1;
    }
    s += rect(x0, y, 330, 18, 'url(#wood)') + rect(x0, y + 18, 330, 16, '#000', 'opacity=".35"');
  }
  return s + rect(x0, 0, 16, 1000, 'url(#wood)') + rect(x0 + 314, 0, 16, 1000, 'url(#wood)');
}
const leaves = (cx, cy, r, cols) => many(70, () => { const a = rnd(0, 6.3), d = Math.sqrt(rnd(0, 1)) * r, y = cy + Math.sin(a) * d * .8;
  return dot(cx + Math.cos(a) * d, y, rnd(8, 20), cols[y < cy - r * .25 ? 2 : y > cy + r * .25 ? 0 : 1], 'opacity=".9"'); });
const curtain = (x, f) => `<g transform="translate(${x}) scale(${f} 1)"><path d="M0 70H150C140 250 60 330 58 390C62 460 120 520 135 640H0Z" fill="url(#velvet)"/><path d="M30 75C38 230 20 330 34 390S30 540 46 635M85 75C85 220 40 330 46 390S80 520 92 635" stroke="#2c0d10" stroke-width="12" fill="none" opacity=".5"/>${rect(0, 376, 66, 18, '#d4a94f', 'rx="9"')}</g>`;
function paint() {
  const arch = 'M520 560V300C520 160 640 90 800 90S1080 160 1080 300V560Z';
  const g = (id, stops, x = 0, y = 1) => `<linearGradient id="${id}" x2="${x}" y2="${y}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
  return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMin slice" width="100%" height="100%">
  <defs>${g('wood', [[0, '#a06c41'], [.4, '#70462a'], [1, '#3b2314']])}${g('sky', [[0, 'var(--sky)'], [1, 'var(--low)']])}
  ${g('round', [[0, '#000', .45], [.3, '#fff', .18], [.65, '#000', 0], [1, '#000', .55]], 1, 0)}
  ${g('velvet', [[0, '#3f1216'], [.3, '#8d3038'], [.55, '#541a20'], [.8, '#953a40'], [1, '#451418']], 1, 0)}
  ${g('beam', [[0, '#ffe2a8', .34], [1, '#ffe2a8', 0]])}
  <radialGradient id="glow"><stop stop-color="#ffd58a" stop-opacity=".8"/><stop offset="1" stop-color="#ffb45c" stop-opacity="0"/></radialGradient>
  <radialGradient id="dim" r=".75"><stop offset=".45" stop-opacity="0"/><stop offset="1" stop-opacity=".7"/></radialGradient>
  <filter id="soft"><feGaussianBlur stdDeviation="3"/></filter><clipPath id="view"><path d="${arch}"/></clipPath></defs>
  ${rect(0, 0, 1600, 1000, '#33221a')}${many(40, i => rect(i * 40, 0, 2, 720, '#4a3226', 'opacity=".5"'))}
  <g clip-path="url(#view)">${rect(520, 90, 560, 470, 'url(#sky)')}
    <g class="stars">${many(55, () => dot(rnd(520, 1080), rnd(95, 330), rnd(.6, 1.8), '#fff'))}</g>
    <g class="orb">${dot(0, 0, 70, 'url(#glow)')}${dot(0, 0, 22, '#fff0bd', 'class="disc"')}</g>
    ${many(3, i => `<g class="cloud" style="animation-delay:-${i * 37}s" filter="url(#soft)" opacity=".8">${many(6, k => dot(k * 17, 150 + i * 52 - rnd(0, 12), rnd(12, 24), '#fff'))}</g>`)}
    <g class="land"><path d="M520 390Q660 310 800 375T1080 350V560H520Z" fill="#7f9f8a" filter="url(#soft)"/>
    <path d="M520 420Q700 370 860 430T1080 400V560H520Z" fill="#557a49"/>
    <path d="M790 420Q760 470 830 490T760 560H880Q850 510 870 485T805 420Z" fill="#c9ad7c"/>
    ${rect(590, 340, 16, 130, '#4a3020')}${leaves(598, 330, 78, ['#2c5232', '#427040', '#73994f'])}
    ${rect(1005, 370, 13, 100, '#4a3020')}${leaves(1012, 355, 62, ['#a85d72', '#d98a9d', '#f3bcc6'])}
    ${leaves(560, 515, 55, ['#294a2b', '#3c6838', '#628b45'])}${leaves(1050, 515, 58, ['#294a2b', '#3c6838', '#628b45'])}
    <g class="sway">${many(130, () => { const x = rnd(525, 1075), y = rnd(470, 555); return x > 750 && x < 890 ? '' : rect(x, y, 2, 14, '#35592f') + dot(x, y, rnd(3, 6), ['#f2a7bd', '#f6d36b', '#c9a7f2', '#fff4e2', '#e8765f'][Math.floor(rnd(0, 5))]); })}</g></g>
    <g class="flies">${many(14, i => dot(rnd(540, 1060), rnd(380, 530), 3, '#fff3a0', `style="animation-delay:-${i}s"`))}</g>
    <path d="M560 90H640L540 400V260Z" fill="#fff" opacity=".12"/></g>
  <path d="${arch}" fill="none" stroke="#5a371f" stroke-width="28"/><path d="${arch}" fill="none" stroke="#b07a48" stroke-width="5"/>
  <path d="M800 90V560M520 300H1080M520 440H1080" stroke="#6b4428" stroke-width="10"/>
  ${rect(490, 558, 620, 28, 'url(#wood)', 'rx="6"')}
  <g>${rect(940, 528, 42, 32, '#f1e3cf', 'rx="10"')}<path d="M982 535q18 4 0 17" stroke="#f1e3cf" stroke-width="5" fill="none"/><path class="steam" d="M953 522q-10-14 0-26t0-24M970 522q10-14 0-26" stroke="#fff" stroke-width="3" fill="none" opacity=".4"/>
  ${rect(610, 540, 100, 18, '#6e2a2c', 'rx="3"')}${rect(620, 524, 86, 16, '#27463a', 'rx="3"')}</g>
  ${rect(440, 62, 720, 12, '#c79a4b', 'rx="6"')}${curtain(445, 1)}${curtain(1155, -1)}
  ${bookcase(30)}${bookcase(1240)}
  ${rect(0, 720, 1600, 280, 'url(#wood)')}${many(9, i => rect(0, 725 + i * i * 4, 1600, 3, '#2a180d'))}
  <ellipse cx="800" cy="880" rx="520" ry="100" fill="#6b2a30"/><ellipse cx="800" cy="880" rx="460" ry="80" fill="none" stroke="#d2a866" stroke-width="6" stroke-dasharray="4 14"/>
  <g transform="translate(390 560)"><path d="M0 60Q10-20 90-10T170 70V220H0Z" fill="#345244"/><path d="M-30 110q30-30 55 0v120h-55ZM150 110q30-30 55 0v120h-55Z" fill="#42685a"/>${rect(12, 160, 152, 55, '#4c7565', 'rx="22"')}${rect(45, 55, 80, 70, '#b9777f', 'rx="20" transform="rotate(-9 85 90)"')}</g>
  <path d="M1180 760V470" stroke="#8c6a32" stroke-width="10"/><path d="M1125 475L1150 395H1210L1235 475Z" fill="#f0cf8e"/>${dot(1180, 470, 210, 'url(#glow)', 'opacity=".65"')}
  <path class="beam" d="M530 560H1070L1300 1000H300Z" fill="url(#beam)"/>
  ${many(30, i => dot(rnd(480, 1120), rnd(300, 900), rnd(1, 2.6), '#ffe9bd', `class="mote" style="animation-delay:-${i * .9}s"`))}
  ${rect(0, 0, 1600, 1000, 'url(#dim)')}</svg>`;
}
function update() {
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60, alt = Math.sin((h - 6) / 12 * Math.PI);
  const day = Math.max(0, Math.min(1, alt * 2 + .3)), glow = Math.max(0, 1 - Math.abs(alt) * 2.5), t = (((h - (alt >= 0 ? 6 : 18)) + 24) % 24) / 12;
  const low = [40, 46, 86].map((v, i) => v + ([222, 240, 248][i] - v) * day);
  const set = (k, v) => el.style.setProperty(k, v);
  set('--sky', mix([14, 20, 48], [105, 170, 228], day)); set('--low', mix(low, [255, 160, 100], glow));
  set('--x', 560 + t * 480 + 'px'); set('--y', 390 - Math.abs(alt) * 250 + 'px');
  set('--lit', .4 + day * .6); set('--night', 1 - day);
  el.classList.toggle('moon', alt < 0);
}
export function libraryScene() {
  if (!el) {
    el = document.createElement('div'); el.className = 'scene'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = paint(); update(); setInterval(update, 60000);
  }
  return el;
}

// Your own photo as the backdrop. Transparent areas (a cut-out window) show the animated garden behind it.
const photoDb = () => new Promise((ok, no) => { const q = indexedDB.open('inkfold-backdrop', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const tx = async (mode, fn) => { const db = await photoDb(); return new Promise((ok, no) => { const q = fn(db.transaction('p', mode).objectStore('p')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
let url;
async function showPhoto() {
  const blob = await tx('readonly', s => s.get('photo'));
  el.querySelector('.photo')?.remove(); if (url) URL.revokeObjectURL(url);
  if (!blob) return;
  url = URL.createObjectURL(blob);
  el.appendChild(Object.assign(document.createElement('img'), { className: 'photo', src: url, alt: '' }));
}
export function backdropButton(bar) {
  if (!bar) return;
  const add = (text, run) => { const b = Object.assign(document.createElement('button'), { className: 'btn btn-quiet backdrop-btn', textContent: text }); b.onclick = run; bar.appendChild(b); };
  add('Use my photo', () => { const i = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
    i.onchange = async () => { await tx('readwrite', s => s.put(i.files[0], 'photo')); showPhoto(); }; i.click(); });
  add('Default room', async () => { await tx('readwrite', s => s.delete('photo')); showPhoto(); });
  showPhoto();
}
