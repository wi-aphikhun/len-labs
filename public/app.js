const still = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      seen.unobserve(entry.target);
    }
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el) => seen.observe(el));
}

// Pinned section: publishes how far it has been scrolled (0 to 1); dial.js turns the knob with it.
const pin = document.getElementById('pin');
const view = pin.firstElementChild;
let queued = false;

function turn() {
  queued = false;
  const travel = pin.offsetHeight - view.offsetHeight;
  const top = parseFloat(getComputedStyle(view).top) || 0;
  const done = travel > 0 && !still.matches
    ? Math.min(1, Math.max(0, (top - pin.getBoundingClientRect().top) / travel))
    : 0;
  pin.dataset.progress = done;
  pin.dispatchEvent(new Event('progress'));
}

function queue() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(turn);
}

addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
still.addEventListener('change', queue);
turn();
