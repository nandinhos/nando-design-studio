import { mount } from './stage.js';
import { bench } from './bench.js';
import { mobile } from './mobile.js';
import { gates } from './gates.js';

const scenes = { bench, mobile, gates };
// Wait for the first text to paint, then create each scene shortly before it enters the screen.
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { io.unobserve(e.target); mount(e.target, scenes[e.target.dataset.scene]); }
}), { rootMargin: '30% 0px' });
requestAnimationFrame(() => document.querySelectorAll('[data-scene]').forEach((s) => io.observe(s)));
