(() => {
  const aliases = {
    earthy: 'earthy-forest',
    forest: 'earthy-forest',
    typewriter: 'monograph',
    'monograph-index': 'monograph',
    botanical: 'flowery',
    'magic-midnight': 'magic',
  };
  let saved = 'auto';
  try {
    saved = localStorage.getItem('ui-theme') || 'auto';
  } catch {
    saved = 'auto';
  }
  const isDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const target = saved === 'auto' ? (isDark ? 'magic' : 'earthy-forest') : aliases[saved] || saved;
  document.documentElement.setAttribute('data-theme', target);
})();
