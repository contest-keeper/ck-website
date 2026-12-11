// "pnpm build": the build with its defaults (dist). Separate from build-site.mjs, which tests import.
import { buildSite } from './build-site.mjs';

await buildSite();
