(() => {
  const aliases = {
    earthy: 'earthy-forest',
    forest: 'earthy-forest',
    typewriter: 'monograph',
    'monograph-index': 'monograph',
    botanical: 'flowery',
    'magic-midnight': 'magic',
  };
  let saved = '';
  try {
    saved = localStorage.getItem('ui-theme') || '';
  } catch {
    saved = '';
  }
  const target = !saved || saved === 'auto' ? 'earthy-forest' : aliases[saved] || saved;
  document.documentElement.setAttribute('data-theme', target);
  document.documentElement.setAttribute('data-mode', target === 'magic' ? 'dark' : 'light');
})();
