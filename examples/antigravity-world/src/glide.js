// Menus that move: one marker travels between options, and the text that changes enters from the side it came from.
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function glide(box, items, active) {
  const mark = document.createElement('i'); mark.className = 'glide'; mark.setAttribute('aria-hidden', 'true'); box.prepend(mark); box.classList.add('has-glide');
  const place = () => {
    const t = items.find(active); if (!t) return; const a = t.getBoundingClientRect(), b = box.getBoundingClientRect(); if (!a.width) return;
    mark.style.width = a.width + 'px'; mark.style.height = a.height + 'px'; mark.style.transform = `translate(${a.left - b.left - box.clientLeft}px, ${a.top - b.top - box.clientTop}px)`;
  };
  place(); new ResizeObserver(place).observe(box); document.fonts?.ready.then(place);
  box.addEventListener('change', place); new MutationObserver(place).observe(box, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-selected'] });
}
export const enter = (el, dir) => { if (!calm()) el.animate([{ opacity: 0, transform: `translateX(${dir * 48}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }); };
