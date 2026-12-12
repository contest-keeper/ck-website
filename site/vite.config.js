import { defineConfig, loadEnv } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { validateHubUrl } from './scripts/hub-url.mjs';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  validateHubUrl(env, mode);

  return {
    base: './',
    plugins: [svelte()],
  };
});
