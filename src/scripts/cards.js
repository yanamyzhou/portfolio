/**
 * Card animations. Each one plays while it is on screen, fades out, and starts again.
 *   .scene                 drawn in a shadow root: data-loop (seconds), data-rate (speed)
 *   [data-intro="zero"]    the CLARIS countdown, drawn in the page
 */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FADE = 450;

function loop(watch, card, { seconds, rate = 1, fade, video }) {
  let on = false;
  let timers = [];
  const at = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clear = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };
  const play = () => {
    clear();
    if (video) {
      video.pause();
      video.currentTime = 0;
    }
    card.classList.remove('run', fade);
    void card.offsetWidth;
    card.classList.add('run');
    if (rate !== 1) card.getAnimations({ subtree: true }).forEach((a) => (a.playbackRate = rate));
    /* the recording of the live site only plays for the last second and a half */
    if (video) at(() => video.play().catch(() => {}), (seconds - 1.5) * 1000);
    at(() => {
      video?.pause();
      card.classList.add(fade);
      at(play, FADE);
    }, seconds * 1000);
  };
  const ready = () => Promise.all([...card.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
  new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting && !on) {
        on = true;
        if (video) video.preload = 'auto';
        ready().then(() => on && play());
      } else if (!e.isIntersecting && on) {
        on = false;
        clear();
      }
    },
    { threshold: 0.35 },
  ).observe(watch);
}

export function startCards() {
  document.querySelectorAll('.scene').forEach((host) => {
    /* browsers without declarative shadow DOM */
    const t = host.querySelector('template');
    if (!host.shadowRoot && t) {
      host.attachShadow({ mode: 'open' }).append(t.content);
      t.remove();
    }
    const card = host.shadowRoot.querySelector('.card');
    const video = card.querySelector('video');
    const seconds = +host.dataset.loop;
    if (video) video.muted = true;
    if (still) {
      /* hold the last frame */
      card.classList.add('run');
      card.getAnimations({ subtree: true }).forEach((a) => {
        a.pause();
        a.currentTime = (seconds - 0.1) * 1000 * +host.dataset.rate;
      });
      return;
    }
    loop(host, card, { seconds, rate: +host.dataset.rate, fade: 'out', video });
  });

  if (still) return;
  document.querySelectorAll('.card__media[data-intro="zero"]').forEach((card) => {
    card.setAttribute('data-intro-ready', '');
    loop(card, card, { seconds: 8.8, fade: 'zfade' });
  });
}
