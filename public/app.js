// Thai / English switch: translatable elements carry data-th; their English text is the one in the page.
const langButton = document.getElementById('lang');
const words = [...document.querySelectorAll('[data-th]')];
for (const el of words) el.dataset.en = el.textContent;

function setLanguage(lang) {
  document.documentElement.lang = lang;
  for (const el of words) el.textContent = el.dataset[lang].replaceAll('&nbsp;', '\u00a0');
  // the switch shows both languages, the current one filled in
  for (const part of langButton.children) part.classList.toggle('on', part.dataset.lang === lang);
  langButton.setAttribute('aria-label', lang === 'th' ? 'Switch to English' : 'เปลี่ยนเป็นภาษาไทย');
}

let saved = null;
try { saved = localStorage.getItem('lang'); } catch { /* private mode */ }
setLanguage(saved === 'th' || saved === 'en' ? saved : (navigator.language.startsWith('th') ? 'th' : 'en'));

langButton.addEventListener('click', () => {
  const next = document.documentElement.lang === 'th' ? 'en' : 'th';
  setLanguage(next);
  try { localStorage.setItem('lang', next); } catch { /* the choice just is not kept */ }
});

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
