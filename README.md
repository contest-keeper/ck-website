<p align="center">
  <img src="docs/brand/logo.svg" width="96" height="96" alt="Contest Keeper logo">
</p>

# ck-website

The Contest Keeper website: a landing page with a download button for the latest
[Keeper Forge](https://github.com/contest-keeper/ck-forge) installer.

![The landing page](docs/images/landing.png)

## Build and run

The page is a Svelte and Vite app in `site/` (Node and pnpm).

```sh
cd site
pnpm install
pnpm dev      # local server
pnpm build    # writes site/dist, and site/public/THIRD-PARTY-LICENSES.txt
```

The build reads two variables:

| Variable | Meaning |
|---|---|
| `VITE_FORGE_CHANNEL` | `dev` for the develop site, which offers the newest develop build of Forge through the Hub. Unset for the public site, which links to the latest GitHub release. |
| `VITE_HUB_URL` | The Hub address. Required when `VITE_FORGE_CHANNEL=dev`; the build fails without it. |

## Deploy

A merge to `develop` deploys the develop site. A release publishes the public site to GitHub Pages.
The infrastructure for the develop site is in [ck-infra](https://github.com/contest-keeper/ck-infra)
(`infra/website`).

## Test

```sh
cd site
pnpm test     # checks the licence script
pnpm preview  # serves the built site to look at it
```

## Links

[Contribution guide](https://github.com/contest-keeper/.github/blob/main/CONTRIBUTING.md) ·
[Code conventions](https://github.com/contest-keeper/.github/tree/main/conventions) ·
[Security policy](https://github.com/contest-keeper/.github/blob/main/SECURITY.md) ·
[Apache License 2.0](LICENSE)
