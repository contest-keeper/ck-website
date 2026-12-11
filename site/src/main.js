import { hydrate, mount } from 'svelte';
import '@fontsource-variable/inter';
import './app.css';
import App from './App.svelte';

// The built page already holds the HTML (scripts/build-site.mjs renders it), so the app takes it over; the dev
// server serves an empty #app, so the app is mounted there.
const target = document.getElementById('app');
(target.firstChild ? hydrate : mount)(App, { target });
