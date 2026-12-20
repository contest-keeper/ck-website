<script>
  import { onMount, tick } from 'svelte';
  import logo from './logo.svg';
  import { releaseDownloads } from './downloads.js';
  import { LANGUAGES, lang, setLanguage, t } from './i18n.svelte.js';

  // Change these in one place.
  const HOLDER = 'Contest Keeper';
  const YEARS = '2026';
  const RELEASES = 'https://github.com/contest-keeper/ck-forge/releases';
  const DEFAULT_HUB = 'https://hub.contestkeeper.com';
  // The develop site links to the latest develop build through the Hub, which sends visitors to a short-lived
  // link on private Azure storage (the forge pipeline puts the file there); the real site offers the latest
  // release on GitHub. The channel is set when the site is built.
  const DEV = import.meta.env.VITE_FORGE_CHANNEL === 'dev';
  const API = DEV
    ? '/downloads/forge/latest.json'
    : 'https://api.github.com/repos/contest-keeper/ck-forge/releases/latest';
  const HUB = import.meta.env.VITE_HUB_URL?.trim().replace(/\/+$/, '') || DEFAULT_HUB;
  // Prerendering runs in Node (no window) and always renders the landing page; unknown browser paths show a 404 view.
  const isNotFound = typeof window !== 'undefined' && !/^\/(index\.html)?$/.test(window.location.pathname);

  let licencesOpen = $state(false);
  let licencesBtn;

  async function openLicences() {
    closeSettings(false);
    licencesOpen = true;
    await tick();
    document.querySelector('#licences .xbtn')?.focus();
  }

  function closeLicences(refocus = true) {
    if (!licencesOpen) return;
    licencesOpen = false;
    if (refocus) licencesBtn?.focus();
  }

  // index.html has already put the saved look and theme on <html>. The build also renders this component in Node
  // to write the page's HTML, where there is no document; the look only shows in the panel, which starts closed.
  const root = typeof document === 'undefined' ? { dataset: {} } : document.documentElement;
  let look = $state(root.dataset.look);
  let mode = $state(root.dataset.mode);
  let settingsOpen = $state(false);
  let settingsBtn;

  function save(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* private mode: the choice still applies until the page closes */
    }
  }
  // The browser bar takes the page background: the --bg of each look and theme in app.css (also in theme-init.js).
  const BAR = { modern: { light: '#ffffff', dark: '#0c1216' }, classic: { light: '#c0c0c0', dark: '#2b2b2b' } };
  function setBar() {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = BAR[look]?.[mode] ?? '#ffffff';
  }
  function setLook(value) {
    look = root.dataset.look = value;
    save('ck-look', value);
    setBar();
  }
  function setMode(value) {
    mode = root.dataset.mode = value;
    save('ck-mode', value);
    setBar();
  }
  async function openSettings() {
    closeLicences(false);
    settingsOpen = true;
    await tick();
    document.querySelector('#appearance .opt[aria-pressed="true"]')?.focus();
  }
  function closeSettings(refocus = true) {
    if (!settingsOpen) return;
    settingsOpen = false;
    if (refocus) settingsBtn?.focus();
  }
  // Tabbing out of the panel closes it, so it never hangs over the page.
  function onPanelFocusout(event) {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget) && event.relatedTarget !== settingsBtn) closeSettings(false);
  }

  function onKeydown(event) {
    if (event.key === 'Escape') {
      closeLicences();
      closeSettings();
    }
  }

  function onPointerdown(event) {
    if (licencesOpen && !event.target.closest('#licences, .licbtn')) closeLicences(false);
    if (settingsOpen && !event.target.closest('#appearance, .sbt')) closeSettings(false);
  }

  // The version found on GitHub (or the develop build's), shown in the chosen language.
  let releaseTag = $state('');
  const release = $derived(releaseTag ? t(DEV ? 'hero.release_dev' : 'hero.release_tag', { tag: releaseTag }) : t('hero.release'));
  // A legal page opens in the page's language: those pages hold every language and pick one by its anchor.
  const legal = (path) => (lang.code === 'en' ? path : `${path}#${lang.code}`);
  // Until the version is known, and while a release lacks a file, a button opens the releases page. The develop
  // channel goes through the Hub instead.
  let download = $state(RELEASES);
  let downloadMac = $state(RELEASES);

  // The visitor's own system comes first. shortcut: a guess from the browser string, fine for ordering two buttons.
  let isMac = $state(false);

  onMount(async () => {
    // An iPad in desktop mode also says "Mac", but has a touch screen.
    isMac = /Mac/.test(navigator.userAgent) && !/iPhone|iPad|iPod/.test(navigator.userAgent) && navigator.maxTouchPoints < 2;
    try {
      const res = await fetch(API, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) return;
      const json = await res.json();
      const tag = DEV ? json.version : json.tag_name;
      if (typeof tag === 'string' && /^[\w .+-]{1,40}$/.test(tag)) {
        releaseTag = tag;
        ({ windows: download, mac: downloadMac } = DEV
          ? { windows: `${HUB}/download/forge`, mac: `${HUB}/download/forge/macos` }
          : releaseDownloads(json, RELEASES));
      }
    } catch {
      /* keep the plain text */
    }
  });
