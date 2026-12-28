/** Pointing at a building, focusing it, or touching it. Every link works without any of this. */
export function district(root) {
  const links = [...root.querySelectorAll('.dx-b')];
  links.forEach((a) => {
    const set = (on) => { a.classList.toggle('is-on', on); a.dispatchEvent(new CustomEvent('lights', { detail: on || a.matches(':focus-visible') })); };
    a.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && set(true));
    a.addEventListener('pointerleave', () => set(false));
    a.addEventListener('focus', () => set(a.classList.contains('is-on'))); a.addEventListener('blur', () => set(a.classList.contains('is-on')));
    // a finger gets its answer on the way down, and the first tap opens the project
    a.addEventListener('touchstart', () => set(true), { passive: true });
    ['touchend', 'touchcancel'].forEach((n) => a.addEventListener(n, () => setTimeout(() => set(false), 260), { passive: true }));
  });
  // coming back from a case study: nothing is left lit
  addEventListener('pageshow', (e) => { if (e.persisted) links.forEach((a) => { a.classList.remove('is-on'); a.dispatchEvent(new CustomEvent('lights', { detail: false })); }); });
}
