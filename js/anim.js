// A 3D book: front cover, the book's own shelf spine, back and page edges.
export const EASE = 'cubic-bezier(.4,0,.15,1)';
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function book3d(spine, cover, color, edge) {
  const front = !!edge, sideEl = edge || spine;
  const W = Math.min(220, innerWidth * .55), H = W * 1.5;
  const r = spine.getBoundingClientRect(), sw = sideEl.offsetWidth, sh = sideEl.offsetHeight, fit = sh / H, k = front ? r.height / H : fit, T = sw / fit;
  const el = document.createElement('div'); el.className = 'book3d';
  el.style.cssText = `width:${W}px;height:${H}px;--T:${T}px;--W:${W}px;--c:${color}`;
  const face = n => el.appendChild(Object.assign(document.createElement('div'), { className: 'f b3-' + n }));
  face('back'); face('fore'); face('top'); face('bottom'); face('page');
  const side = face('side'), copy = sideEl.cloneNode(true);
  copy.removeAttribute('data-book'); copy.style.visibility = 'visible'; copy.tabIndex = -1;
  Object.assign(copy.style, { width: sw + 'px', height: sh + 'px', transform: `scale(${1 / fit})` });
  side.appendChild(copy);
  face('front').appendChild(cover);
  // from standing on the shelf (spine towards you) to held up (cover towards you)
  el.path = () => {
    const s = spine.getBoundingClientRect(), t = el.getBoundingClientRect.call(el.parentElement);
    const dx = s.left + s.width / 2 - t.left - t.width / 2, dy = s.top + s.height / 2 - t.top - t.height / 2;
    const at = (x, y, z, sc, a) => `translate3d(${x}px, ${y}px, ${z}px) scale3d(${sc},${sc},${sc}) translateZ(${-W / 2 * Math.sin(a * Math.PI / 180)}px) rotateY(${a}deg)`;
    return [{ transform: at(dx, dy, 0, k, front ? 0 : 90), offset: 0 }, { transform: at(dx, dy - 24, 60, k, front ? 30 : 90), offset: .18 },
      { transform: at(dx * .45, dy * .45 - 30, 40, (k + 1) / 2, 55), offset: .6 }, { transform: at(0, 0, 0, 1, 0), offset: 1 }];
  };
  return el;
}
export const reversed = f => f.slice().reverse().map(x => ({ ...x, offset: 1 - x.offset }));
// put an element exactly over another rectangle
export const over = r => `translate(${r.left}px, ${r.top}px) scale(${r.width / innerWidth}, ${r.height / innerHeight})`;
