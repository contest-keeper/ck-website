// Builds the site and writes the page's HTML into index.html, so search engines and AI crawlers that run no
// JavaScript read the whole page. Steps: the client build, a server build of src/prerender.js in a temporary
// folder, then the rendered HTML, the title, the description and the JSON-LD go into the built index.html.
import { build } from 'vite';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

const escapeAttr = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function structuredData({ SITE, ORG, RELEASES, TITLE, DESCRIPTION, FAQ, REPOS }) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE}#organization`,
        name: 'Contest Keeper',
        url: SITE,
        logo: `${SITE}logo-512.png`,
        email: 'support@contestkeeper.com',
        sameAs: [ORG],
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${SITE}#software`,
        name: 'Contest Keeper',
        alternateName: TITLE,
        description: DESCRIPTION,
        url: SITE,
        image: `${SITE}og-image.png`,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Windows 10 or newer and macOS (Keeper Forge); x86-64 PCs that start from a USB stick (Keeper OS)',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        license: 'https://www.apache.org/licenses/LICENSE-2.0',
        downloadUrl: `${RELEASES}/latest`,
        sameAs: [ORG, ...REPOS.map((r) => r.href)],
        publisher: { '@id': `${SITE}#organization` },
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE}#faq`,
        mainEntity: FAQ.map(({ q, a }) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a },
        })),
      },
    ],
  };
}

// The tags search engines and link previews read. The address is absolute: previews do not resolve relative ones.
export function headTags({ SITE, TITLE, DESCRIPTION, ...rest }) {
  const image = `${SITE}og-image.png`;
  const meta = [
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', 'Contest Keeper'],
    ['property', 'og:url', SITE],
    ['property', 'og:title', TITLE],
    ['property', 'og:description', DESCRIPTION],
    ['property', 'og:image', image],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', 'Contest Keeper: locked-down contest computers on USB sticks, with live monitoring'],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', TITLE],
    ['name', 'twitter:description', DESCRIPTION],
    ['name', 'twitter:image', image],
  ];
  const data = JSON.stringify(structuredData({ SITE, TITLE, DESCRIPTION, ...rest })).replaceAll('<', '\\u003c');
  return [
    `  <link rel="canonical" href="${SITE}" />`,
    ...meta.map(([key, name, value]) => `  <meta ${key}="${name}" content="${escapeAttr(value)}" />`),
    // JSON-LD is data, not script: browsers do not run it, so script-src 'self' does not block it. "<" is escaped
    // so no text can close the element early.
    `  <script type="application/ld+json">${data}</script>`,
  ].join('\n');
}

// The page's text as Markdown, for AI assistants that read llms.txt and follow its link here (llmstxt.org).
export function llmsFull(c) {
  return [
    `# Contest Keeper`,
    `> ${c.DESCRIPTION}`,
    `Source: ${c.SITE}`,
    `## What it is\n\n${c.INTRO}`,
    `## Who it is for\n\n${c.AUDIENCE}`,
    `## How it works\n\n${c.STEPS.map((s, i) => `${i + 1}. **${s.name}.** ${s.text}`).join('\n')}`,
    `## What it does\n\n${c.FEATURES.map((f) => `- ${f}`).join('\n')}`,
    `## Questions\n\n${c.FAQ.map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n')}`,
    `## Free and open source\n\n${c.OPEN_SOURCE}\n\n${c.REPOS.map((r) => `- [${r.name}](${r.href})`).join('\n')}\n- [Downloads](${c.RELEASES}/latest)`,
  ].join('\n\n') + '\n';
}

// Puts the rendered page into the built index.html. Throws instead of writing a page without text.
export function prerenderHtml(html, page) {
  const { body, content } = page;
  const parts = [
    // The client takes over this markup (hydrate in src/main.js), so it must be the exact output of render().
    ['<div id="app"></div>', `<div id="app">${body}</div>`],
    [/<title>[^<]*<\/title>/, `<title>${escapeAttr(content.TITLE)}</title>`],
    [/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escapeAttr(content.DESCRIPTION)}" />`],
    ['</head>', `${headTags(content)}\n  </head>`],
  ];
  for (const [find, replace] of parts) {
    const count = typeof find === 'string' ? html.split(find).length - 1 : (html.match(new RegExp(find, 'g')) ?? []).length;
    if (count !== 1) throw new Error(`prerender: expected one ${find} in index.html, found ${count}`);
    html = html.replace(find, () => replace);
  }
  return html;
}

export async function buildSite({ outDir = join(root, 'dist'), logLevel } = {}) {
  outDir = resolve(outDir);
  await build({ root, logLevel, build: { outDir, emptyOutDir: true } });
  // Inside node_modules, so the server build's imports of svelte resolve; a new folder per run, so a test build
  // and a real build can run at the same time.
  const ssrDir = await mkdtemp(join(root, 'node_modules', '.ck-ssr-'));
  try {
    await build({ root, logLevel, build: { ssr: 'src/prerender.js', outDir: ssrDir, copyPublicDir: false, emptyOutDir: true } });
    const mod = await import(pathToFileURL(join(ssrDir, 'prerender.js')).href);
    const { body } = mod.renderApp();
    const file = join(outDir, 'index.html');
    await writeFile(file, prerenderHtml(await readFile(file, 'utf8'), { body, content: mod }));
    await writeFile(join(outDir, 'llms-full.txt'), llmsFull(mod));
  } finally {
    await rm(ssrDir, { recursive: true, force: true });
  }
  return outDir;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await buildSite();
}
