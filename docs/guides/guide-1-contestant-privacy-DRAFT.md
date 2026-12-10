# Guide 1 (DRAFT): contestant sheet and privacy notice

Status: DRAFT, 2026-12-02. Not committed, not published. **The text in Part A is NOT approved. It needs legal review
before anyone hands it to a contestant, including the rules for minors (parental consent, age limits, who may
consent) in each country where a contest runs.** Nothing here is legal advice.

**What is what in this draft.** Part B (and the retention and content facts quoted in Part A) are code-verified facts,
re-checked against the code on 2026-12-02 (second pass). They are facts about what the software does with its default
settings, not statements that it is lawful. Everything that is a legal judgment is left for the user's legal reviewer
and is NOT decided here: the controller and legal basis, consent and its form, rules for minors, whether the defaults
and retention periods are acceptable under the applicable law, international transfer, contestants' rights wording, and
whether the sheet is sufficient notice. The retention defaults below are described as they are; the user has accepted
them and no change or new deletion path is proposed.

Built from the code of `develop` of each repo on 2026-12-02 (read, not run on a real stick). File references are
relative to the workspace `D:\contest-keeper`. Every fact that could not be read from code is marked **UNKNOWN**.
No password, token or Wi-Fi password appears here or may be added to the final text.

Words in [SQUARE BRACKETS] are filled in by the organizer per contest.

---

## Part A. The sheet a contestant gets (1 to 2 pages, plain language)

### What this is
Your computer for this contest starts from a USB stick ("Keeper OS") instead of its own disk. The organizer
([ORGANIZER NAME]) set it up so that the contest is fair and so that problems can be checked afterwards.

### How to start
1. [HUMAN TO FILL: the boot key for the laptop brands the proctors tested, see guide 3. Do not guess.]
2. Plug the stick in, switch the laptop on, pick the USB stick in the boot menu.
3. The desktop starts by itself. A welcome window may show a message from the organizer.
4. Your files in the home folder are deleted when the stick is reset (`ck-os/image/keeper/rootfs/usr/local/sbin/ck-team-reset`).
   Save nothing you need.
5. You can only reach the sites the organizer allowed. Other sites are refused.

### What is recorded, and what is sent
(The organizer chooses these settings. The values below are the defaults. [ORGANIZER: confirm or change each line.])

| What | When it applies | Who can see it | How long it is kept |
|---|---|---|---|
| **Your screen** (pictures or video of everything on the screen, with the mouse pointer). Default: low-quality video, 1 picture per second at half size. | From about 1 minute after the desktop appears, while the stick runs. | Kept on the stick. Sent to the Hub only if the organizer chose upload. If sent: members of the organizer's team on the Hub. | On the stick: no time limit by default, until the stick is rewritten. On the Hub: 30 days after the upload finishes, unless the organizer chose another period (1 to 365 days). |
| **Who logged in** to the contest site (your Codeforces handle). | When you log in. | The organizer's Hub team. | On the Hub: no time limit by default; kept until the organizer archives the stick and the Hub deletes it (7 or 30 days after archiving). On the stick: the copy is removed once the Hub accepts it; what happens to records the Hub refuses for good, and how long the stick's own web access log lasts, is not yet known. |
| **What you submitted** (which problem, language, time, whether accepted, and a fingerprint and size of your code, not the code). | When you submit. | The organizer's Hub team. | On the Hub: no time limit by default; kept until the organizer archives the stick and the Hub deletes it (7 or 30 days after archiving). On the stick: the copy is removed once the Hub accepts it; what happens to records the Hub refuses for good is not yet known. |
| **Your submissions as Codeforces lists them** (your handle, contest, problem, submission number and time, read from Codeforces' public list and compared with the stick's records). | Only when the organizer follows a Codeforces contest on the Hub. | The organizer's Hub team. | No time limit. Deleting the stick does not remove them. |
| **Which web pages the stick loaded** (time, site, page address without the part after "?", the answer, size). Includes sites that were refused. | While the stick runs. | The organizer's Hub team. | On the Hub: no time limit by default; kept until the organizer archives the stick and the Hub deletes it (7 or 30 days after archiving). On the stick: the copy is removed once the Hub accepts it; what happens to records the Hub refuses for good, and how long the stick's own web access log lasts, is not yet known. |
| **Computer status** (stick number, computer name, team, site, time since start, whether recording works). | About every 15 seconds. | The organizer's Hub team. | Only the latest one is kept. |

