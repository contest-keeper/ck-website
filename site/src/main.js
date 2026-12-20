import { hydrate, mount } from 'svelte';
import '@fontsource-variable/inter';
import './app.css';
import App from './App.svelte';
import { lang } from './i18n.svelte.js';

// The built page already holds the landing-page HTML (scripts/build-site.mjs renders it), so the app hydrates
// it on the root route; unknown routes mount cleanly into a cleared container so the 404 view renders without
// a hydration mismatch or flash.
const target = document.getElementById('app');
const isHome = /^\/(index\.html)?$/.test(window.location.pathname);
// The built page is English; another language is drawn fresh instead of taking over the English markup.
document.documentElement.lang = lang.code;
if (target.firstChild && isHome && lang.code === 'en') {
  hydrate(App, { target });
} else {
  target.innerHTML = '';
  mount(App, { target });
}
