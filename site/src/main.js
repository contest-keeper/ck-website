import { hydrate, mount } from 'svelte';
import '@fontsource-variable/inter';
import './app.css';
import App from './App.svelte';

// The built page already holds the landing-page HTML (scripts/build-site.mjs renders it), so the app hydrates
// it on the root route; unknown routes mount cleanly into a cleared container so the 404 view renders without
// a hydration mismatch or flash.
const target = document.getElementById('app');
const isHome = /^\/(index\.html)?$/.test(window.location.pathname);
if (target.firstChild && isHome) {
  hydrate(App, { target });
} else {
  target.innerHTML = '';
  mount(App, { target });
}
