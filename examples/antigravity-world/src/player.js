// Plays the opening film: theme and shape pick the file, chapters seek, and the caption follows the time.
const CH = [0, 4.6, 10, 16, 22.6], END = 29, SHOW = [3.8, 9.2, 15.4, 22, 26.2]; // chapter starts, length, composed frame of each
export function mountPlayer(section) {
  const $ = (s) => section.querySelector(s), video = $('video'), panel = $('.panel'), note = $('[data-note]'), pause = $('[data-pause]'), beats = [...section.querySelectorAll('[data-beat]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), slim = matchMedia('(max-width: 899px)'), params = new URLSearchParams(location.search), frozen = params.get('t');
  const en = (document.documentElement.lang || '').toLowerCase().startsWith('en'), base = (section.dataset.base || 'film').replace(/\/$/, '');
  const txtPlay = en ? 'Play film' : 'Reproduzir o filme', txtPause = en ? 'Pause film' : 'Pausar o filme';
  let chapter = -1, stopped = calm.matches || frozen !== null, visible = false, file = '', aim = 0, jumping = false; // jumping: the old time must not relabel the chapter just picked
  const bar = document.createElement('div'); bar.className = 'film-bar'; bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<i></i>'; panel.prepend(bar); note.setAttribute('aria-live', 'off');
  const at = (t) => CH.reduce((a, c, i) => (t >= c ? i : a), 0);
  function label(i) { if (i === chapter) return; chapter = i; beats.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); if (note.textContent !== beats[i].dataset.beat) note.textContent = beats[i].dataset.beat; }
  function play() { pause.textContent = stopped ? txtPlay : txtPause; pause.setAttribute('aria-pressed', String(stopped)); if (visible && !stopped && !document.hidden) video.play().catch((e) => { if (e.name !== 'NotAllowedError') return; stopped = true; pause.textContent = txtPlay; pause.setAttribute('aria-pressed', 'true'); }); else video.pause(); }
  function load() {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light', name = `${base}/${theme}-${slim.matches ? 'narrow' : 'wide'}`; if (name === file) return;
    const t = video.readyState ? video.currentTime : aim; file = name; pause.hidden = frozen !== null; video.poster = `${name}.jpg`; video.src = `${name}.mp4`;
    video.addEventListener('loadedmetadata', () => { if (t) video.currentTime = t; play(); }, { once: true });
  }
  // A short dip hides the seek, so a chapter change reads as a camera move.
  function go(i) {
    note.setAttribute('aria-live', 'polite'); label(i); aim = stopped ? SHOW[i] : CH[i] + 0.2; const seek = () => { video.currentTime = aim; };
    if (!video.readyState) return; jumping = true; video.addEventListener('seeked', () => { jumping = false; }, { once: true }); if (calm.matches) seek(); else { const d = video.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.04)' }], { duration: 160, fill: 'forwards' }); d.onfinish = () => { seek(); video.addEventListener('seeked', () => { d.cancel(); video.animate([{ opacity: 0, transform: 'scale(0.97)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }); }, { once: true }); }; }
  }
  function tick() { if (!jumping && !video.seeking && !video.paused) label(at(video.currentTime)); bar.firstChild.style.transform = `scaleX(${video.currentTime / END})`; if (!video.paused) requestAnimationFrame(tick); }
  video.addEventListener('error', () => { pause.hidden = true; }); // the poster stays and the chapters still change the caption
  video.addEventListener('play', tick); video.addEventListener('seeked', tick);
  beats.forEach((b, i) => b.addEventListener('click', () => go(i)));
  pause.addEventListener('click', () => { stopped = !stopped; play(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; play(); }, { threshold: 0.1 }).observe(video);
  document.addEventListener('visibilitychange', play); window.addEventListener('themechange', load); slim.addEventListener('change', load);
  calm.addEventListener('change', () => { if (calm.matches) { stopped = true; play(); } });
  const b = Number(params.get('beat') || 0); aim = frozen !== null ? (b ? SHOW[b] : Number(frozen)) : calm.matches ? SHOW[4] : 0;
  section.classList.add('has-scene'); pause.hidden = frozen !== null; label(at(aim)); load();
}
