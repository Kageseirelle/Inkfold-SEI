// Cozy Library backdrop: a garden window whose sky follows the sun (estimated from the device clock: rise 6:00, set 18:00).
let el;
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
function update() {
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
  const alt = Math.sin((h - 6) / 12 * Math.PI), day = Math.max(0, Math.min(1, alt * 2 + .3)), glow = Math.max(0, 1 - Math.abs(alt) * 2.5);
  const up = alt >= 0, t = (((h - (up ? 6 : 18)) + 24) % 24) / 12;
  const set = (k, v) => el.style.setProperty(k, v);
  set('--sky', mix([14, 20, 48], [120, 190, 235], day));
  set('--low', mix(mix([40, 46, 86], [220, 240, 250], day).match(/\d+/g).map(Number), [255, 150, 90], glow));
  set('--x', 8 + t * 80 + '%'); set('--y', 72 - Math.abs(alt) * 62 + '%');
  set('--lit', .35 + day * .65); set('--night', 1 - day);
  el.classList.toggle('moon', !up);
}
export function libraryScene() {
  if (!el) {
    el = document.createElement('div'); el.className = 'scene'; el.setAttribute('aria-hidden', 'true');
    const many = (n, c, f) => Array.from({ length: n }, (_, i) => `<i class="${c}" style="${f(i)}"></i>`).join('');
    el.innerHTML = `<div class="case l"></div><div class="case r"></div><div class="win">
      <div class="stars"></div><i class="orb"></i>${many(3, 'cloud', i => `top:${8 + i * 13}%;animation-delay:-${i * 31}s`)}
      <div class="garden">${many(16, 'flower', i => `left:${i * 6.4 + 1}%;height:${18 + (i * 37) % 34}px;--c:${['#f2a7bd', '#f6d36b', '#c9a7f2', '#fff1e0'][i % 4]};animation-delay:-${i * .7}s`)}</div>
      ${many(7, 'fly', i => `left:${(i * 29) % 90 + 5}%;top:${55 + (i * 17) % 35}%;animation-delay:-${i * 1.3}s`)}<div class="panes"></div></div>`;
    update(); setInterval(update, 60000);
  }
  return el;
}
