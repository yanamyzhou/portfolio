/** Day to evening on Home and About: the sky first, then the walls, then the windows, then the street lamps. Press again at any point to turn back. */
const root = document.documentElement;
if (document.startViewTransition) {
  const start = document.startViewTransition.bind(document);
  let live = null;
  document.startViewTransition = (f) => { live = start(f); live.finished.catch(() => {}).then(() => { live = null; }); return live; };
  // while the light is changing the browser shows pictures of the page, so the button is found by position
  addEventListener('pointerdown', (e) => {
    if (!live || !root.classList.contains('is-turning')) return;
    const b = document.querySelector('.nav__sky')?.getBoundingClientRect();
    if (!b || e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) return;
    const now = live; e.preventDefault();
    now.updateCallbackDone.then(() => { now.skipTransition(); window.setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'); }, () => {});
  }, true);
}
// the browser's own bar takes the color of these pages
const tint = () => { const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = root.dataset.theme === 'dark' ? '#17191B' : '#FAF9F7'; };
tint(); addEventListener('themechange', tint);
// already home: the signature takes you to the top instead of loading the page again
document.querySelector('.nav__logo')?.addEventListener('click', (e) => { if (location.pathname !== '/' || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); scrollTo({ top: 0 }); if (location.hash) history.replaceState(null, '', '/'); });
