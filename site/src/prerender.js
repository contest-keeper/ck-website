// Entry of the server build: renders the page to HTML in Node, so crawlers that run no JavaScript see the text.
import { render } from 'svelte/server';
import App from './App.svelte';

export * from './content.js';

export function renderApp() {
  return render(App);
}
