/* A single preference, shared by the portfolio and its ML Coverage page. */
(() => {
  const key = 'ri-portfolio-theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  let mode = 'auto';
  try {
    const saved = localStorage.getItem(key);
    if (['light', 'auto', 'dark'].includes(saved)) mode = saved;
  } catch {}
  function apply() {
    const resolved = mode === 'auto' ? (system.matches ? 'dark' : 'light') : mode;
    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.themeMode = mode;
    document.documentElement.style.colorScheme = resolved;
    document.querySelectorAll('[data-theme-choice]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.themeChoice === mode));
    });
  }
  function setMode(value) {
    if (!['light', 'auto', 'dark'].includes(value)) return;
    mode = value;
    try { localStorage.setItem(key, value); } catch {}
    apply();
  }
  apply();
  if (system.addEventListener) system.addEventListener('change', apply);
  else system.addListener(apply);
  window.addEventListener('storage', event => {
    if (event.key === key) {
      mode = ['light', 'auto', 'dark'].includes(event.newValue) ? event.newValue : 'auto';
      apply();
    }
  });
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-theme-choice]').forEach(button => {
      button.addEventListener('click', () => setMode(button.dataset.themeChoice));
    });
    apply();
  });
})();