To read logins and submissions, the stick opens the encrypted (https) traffic to the contest site and the other allowed sites, so it can record the items above. Traffic to other sites is blocked, not opened.

Because the screen is recorded, **anything on the screen is in the recording, including a password you type or a
page you open**. The system never copies passwords into the reports above, but it cannot hide them from a screen
recording. Do not open private accounts on this computer.

[ORGANIZER: if recording is off for this contest, delete the screen row. If the Hub is not used (no server set),
delete every "Hub" statement.]

### What is not collected (as far as the code shows)
No sound or camera (the recorder only captures the screen), no keystroke log, no copy of your source code, no
passwords, cookies or session numbers in the reports, no list of files on the laptop's own disk. The Wi-Fi
password stays on the stick, readable only by the system. See the checks in Part B before printing this paragraph.

### What the organizer can do to your stick during the contest
Show you a message, lock the screen, shut the computer down, unlock the screen
(`ck-protocol/docs/commands.md`).

### Who to ask
[CONTACT NAME, E-MAIL, PHONE] for questions, to see or ask to delete your data, or to object.
[LEGAL: rights wording, legal basis, controller identity, consent for minors, complaint authority. NOT drafted here.]

---

## Part B. The inventory from the code (for the reviewer, not for contestants)

### B.1 What is recorded or sent, and how long it is kept

**Store.** Rows 3, 4, 5, 6 and 9 were read from the PostgreSQL store (migrations, `REVOKE UPDATE, DELETE`, upsert of the latest heartbeat). The hosted Hub now uses Cosmos DB (row 11). The append-only claims and the deletion paths were NOT re-read for the Cosmos store: re-verify each before this sheet is printed.

Defaults come from `ck-protocol/crates/ck-protocol/src/recording.rs` (`Recording::default`): mode `low`, upload `keep`,
`retention_days` none, start delay 60 s.

