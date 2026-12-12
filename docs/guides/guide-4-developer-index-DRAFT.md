# Guide 4 (DRAFT): developer index

Status: DRAFT, 2026-12-02. Not committed. Index only: it links the repo docs instead of copying them. Paths are
relative to `D:\contest-keeper`, except in the table below, where a path with no repo prefix (for example `docs/testing.md`) is relative to the repo in that row. Read from the code and READMEs of `develop`. Parts predate two changes: the hosted Hub now stores data in Cosmos DB (PostgreSQL commands below are for the older store and the local test database), and the released Forge window is the egui one (`app-egui/`), not the Tauri window. Check each repo's README before trusting a command.

## What the product is

Contest Keeper boots contestants from a USB stick (Keeper OS), configures and writes sticks from a Windows tool
(Forge), and collects what sticks report on a server (Hub), which also compares them with the judge.

| Repo | What | Start reading |
|---|---|---|
| `ck-protocol` | Shared Rust crates: settings format, events, heartbeat, commands, recording settings, signing (`ck-crypto`), image/EFI-partition access (`ck-image`). Used by the three below as a git dependency pinned by `rev`. | `ck-protocol/README.md`, `ck-protocol/docs/ckconfig.md`, `ck-protocol/docs/commands.md`, `crates/ck-protocol/src/` |
| `ck-os` | Keeper OS: image patch (`image/`), `ck-agent` (applies settings at boot, heartbeats, event queue, recording upload, Hub commands), `ck-capture` (Squid ICAP service that sees logins and submissions), `ck-vmtest` (QEMU test). | `ck-os/README.md`, `ck-os/docs/dev-setup.md`, `docs/testing.md`, `docs/capture.md`, `docs/base-images.md`, `docs/image-profiles.md`, `docs/contestant-desktop-threats.md` |
| `ck-forge` | Admin tool: profile editor, base image creation, writing sticks (`ck-writer`), Hub sign-in and registry push. A CLI (`ck-forge`) and a Tauri window (`app/` + Svelte `ui/`); a replacement egui window (`app-egui/`) is being built, parity table in `docs/egui-parity.md`. | `ck-forge/README.md`, `docs/next-steps.md`, `docs/testing-the-writer.md` |
| `ck-hub` | Server: accounts and organizations, stick registry, heartbeats and events, recordings, commands, Codeforces watcher and matcher, dashboard (static `crates/ck-hub/src/page/`, plain JS, not Svelte, despite the one-line description in `AGENTS.md`). | `ck-hub/README.md`, `docs/storage-identity.md`, `docs/capacity.md`, `docs/replicas.md`, `docs/two-places.md`, `docs/superpowers/specs/` |
| `ck-infra` | Terraform for Azure (`infra/azure`), the website infra (`infra/website`), Docker Compose (`compose/`). | `ck-infra/README.md`, `docs/azure.md` |
| `ck-website` | Landing site (Svelte + Vite in `site/`). The plan and decision records are not tracked on `develop` or `main` yet. | `ck-website/README.md` |

Cross-repo data flow: Forge writes `config.json` (schema in `ck-protocol`) into the stick's EFI partition ->
`ck-agent` applies it at boot -> `ck-agent` sends signed heartbeats and events (HMAC with the stick token) to the Hub
-> Hub shows them and compares with the judge. The decision records behind this (settings on the EFI partition, signed reports, Squid ICAP capture) are not tracked in this repository yet.

Note: the plans in `D:\contest-keeper\sessions\*` are working plans, many stale. Trust the code.

## House rules and checks (same for every repo)

Each repo's `AGENTS.md` has the 12 house rules and the checks. Short version: work on a branch from `develop`, PR into
`develop`, squash merge, titles `type: lowercase subject`, **no Co-Authored-By or "Generated with" lines in commits or
PRs of the ck-* repos**, never put secrets in code, logs or fixtures.

| Repo | Checks (from `AGENTS.md`) |
|---|---|
| ck-protocol | `cargo fmt --all`; `cargo clippy --all-targets -- -D warnings`; `cargo test` |
| ck-os | the same three, plus `shellcheck` for scripts; VM tests need a contest image and run locally |
| ck-hub | the same three; set `CK_TEST_DATABASE_URL` to a throwaway PostgreSQL or the store tests only run on memory (`ck-hub/README.md`, "Tests with PostgreSQL") |
| ck-forge | the same three, then in `ui/`: `pnpm lint`, `pnpm check`, `pnpm test` |
| ck-infra | `docker compose config` in `compose/`; `terraform fmt -check` and `terraform validate` in each `infra/` folder |
| ck-website | none listed; `cd site; pnpm install; pnpm test; pnpm build` (README; `pnpm test` checks the licence script) |

## Build and test, per repo

Toolchain: each repo pins Rust in `rust-toolchain.toml` (ck-protocol: 1.99.1, GNU Windows target and musl Linux
target). Windows setup (GNU toolchain, WinLibs, Zig, cargo-zigbuild, WSL, QEMU) is in `ck-os/docs/dev-setup.md`.

