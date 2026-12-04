<p align="center">
  <img src="docs/brand/logo.svg" width="96" height="96" alt="Contest Keeper logo">
</p>

<h1 align="center">Contest Keeper Website</h1>

<p align="center">
  <img alt="Svelte" src="https://img.shields.io/badge/Svelte-ff3e00?style=flat-square&logo=svelte&logoColor=white">
  <img alt="License: Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-3a3a3a?style=flat-square">
  <img alt="Status: work in progress" src="https://img.shields.io/badge/status-work%20in%20progress-d69e2e?style=flat-square">
  <a href="https://coderabbit.ai"><img alt="Reviewed by CodeRabbit" src="https://img.shields.io/coderabbit/prs/github/contest-keeper/ck-website?style=flat-square&label=Reviewed%20by%20CodeRabbit&logo=coderabbit"></a>
<a href="https://sonarcloud.io/project/overview?id=contest-keeper_ck-website"><img alt="Quality gate" src="https://img.shields.io/sonar/quality_gate/contest-keeper_ck-website?server=https%3A%2F%2Fsonarcloud.io&style=flat-square&logo=sonarcloud"></a>
</p>

<p align="center">
  <a href="#how-it-fits">How it fits</a> ·
  <a href="#build-and-run">Build and run</a> ·
  <a href="https://github.com/contest-keeper/ck-forge/releases/tag/dev">Download Keeper Forge (preview)</a> ·
  <a href="https://github.com/contest-keeper">Contest Keeper</a>
</p>

The Contest Keeper website: a landing page with Windows and macOS download buttons for
[Keeper Forge](https://github.com/contest-keeper/ck-forge), an appearance panel (look and theme) and a
licences panel. Until a release is found, the buttons open the releases page. It is for visitors who want
to install Keeper Forge. It is a work in progress.

![The landing page](docs/images/landing.png)

## How it fits

```mermaid
flowchart LR
    Forge["Keeper Forge"] -->|writes| Stick["USB stick<br/>Keeper OS + ck-agent"]
    Forge -->|registers sticks| Hub["Keeper Hub"]
    Stick -->|signed reports| Hub
    Hub -->|commands| Stick
    Stick -->|submissions| Judge["Judge<br/>Codeforces, vJudge"]
    Judge -->|submission list| Hub
```

[Keeper Forge](https://github.com/contest-keeper/ck-forge) prepares the sticks,
[Keeper OS](https://github.com/contest-keeper/ck-os) runs on them,
[Keeper Hub](https://github.com/contest-keeper/ck-hub) collects what they report and compares it with
the judge. They share the code in [ck-protocol](https://github.com/contest-keeper/ck-protocol); the Hub is
deployed with [ck-infra](https://github.com/contest-keeper/ck-infra).

## Where a download comes from

```mermaid
flowchart LR
    Visitor["Visitor"] --> Site["Website"]
    Site -->|develop site| Hub["Keeper Hub<br/>develop build"]
    Site -->|public site| GitHub["ck-forge release<br/>on GitHub"]
```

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

A merge to `develop` deploys the develop site. The public site is meant to be published to GitHub Pages when `develop` is promoted to `main`, but that
deploy is paused for now: the Pages workflow runs only by hand.
The infrastructure for the develop site is in [ck-infra](https://github.com/contest-keeper/ck-infra)
(`infra/website`).

## Known limits

- The public site is not published yet.
- The tagged Forge releases have no files, so a public build would currently link to files that do not
  exist. Until that is fixed, only the develop preview can be downloaded.

## Test

```sh
cd site
pnpm test     # checks the licence classification, the content security policy and the checksum link
pnpm preview  # serves the built site to look at it
```

## Links

[Guides (drafts, not approved)](docs/guides) ·
[Contribution guide](https://github.com/contest-keeper/.github/blob/main/CONTRIBUTING.md) ·
[Code conventions](https://github.com/contest-keeper/.github/tree/main/conventions) ·
[Security policy](https://github.com/contest-keeper/.github/blob/main/SECURITY.md) ·
[Apache License 2.0](LICENSE)
