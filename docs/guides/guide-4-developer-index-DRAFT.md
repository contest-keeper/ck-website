# Guide 4 (DRAFT): developer index

**In short:** where to start reading in each repository, and how to build and test it. This page links the repository
docs instead of copying them, so each repository's README stays the source of truth.

Status: DRAFT, checked against `develop` on 2026-12-20.

## What the product is

Contest Keeper boots contestants from a USB stick (Keeper OS), prepares and writes the sticks with a desktop app
(Keeper Forge, Windows and macOS), and collects what the sticks report on a server (Keeper Hub), which also compares it
with the judge (Codeforces, VJudge).

| Repository | What it holds | Start reading |
|---|---|---|
| `ck-protocol` | Shared Rust crates: the settings format, events, heartbeats, Hub commands (`ck-protocol`), signatures (`ck-crypto`) and image file access (`ck-image`). The others pin it by git `rev`. | `README.md`, `docs/ckconfig.md`, `docs/commands.md`, `docs/signatures.md` |
| `ck-os` | Keeper OS: the image build (`tools/build-image`, Debian 13), `ck-agent` (settings at boot, heartbeats, the event queue, uploads, Hub commands), `ck-capture` (the proxy hook that sees logins and submissions), `ck-vmtest`. | `README.md`, `docs/dev-setup.md`, `docs/base-images.md`, `docs/testing.md`, `docs/capture.md`, `docs/contestant-desktop-threats.md` |
| `ck-forge` | Keeper Forge: the window (`app-egui/`, egui), the `ck-forge` command line, the stick writer (`ck-writer`) and base image creation (`ck-base-image`). | `README.md`, `docs/cli.md`, `docs/egui-parity.md`, `docs/testing-the-writer.md`, `docs/releasing.md` |
| `ck-hub` | Keeper Hub: accounts and organizations, sticks, heartbeats and events, recordings, commands, the judge watchers and the matcher, and the page (plain JS in `crates/ck-hub/src/page/`). Data in Azure Cosmos DB. | `README.md`, `docs/configuration.md`, `docs/accounts.md`, `docs/api.md`, `docs/contest-flags.md` |
| `ck-infra` | Terraform for Azure (`infra/azure`) and the website (`infra/website`), and the deploy workflows the other repositories call. | `README.md`, `docs/azure.md` |
| `ck-website` | The landing site (Svelte and Vite in `site/`) and these guides. | `README.md` |

How data moves: Forge writes `config.json` (format in `ck-protocol`) onto the stick's `CKCONFIG` partition (on an
old ICPC-based image without `CKCONFIG`, onto the EFI partition). At boot,
`ck-agent` applies it, then sends signed heartbeats and events to the Hub. The Hub shows them and compares them with the
judge's submission list.

## Checks, per repository

Each repository's `AGENTS.md` has the house rules and the checks.

| Repository | Checks |
|---|---|
| ck-protocol | `cargo fmt --all`, `cargo clippy --all-targets -- -D warnings`, `cargo test` |
| ck-os | the same three, `shellcheck` for scripts, and `python3 -m unittest discover -s tests -v` on Linux or WSL |
| ck-hub | the same three; add `--features cosmos-emulator` with the local emulator to run the store tests on Cosmos DB (`docs/configuration.md`) |
| ck-forge | the same three, also in `app-egui/` and `tools/update-signer/`, which are separate workspaces |
| ck-infra | `terraform fmt -check` and `terraform validate` in each `infra/` folder |
| ck-website | `cd site; pnpm install; pnpm test; pnpm build` |

Toolchain: each repository pins Rust in `rust-toolchain.toml`. The Windows setup (GNU toolchain, WinLibs, Zig,
cargo-zigbuild, WSL, QEMU) is in `ck-os/docs/dev-setup.md`.

## Where things are

- Settings (profile, recording, network, Wi-Fi, branding): `ck-protocol/crates/ck-protocol/src/settings.rs` and the files
  beside it.
- Recording on the stick: `ck-os/image/patch/rootfs/usr/local/bin/ck-recorder`; upload and local retention:
  `ck-os/crates/ck-agent-uplink/src/recordings.rs`.
- Proxy and allow list: `ck-os/image/keeper/rootfs/etc/squid/`; capture hook: `image/patch/rootfs/etc/squid/ck-capture.conf`.
- Network lock: `ck-os/image/patch/rootfs/etc/ck/netlock.nft`.
- Warnings on the Hub page: `ck-hub/crates/ck-hub/src/hub.rs` (`warnings`, `two_places_warning`); contest flags:
  `flags.rs`.

## How to add a judge

Codeforces and VJudge are built; Kilonova is not. A judge has two halves.

1. **On the stick, seeing the contestant's login and submit.** Implement the `Rule` trait in
   `ck-os/crates/ck-capture/src/lib.rs`, modelled on `codeforces.rs` or `vjudge.rs`, and register it in `ck-agent`. Event
   fields must never hold a password, cookie, session id or source code. Learn the traffic with the observe mode
   (`docs/capture.md`) and scrub recorded fixtures first.
2. **On the Hub, asking the judge what was submitted.** `ck-hub/crates/ck-hub/src/codeforces.rs` and `vjudge.rs` (API
   clients), `watcher.rs` (the poll loop), `judge.rs`, `matcher.rs` and `submissions.rs` (the comparison).
3. Tests: unit tests next to the code, hostile-input tests for anything that reads outside input, and an integration test
   like `ck-hub/crates/ck-hub/tests/it/codeforces_watcher.rs`.