</script>

<svelte:window onkeydown={onKeydown} onpointerdown={onPointerdown} />

<div class="ck">
  <div class="glow" aria-hidden="true"></div>

  <header>
    <a class="brand" href="/">Contest Keeper</a>
    <span class="tools">
      <button class="sbt" type="button" aria-haspopup="dialog" aria-expanded={settingsOpen} aria-controls="appearance" bind:this={settingsBtn} onclick={() => (settingsOpen ? closeSettings() : openSettings())}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" /></svg>
        {t('appearance.button')}
      </button>
      <a class="gh" href="https://github.com/contest-keeper" aria-label={t('header.github')}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" /></svg>
      </a>
    </span>
  </header>

  {#if settingsOpen}
    <div class="scrim scrim-settings" aria-hidden="true" onclick={() => closeSettings(false)}></div>
    <div class="panel" id="appearance" role="dialog" aria-labelledby="appearance-title" onfocusout={onPanelFocusout}>
      <div class="prow">
        <h2 id="appearance-title">{t('appearance.button')}</h2>
        <button class="xbtn" type="button" onclick={() => closeSettings()} aria-label={t('appearance.close')}>&times;</button>
      </div>
      <div>
        <h3>{t('appearance.look')}</h3>
        <div class="opts" role="group" aria-label={t('appearance.look')}>
          <button class="opt" type="button" aria-pressed={look === 'modern'} onclick={() => setLook('modern')}>
            <span class="prev n"><i></i><i></i></span><b>{t('appearance.modern')}</b><span>{t('appearance.modern_note')}</span>
          </button>
          <button class="opt" type="button" aria-pressed={look === 'classic'} onclick={() => setLook('classic')}>
            <span class="prev c"><i></i><i></i></span><b>{t('appearance.classic')}</b><span>{t('appearance.classic_note')}</span>
          </button>
        </div>
      </div>
      <div>
        <h3>{t('appearance.theme')}</h3>
        <div class="opts" role="group" aria-label={t('appearance.theme')}>
          <button class="opt" type="button" aria-pressed={mode === 'light'} onclick={() => setMode('light')}><b>{t('appearance.light')}</b><span>{t('appearance.light_note')}</span></button>
          <button class="opt" type="button" aria-pressed={mode === 'dark'} onclick={() => setMode('dark')}><b>{t('appearance.dark')}</b><span>{t('appearance.dark_note')}</span></button>
        </div>
      </div>
      <div>
        <!-- A list, not side-by-side buttons: it holds any number of languages, each by its own name. -->
        <h3><label for="language">{t('appearance.language')}</label></h3>
        <select id="language" class="lang" value={lang.code} onchange={(event) => setLanguage(event.currentTarget.value)}>
          {#each LANGUAGES as language (language.code)}
            <option value={language.code} lang={language.code}>{language.texts['lang.name']}</option>
          {/each}
        </select>
      </div>
      <p class="hint">{t('appearance.saved')}</p>
    </div>
  {/if}

  <main>
    {#if isNotFound}
      <section class="pg not-found">
        <p class="eyebrow">404</p>
        <h1>{t('not_found.title')}</h1>
        <p class="sub">{t('not_found.text')}</p>
        <div class="cta">
          <a class="bt" href="/">{t('not_found.home')}</a>
        </div>
      </section>
    {:else}
      <section class="pg">
        <div class="fl appicon" aria-hidden="true"><img src={logo} alt="" /></div>
        <h1>Contest Keeper</h1>
        <p class="sub">{t('hero.sub_before')}<a class="inline-link" href={HUB}>{t('hero.your_hub')}</a></p>
        <div class="cta">
          <p class="forge-label">{t('hero.download_before')}<strong>Keeper Forge</strong></p>
          <p class="meta phone">{t('hero.phone')}</p>
          <div class="osgrid">
            {#snippet winOs()}
              <div class="os">
                <a class="bt" href={download}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M0 3.449 9.75 2.1v9.451H0m10.949-9.602L24 0v11.4H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-13.051-1.8" /></svg>
                  {t('hero.windows')}
                </a>
                <span class="meta faint">{t('hero.windows_note')}</span>
              </div>
            {/snippet}
            {#snippet macOs()}
              <div class="os">
                <a class="bt" href={downloadMac}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" /></svg>
                  {t('hero.mac')}
                </a>
                <span class="meta faint">{t('hero.mac_note')}</span>
              </div>
            {/snippet}
            <!-- The visitor's own system first, in the page order too, so keyboards and screen readers meet it first. -->
            {#if isMac}{@render macOs()}{@render winOs()}{:else}{@render winOs()}{@render macOs()}{/if}
          </div>
          <span class="meta first"><span class="dot"></span><a class="inline-link" href={RELEASES}>{release}</a> &middot; {t('hero.free')}</span>
          {#if DEV}
            <a class="meta os-link" href={`${HUB}/download/image`}>{t('hero.os_sign_in')}</a>
          {:else}
            <span class="meta faint">{t('hero.os_images_before')}<a class="inline-link" href={HUB}>{t('hero.your_hub')}</a>{t('hero.os_images_after')}</span>
          {/if}
          <span class="meta faint">{t('hero.unsigned')}<a class="inline-link" href="https://github.com/contest-keeper/ck-forge#download">{t('hero.steps')}</a> &middot; <a class="inline-link" href="https://github.com/contest-keeper/ck-forge#code-signing-policy">{t('hero.signing_policy')}</a> &middot; {t('hero.no_linux')}</span>
        </div>
      </section>
    {/if}
  </main>

  {#if licencesOpen}
    <div class="scrim scrim-modal" aria-hidden="true" onclick={() => closeLicences(false)}></div>
    <div class="licbody" id="licences" role="dialog" aria-modal="true" aria-labelledby="licences-title">
      <div class="prow">
        <h2 id="licences-title">{t('licences.title')}</h2>
        <button class="xbtn" type="button" onclick={() => closeLicences()} aria-label={t('licences.close')}>&times;</button>
      </div>
      <div class="licscroll">
        <p>{t('licences.us_before')}<a href="https://www.apache.org/licenses/LICENSE-2.0">Apache License 2.0</a>{t('licences.us_after')}</p>
        <p>{t('licences.os_before')}<a href={HUB}>{t('hero.your_hub')}</a>{t('licences.os_after')}</p>
        <p><a href="/THIRD-PARTY-LICENSES.txt">{t('licences.list')}</a>{t('licences.list_after')}</p>
      </div>
    </div>
  {/if}

  <footer>
    <button class="licbtn" type="button" aria-haspopup="dialog" aria-expanded={licencesOpen} aria-controls="licences" bind:this={licencesBtn} onclick={() => (licencesOpen ? closeLicences() : openLicences())}>{t('footer.licences')}</button>
    <nav class="legal" aria-label={t('footer.legal')}>
      <a href={legal('/legal/privacy/')}>{t('footer.privacy')}</a>
      <a href={legal('/legal/terms/')}>{t('footer.terms')}</a>
      <a href={legal('/legal/cookies/')}>{t('footer.cookies')}</a>
      <a href={legal('/legal/imprint/')}>{t('footer.imprint')}</a>
    </nav>
    <p class="copy">{t('footer.copyright', { years: YEARS, holder: HOLDER })}</p>
  </footer>
</div>
