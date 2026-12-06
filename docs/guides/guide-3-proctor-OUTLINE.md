# Guide 3 (OUTLINE): proctor checklist

Status: OUTLINE, 2026-12-02. One printable page plus a table when finished. The boot-key and Secure Boot table
cannot be written from code: it needs real-laptop tests. Facts below are read from code, not run.

## 1. Boot keys and Secure Boot per laptop brand (NEEDS REAL TESTS)

What the code says: the image boots in UEFI, UEFI with Secure Boot (Canonical's signed shim, GRUB and kernel) and
legacy BIOS, tested only in QEMU (`ck-os/docs/base-images.md`, `ck-os/docs/image-profiles.md`: "A real laptop boot
stays a hardware step for the user"). GRUB is locked, so the stick boots without a password and its menu cannot be
edited (`ck-os/image/patch/rootfs/boot/grub/custom.cfg`). Stick boots from USB; the laptop's internal disk is not used.

**What the locked GRUB menu does not stop.** It protects only the stick's own boot menu. Whoever holds the laptop can still
open the firmware setup, boot another system, read the stick's signing secret from its state partition and rewrite the
stick. Before the contest, on every laptop: set a firmware (BIOS/UEFI) password, lock the boot order to the stick, keep
Secure Boot on, and keep sticks in the proctor's hands outside the contest.

Table to fill, one row per brand actually tried (do not add brands from memory):

| Brand / model | Boot menu key | Secure Boot on works? | Needed BIOS change | Date, tester | Screenshot |
|---|---|---|---|---|---|

A human must, per laptop: power on, press the key, record the key, boot with Secure Boot on and off, photograph the
boot menu and the first desktop, note the time to desktop, note any "Secure Boot violation" or MOK prompt, and test
reboot after a power cut (GRUB menu appears for a few seconds, must still boot).

## 2. Hub warnings and flags: meaning and action (from `ck-hub/crates/ck-hub/src/hub.rs`)

| Shown on the dashboard | Means | Suggested first action (confirm with the organizer) |
|---|---|---|
| Offline (red/off pill) | No heartbeat for more than 60 s, after at least one earlier heartbeat. | Check power, Wi-Fi, the laptop lid; use the Refresh connection icon on the desktop. |
| Waiting for the first heartbeat / new | Stick known to the Hub, never reported. | Check it booted and reached the Hub address; enrolment may still be pending. |
| "N different users logged in during one boot: ..." | More than one handle logged in since the last boot. | Ask the contestant; check whether the stick was shared. |
| "event N of boot B: ..." (chain problem) | An event is missing, changed or out of order (gap or broken link). | Note the stick and time; tell the organizer; do not reboot yet if the stick is under suspicion. |
| "two machines are sending heartbeats as this stick at the same time" | The stick's credential is used on two machines (cloned disk or copied secret). | Find the second machine; tell the organizer; retire the key if confirmed (Forge page Sticks, **Retire**). |
| "Settings changed: this stick reports settings other than the ones Forge wrote" or "reports no settings file" | The settings file was edited or the stick was written by another tool. | Rewrite the stick with Forge (egui: page Write, **Erase and write**); tell the organizer. |
| "Settings refused: ... refused a settings file the Hub did not sign" | The stick rejected an unsigned or edited settings file and runs older settings. | As above. |
| SUSPECT submission | The judge shows a submission by a logged-in handle that no stick event explains. | Organizer decision; do not accuse on the spot. |
| Recorder state: waiting, recording, low disk, off | Waiting: before the start delay or start time. Low disk: less than 1500 MB free, recording stopped. | Low disk: tell the organizer, free space or swap the stick. |

**What a missing warning does not mean.** The Hub only compares handles a stick itself reported, and only the newest 2
handles and 2 contests per stick. A contestant who never logs in on the stick, who uses a phone or another computer, or
who forged reports with a stick's secret may show no warning at all. Treat the dashboard as evidence to look at, never as
proof of fair play or of cheating.

A human must reproduce each warning on a test stick and screenshot it (some need deliberate tampering, for example
editing the config partition, or booting a cloned stick), and fix the "suggested action" with the organizer.
"Online" in the dashboard counts only the last 60 s.

## 3. Offline sticks

Code facts: events are queued on the stick (up to 10 000) and sent when the Hub is reachable (`ck-os/crates/ck-agent-uplink/src/queue.rs`); whether heartbeats are queued too: UNKNOWN, not checked. Plan `sessions/plan-offline-queue-2026-12-02.md` changes this: re-read it and the code before writing.
Human test: unplug the network on a running stick for several minutes, restore it, and see what the dashboard
shows and how long events take to appear.

## 4. Commands a proctor may use from the dashboard

Message (up to 500 characters, shown as a desktop notification), lock screen, unlock screen (only for sticks that
advertise it), shutdown. Each command is valid for at most 1 hour (`ck-protocol/docs/commands.md`). A human must try
each and screenshot what the contestant sees, including a lock and unlock.

## 5. Who to call

UNKNOWN: names and numbers belong to the organizer. Leave a blank box on the printed page for: organizer, Hub
operator, venue network contact, person who can rewrite a stick.

## 6. Printable page, proposed layout

Before the contest: stick count and ids, Wi-Fi reachable, Hub shows all online, recording state on every stick.
During: the three things to watch (offline, warnings, recorder low disk) and the actions above.
After: collect or confirm uploads, shut down, retire keys. Keep this to one A4 page; the table above goes on page 2.
