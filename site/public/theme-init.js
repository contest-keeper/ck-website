// Apply the saved look and theme before first paint, so the page never flashes the wrong one.
try {
  const l = localStorage.getItem('ck-look');
  const m = localStorage.getItem('ck-mode');
  const d = document.documentElement.dataset;
  d.look = l === 'classic' ? 'classic' : 'modern';
  d.mode = m === 'dark' || m === 'light' ? m : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
} catch {
  document.documentElement.dataset.look = 'modern';
  document.documentElement.dataset.mode = 'light';
}

// The browser bar takes the page background (the same colours as --bg in app.css and in App.svelte's BAR).
try {
  const d = document.documentElement.dataset;
  const bg = { modern: { light: '#ffffff', dark: '#0c1216' }, classic: { light: '#c0c0c0', dark: '#2b2b2b' } };
  document.querySelector('meta[name="theme-color"]').content = bg[d.look][d.mode];
} catch {
  /* the default colour stays */
}
