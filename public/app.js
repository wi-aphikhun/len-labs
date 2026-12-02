// Thai / English switch: every translatable element carries data-th and data-en.
const button = document.getElementById('lang');

function stored() {
  try { return localStorage.getItem('lang'); } catch { return null; }
}

function show(lang) {
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll('[data-th]')) {
    el.textContent = el.dataset[lang];
  }
}

button.addEventListener('click', () => {
  const next = document.documentElement.lang === 'th' ? 'en' : 'th';
  show(next);
  try { localStorage.setItem('lang', next); } catch { /* private mode: the choice just is not kept */ }
});

const saved = stored();
show(saved === 'th' || saved === 'en' ? saved : (navigator.language.startsWith('th') ? 'th' : 'en'));
