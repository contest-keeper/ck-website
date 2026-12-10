# Guide 2 (OUTLINE): organizer guide

Status: OUTLINE, 2026-12-02. Cannot be finished from code alone: every step needs a real run (Forge on Windows,
a dev Hub, a real stick) and screenshots. Facts below are read from code or READMEs, not run. Never put a password,
token, Hub session or the Wi-Fi password in a screenshot or the text (blur or use throwaway values).

## Sections and the verified facts for each

1. **Account and organization.** Staff create an organization and invite its first owner by mail
   (`ck-hub/README.md`, `POST /api/v1/staff/organizations`); a person registers with e-mail and a password of at
   least 12 characters, confirms the address by the mailed link (24 hours), logs in (5 wrong passwords lock that
   e-mail for 5 minutes). Roles: owner > admin > viewer; invitations last 7 days and only invite roles below one's own.
2. **Install Forge** (the egui window; the installer and CLI come from the releases page). Windows 10 or newer; installer or CLI from the releases page; SmartScreen may warn; check the
   SHA-256 (`ck-forge/README.md`). Forge asks for administrator rights only when writing a stick.
3. **Sign in to the Hub from Forge** (egui window, `ck-forge/app-egui/src/`). The window has five pages along the top:
   **Hub**, **Profile**, **Images**, **Sticks**, **Write** (`app.rs`). On **Hub** ("Keeper Hub"): **Sign in** opens the
   browser ("Waiting for you to sign in in the browser..."), then "Signed in as <email>", **Sign out**, **Try again**
   on failure. The token is kept in the OS vault, never in a file (`AGENTS.md`).
4. **Contest and profile** (page **Profile**). File row: **New**, **Open**, **Save**, **Save in the Forge folder**;
   **List Hub profiles**, **Load**, **Save on the Hub** (`hub_profiles.rs`). Fields: Name, Contest, Contest ID, Team,
   Site, Computer name (placeholders `{team}`, `{site}`, `{n}`; at most 11 characters per the old window, re-check in
   egui), USB label, Server address, Home page, Welcome text, **Block Bluetooth on the stick**, **Block other USB
   storage devices on the stick**, Bookmarks (**Add a bookmark**, **Remove**), **Allowed sites, one per line**,
   Wallpaper picture, **Contest end** (format like `2026-11-15T09:00`), **Wi-Fi name (SSID)**, and **Screen recording**:
   Mode (Off, Snapshots, Low, Standard), Start after (seconds), Snapshot every N seconds (10 when off), **Recording
   upload** (Keep on the stick, Upload after the contest, Upload during the contest), **Delete recordings after N days**.
   The Wi-Fi password is not in the profile: it is typed on the Write page. The egui profile page shows no heartbeat
   interval field (default 15 s from the settings); confirm in a run.
5. **Base image** (page **Images**, heading "Base images"): **Refresh from the Hub**, pick one, **Download** to the
   "Writes to" path; **Base image** + **Check**. Also "Make a base image": New image, Keeper OS patch (needed for a Keeper OS base image; without it the result is a plain desktop),
   **Make the base image** (15 to 40 minutes, needs QEMU, WSL, 30 GB free); "Import a downloaded image": Download,
   SHA-256, **Check and import**. Images tell whether settings must be signed by the Hub and whether first-boot
   enrolment is supported.
6. **Write and check sticks** (page **Write**, "Write a stick"): Base image and Profile file paths, **Wi-Fi password**,
   option "First-boot enrolment (needs the Hub sign-in)", **List the disks**, **Disk number**, **Write**; a window
   "Erase these sticks?" ("This ERASES everything on:") with **Erase and write** / **Cancel**; progress; **Cancel**
   leaves a partly written stick that must be written again; on success "Written and read back, SHA-256 ...". An
   option writes to a file or a virtual disk for testing. Page **Sticks**: **Refresh from the Hub**, **Retire** (click
   twice) to retire a stick's key. After writing: check each stick boots and appears on the dashboard. Enrolment codes:
   `ck-hub/docs/superpowers/specs/2026-11-18-enrolment-code-design.md`.
7. **Hub dashboard.** Filters: all, online, offline, needs a look, new, archived. A stick is online if it sent a
   heartbeat in the last 60 s. Commands: message, lock, unlock (only if the stick advertises it), shutdown.
   Recordings page (viewer role and up). Warnings are listed in guide 3.
   **Devices** tab: each stick's latest device list, report time and freshness, and a timestamped history of additions,
   removals and changed status. Limits: it shows what the booted OS sees (a modified unprotected image can omit or
   misreport devices; passive hardware such as an HDMI splitter is invisible); it flags a missing or stale report and a
   configured control that was not applied; older images show "device reporting unavailable".
8. **After the contest.** Recordings: if upload was `keep` they are only on the stick (collection procedure
   UNKNOWN: write it after trying); if uploaded, the Hub deletes them 30 days after completion by default.
   Retire a stick's key (`hub retire`), archive sticks (7 or 30 days, then the Hub deletes the stick and its
   events and recordings). Tell contestants what happens to their data (guide 1).

## What a human must try or screenshot

For each, run on a Windows PC against the dev Hub (`https://hub.dev.contestkeeper.com`, see `ck-hub/docs/user-checks.md`)
or a local one (`ck-hub/dev/hub-dev.ps1`), with a throwaway account:

- Sign-up, mail link, first login, switching organization. Screenshot: login, organization selector.
- Forge (egui) install on a clean PC: SmartScreen, installer, first start. Screenshot each.
- Forge sign-in. Screenshot the code or browser step (blur any code or URL token).
- Profile editor, each tab. Screenshot with throwaway values; note which field names in the UI differ from the above.
- Making a base image from nothing (time it) and downloading one from the Hub.
- Writing two sticks from the Write page: admin prompt (UAC), progress, Cancel, the "Erase these sticks?" window, a wrong
  disk. Is the Wi-Fi password field masked? Never screenshot it filled.
- Booting a stick and seeing it appear on the dashboard; time from boot to "online".
- A command from the dashboard (message, lock, unlock, shutdown) and what the contestant sees.
- Recording upload after the contest and playback; delete after retention (needs the wait, or a short retention).
- Archive, restore, delete a stick; retire a key and confirm the old stick is refused.
- Find every place the tester got stuck and put the fix in the text or file a product fault.

## Facts still unknown

- The collection and deletion procedure for recordings that stay on a stick.
- The egui names above come from the source of `develop` (`ck-forge/app-egui/src/*.rs`), not from a run. The old
  Tauri window (`app/`, `ui/`) is not described; the egui window is the one to document. Check each name against a
  run, and check the parity table `ck-forge/docs/egui-parity.md` for anything marked "Windows test pending".
- Archiving, restoring and deleting a stick are Hub dashboard actions; no egui button for them was found.
- Offline reporting (`sessions/plan-offline-queue-2026-12-02.md`) and member roles (`plan-member-roles-2026-12-02.md`)
  will change screens: update when they land.
- Which window the released installer actually ships: `ck-forge/README.md` still describes the Tauri window (`app/`,
  `ui/`) and its build; `docs/egui-parity.md` says egui replaces it only after parity and the user's agreement (R6.3).
  The user says Forge is the egui window: confirm that the installer on the releases page starts it.