| # | Item | Exact content | Where it lives | Retention, from the code | Source |
|---|---|---|---|---|---|
| 1 | Screen recording on the stick | Whole X screen plus mouse pointer (`-draw_mouse 1`), no audio, no camera. Modes: `off`; `snapshots` (JPEG every 10 s by default, scale 0.75); `low` (1 fps, half size, x264); `standard` (2 fps, full size). Files of 600 s. Stops when less than 1500 MB is free. | `/var/lib/ck/recordings` on the stick, root-only (0700). | **Until `retention_days` passes (age by file modification time), checked each time the upload job runs. Default: no limit, kept until the stick is rewritten.** A verified-uploaded copy stays on the stick (moved to `uploaded/`) and is pruned by the same rule. Forge's "erase" when writing the stick removes it. How the organizer collects recordings from a stick that never uploads: UNKNOWN (the script comment says `sudo ls -lRh /var/lib/ck/recordings`; no documented procedure found). | `ck-os/image/patch/rootfs/usr/local/bin/ck-recorder`; `ck-os/crates/ck-agent-uplink/src/recordings.rs` (`prune_expired`) |
| 2 | Recording upload | The video or JPEG files, in chunks of up to 4 MiB, with SHA-256; files over 2 GiB are skipped. Only when upload is `after_contest` (after the contest end time on the stick's clock) or `during_contest`. Default `keep` uploads nothing. | Hub blob storage, container `recordings` (Azure Blob Storage in ck-infra). | **Hub: 30 days after the upload completes by default** (`CK_RECORDING_RETENTION_DAYS`, allowed 1 to 365); an unfinished upload is removed after 3 days; the Hub checks hourly. Deleting the (archived) stick deletes its recordings too. Blob soft delete is off and there is no lifecycle policy on the develop storage account (read-only check of 2026-11-24 in `ck-hub/docs/user-checks.md`; not re-checked today, and the production account was not checked: UNKNOWN). | `ck-hub/crates/ck-hub/src/recordings.rs` (`DEFAULT_RETENTION_DAYS`, `ABANDONED_DAYS`, `purge_recordings`); `ck-hub/crates/ck-hub/src/main.rs` |
| 3 | Login event | `{platform, username}`. Only Codeforces is wired in the agent (`Codeforces::new` in `ck-os/crates/ck-agent/src/main.rs`). The handle is read from the page header. | Queue on the stick until sent; Hub table `events` | Stick: removed once the Hub accepts it. Events refused for good are set aside "next to the queue": cleanup UNKNOWN. Hub: **no time limit in code**. The table is append-only (the database refuses update and delete). Deleted only when an archived stick is deleted (organizer archives for 7 or 30 days, then the Hub deletes it, hourly check). A stick that is never archived keeps events indefinitely. | `ck-os/crates/ck-capture/src/codeforces.rs`; `ck-hub/crates/ck-hub/migrations/0001_heartbeats_and_events.sql`; `ck-hub/crates/ck-hub/src/hub.rs` (`delete_stick`, `purge_archived_sticks`); `ck-hub/crates/ck-hub/src/routes/sticks.rs` (`ARCHIVE_DAYS`) |
| 4 | Submission event | `{platform, username, contest_id, problem, language, source_sha256, source_bytes, source_cut, accepted}`. The source code itself, password, cookies, token and e-mail are not put in an event (comment and tests in `codeforces.rs`). | As row 3. | As row 3. | `ck-os/crates/ck-capture/src/codeforces.rs` |
| 5 | Network event | Batches of up to 30 entries: time, duration, method, site, path cut to 100 characters **without the query string**, status, result code, bytes, type. Includes refused requests and tunnels (`host:port`). Taken from Squid's access log. Only the allowed sites are decrypted; other sites are terminated (`ssl_bump terminate all`). | As row 3. Plus Squid's own access log on the stick (`/var/log/squid/access.log`). | Hub as row 3. Squid log on the stick: UNKNOWN (log rotation not set in the image files; depends on the Ubuntu package default). | `ck-os/crates/ck-capture/src/network.rs`; `ck-os/image/keeper/rootfs/etc/squid/squid.conf`; `ck-os/crates/ck-agent/src/main.rs` (`PROXY_LOG`) |
| 6 | Heartbeat | Stick id, boot id, sequence, stick time, uptime, computer name, image version, hash of the settings, team, site, recorder mode and state (off, waiting, recording, low disk), whether screen unlock is available, settings check result. Every 15 s by default. | Hub table `heartbeats` | Only the **latest** heartbeat per stick is kept (upsert); the first and last time seen for each boot are kept in `heartbeat_boots`. Both removed when an archived stick is deleted. | `ck-protocol/crates/ck-protocol/src/heartbeat.rs`; `ck-hub/crates/ck-hub/src/postgres_store/store_impl.rs` |
| 7 | Command and its answer | The Hub's message, lock, unlock or shutdown (signed, valid at most 1 hour). The stick answers with an event holding the result, never the message text. | Hub table `commands`; stick keeps executed command ids until they expire. | Hub: commands older than **90 days** (`HISTORY_DAYS`) are deleted, but only when a new command is queued for that organization (`commands.rs`: "Old history goes when a new command comes"); no separate job. Removed with the stick when it is deleted. | `ck-protocol/docs/commands.md`; `ck-hub/crates/ck-hub/src/commands.rs` |
| 8 | Enrolment | Stick id and the stick's secret token, sent once to the Hub over https. Not personal data, but it identifies the stick. | Hub | Enrolment codes: codes older than 1 day (`KEEP_DAYS`) are deleted, but only when a new code is minted for that organization (`enrol.rs`). Stick record: until the stick is deleted (a tombstone with a blanked secret stays so the id cannot be reused). | `ck-os/crates/ck-agent-uplink/src/enrolment.rs`; `ck-hub/crates/ck-hub/src/enrol.rs` |
| 9 | Judge submissions (only if the organizer follows a Codeforces contest on the Hub) | Handles, contest id, problem, submission id, time, read from Codeforces' public API, compared with the stick's events. | Hub table `judge_submissions` | Append-only (database refuses update and delete; `REVOKE UPDATE, DELETE` in the migration). There is no code path that deletes it: `delete_stick` (`postgres_store/store_impl.rs`) removes events, heartbeats, commands, recordings and expected configs but not this table. It is kept for the life of the database. (Fact only; no change proposed.) | `ck-hub/crates/ck-hub/migrations/0010_judge_submissions.sql`; `ck-hub/crates/ck-hub/src/watcher.rs` |
| 10 | Hub request logs | A log line per heartbeat: time, outcome, stick id, sequence. No secret, signature or body. | Hub container log; optional file (`--log`) | Azure Log Analytics workspace keeps 30 days (`ck-infra/infra/azure/main.tf`). Whether the platform logs contestants' IP addresses: UNKNOWN (no code stores them; the hosting layer was not inspected). | `ck-hub/crates/ck-hub/src/hub.rs` (`record`) |
| 11 | Database backup | All Hub tables | Cosmos DB (the hosted Hub moved from PostgreSQL) | Backups kept 7 days (`retention_in_hours = 168`), so deleted data can persist up to 7 days. Re-check against the live account before printing. | `ck-infra/infra/azure/cosmos.tf` |

### B.2 Who sees it

- Members of the organizer's organization on the Hub, by role (`ck-hub/crates/ck-hub/src/store/mod.rs`). Code-verified:
  `viewer` (the lowest role) can list sticks with the current user and counts, read a stick's network history and
  submissions (`routes/sticks.rs`), read the command history (`routes/commands.rs`) and watch recordings
  (`routes/recordings.rs`); `admin` registers, archives and deletes sticks, sends commands and mints enrolment codes;
  `owner` manages admins. So every member, including a viewer, can see all of a contestant's data in that organization. Platform staff can create an organization but see nothing inside it
  (`ck-hub/README.md`).
- The people who hold the stick and have root on it can read the local recordings. UNKNOWN: whether Forge records
  who may do this.
- Hosting provider: Azure (Hub, database, blob storage). Region: UNKNOWN (taken from the resource group's location,
  `ck-infra/infra/azure/main.tf`; the value is outside the repo). Any transfer outside the EU is therefore UNKNOWN.
- Codeforces (or the allowed site) naturally sees the contestant's traffic; the stick decrypts it locally to read the
  handle and submissions (`squid.conf` ssl-bump with a per-stick CA). Contestants should be told that their
  traffic to allowed sites is opened on the stick.

### B.3 Claims to re-verify before they are printed

- "No camera, no sound": `ck-recorder` only uses `ffmpeg -f x11grab`. Not tested on hardware.
- "No keystroke log": none found in `ck-os`, `ck-protocol`. Absence of code is not proof.
- Device reporting: new images send the Hub a list of the devices the laptop's operating system sees (USB, storage, 
  network, Bluetooth, input, displays) with a timestamped history. Serial numbers and MAC addresses are sent only as
  salted hashes. Forge also reports a SHA-256 of the **USB stick's** serial and size (`ck-hub` `Hardware`).
  Limits to state: the list shows what the booted system can see, so a modified unprotected image can omit or misreport
  devices; passive hardware such as an HDMI splitter, or equipment not connected to the laptop, is invisible; the Hub
  shows how fresh each report is and flags a gap between a changed hash and its matching report; older images show
  that device reporting is unavailable. Only the two existing controls (block Bluetooth, block other USB storage) restrict
  anything; keyboards, mice and other devices behave as normal.