- **ck-protocol**: `cargo test` in `ck-protocol/`. **Run on 2026-12-02: it built and the test run finished with every
  suite ok** (I only saw the tail of the output: doc-tests with 0 tests, result ok).
- **ck-os**: `cargo fmt --all --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test`
  (`docs/dev-setup.md`). Depends on ck-protocol through a pinned git `rev` (`Cargo.toml`), so a clean checkout needs
  network access to GitHub. Agent build: `pwsh tools/build-agent.ps1` writes `dist/ck-agent` (static musl). Image
  patch tests are Python and need WSL (`tests/test_*.py`; the command that runs them is not written in the docs:
  UNKNOWN, check CI in `.github/workflows`). VM check: `cargo run -p ck-vmtest -- --image <img> --out <dir>`
  (`docs/testing.md`; needs QEMU).
- **ck-hub**: `cargo run -p ck-hub -- --registry ck-registry.json --log hub.log` (README, "Run it"). Without
  `--database-url` it keeps everything in memory. Local Hub with a throwaway PostgreSQL in Docker: `.\dev\hub-dev.ps1
  start|stop|status|user|reset` (port 8089, dev-only DB password, local use only). Postgres tests: the README's
  `docker run ... postgres:17-alpine` and `CK_TEST_DATABASE_URL=... cargo test`; `CK_TEST_DATABASE_REQUIRED=1` makes a
  missing database a failure (CI sets it).
- **ck-forge** (Windows): from README: `cd ui; pnpm install; pnpm build`, `cd ..`, `cargo build -p ck-forge`, copy
  `target/debug/ck-forge.exe` to `app/binaries/ck-forge-x86_64-pc-windows-gnu.exe`, then `cd app; cargo run --features
  custom-protocol`. Installer: `tools/build-installer.ps1`. Writer tests that need a disk image or VHD:
  `tools/test-writer-disk-image.sh`, `tools/test-writer-vhd.ps1` (see `docs/testing-the-writer.md`).
- **ck-infra**: `terraform fmt -check` and `terraform validate` in `infra/azure` and `infra/website`. Apply needs an
  Azure login and is not part of a normal change; ask first.
- **ck-website**: `cd site; pnpm install; pnpm dev` or `pnpm build`.

**Not run in this draft** (a human must do them on a clean checkout for the "Done when" test of the plan): ck-os, ck-hub,
ck-forge, ck-infra and ck-website builds and tests. Reason: compile time and, for ck-hub, Docker; for ck-os, QEMU/WSL.
A clean-checkout run should also confirm that the pinned git `rev` of ck-protocol in ck-os, ck-hub and ck-forge
resolves, and note any step the docs omit (for example the python test command above).

## Where things are

- Settings (profile, recording, network, Wi-Fi, branding): `ck-protocol/crates/ck-protocol/src/settings.rs` and siblings.
- Recording on the stick: `ck-os/image/patch/rootfs/usr/local/bin/ck-recorder` and its systemd unit; upload and
  local retention: `ck-os/crates/ck-agent-uplink/src/recordings.rs`.
- Squid proxy and allow list: `ck-os/image/keeper/rootfs/etc/squid/`, capture hook `image/patch/rootfs/etc/squid/ck-capture.conf`.
- Network lock: `ck-os/image/patch/rootfs/etc/ck/netlock.nft`.
- Hub warnings on the dashboard: `ck-hub/crates/ck-hub/src/hub.rs` (`warnings`, `config_warning`, `trust_warning`,
  `two_places_warning`).
- Hub migrations: `ck-hub/crates/ck-hub/migrations/` (applied by the Hub at start).

## How to add a judge

State today: only Codeforces is built. `ck-hub/README.md` says watching Kilonova and vJudge is not built; the planned
steps are not tracked in this repository yet. A judge has two halves.

1. **On the stick, seeing the contestant's login and submit.** Implement the `Rule` trait in
   `ck-os/crates/ck-capture/src/lib.rs` (`on_request`, `on_response`, returning `Output::Event` with `EventKind::Login`
   or `Submission`), modelled on `crates/ck-capture/src/codeforces.rs`. Register it where `Codeforces::new` is
   created in `ck-os/crates/ck-agent/src/main.rs`. Payload fields must contain no password, cookie, session id or
   source code. Put the allowed domains in the profile's sites. Record real traffic only with the observe mode
   (`docs/capture.md` explains how Codeforces was learned) and scrub fixtures first.
2. **On the Hub, asking the judge what was submitted.** `ck-hub/crates/ck-hub/src/codeforces.rs` (API client),
   `watcher.rs` (poll loop), `judge.rs` (`JudgeSubmission`, `submit_event`, which today reads only Codeforces events),
   `matcher.rs` and `submissions.rs` (compare). Today `judge.rs` and `submissions.rs` are Codeforces-shaped, so a second
   judge means generalizing them first: decide that in a plan, do not copy-paste.
3. Tests: unit tests next to the code, hostile-input tests for anything that reads outside input (house rule 11),
   integration test like `ck-hub/crates/ck-hub/tests/it/codeforces_watcher.rs`.