- Defaults above are Forge/profile defaults. Each organizer can change mode, upload and retention
  (`ck-forge/ui` fields "Keep on the stick (days)", "Snapshot every (seconds)", "Start after (seconds)").

### B.4 The recording indicator

The image adds a "Recording" item to the panel (`ck-os/image/keeper/add-recording-item.py`, `ck-recording-indicator`),
and the contestant page on the website describes it. Whether an automatic recording sentence also appears on first login
is not checked here; the sheet stays the main notice. Not tested on hardware.

### B.5 Open decisions for the user and the lawyer

1. Who is the controller (the organizer, or Contest Keeper), and who signs a processing agreement with Azure?
2. Legal basis and consent, in each country; minors: age limit, parent or school consent, whether recording a minor's
   screen is allowed at all. Do **not** ship this sheet to minors before that is answered.
3. (Closed by the user: the retention defaults stay as they are and no new deletion path is wanted. The notice must
   simply state them truthfully: recordings stay on the stick until it is rewritten or `retention_days` passes; Hub
   events and judge submissions have no time limit; Hub recordings 30 days by default.) The legal reviewer should still
   judge whether the notice as written is acceptable.
4. Wording of the "screen is recorded" line and whether it must also show on screen (see the indicator plan).
5. Procedure to collect and delete recordings that stay on a stick.
