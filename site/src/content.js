// The page's text, kept out of App.svelte so the build can put the same FAQ into the page's structured data
// (JSON-LD), which must match the visible FAQ word for word. Plain text only: no links or markup in the strings.
// Every claim comes from the READMEs and docs of ck-os, ck-hub and ck-forge; the PR that added this file lists the
// source of each section.

export const SITE = 'https://contestkeeper.com/';
export const ORG = 'https://github.com/contest-keeper';
export const RELEASES = 'https://github.com/contest-keeper/ck-forge/releases';

export const TITLE = 'Contest Keeper: locked-down contest computers on USB sticks, with live monitoring';
export const DESCRIPTION =
  'Free, open-source tool for programming contests: boot PCs from USB sticks into a locked-down system and watch every one live from Keeper Hub.';

export const INTRO =
  'Contest Keeper turns ordinary PCs into locked-down contest computers that start from a USB stick, and lets organizers watch every stick live from a web page. It has three parts: Keeper Forge writes the sticks, Keeper OS runs on them, and Keeper Hub collects what they report and compares it with the judge.';

export const AUDIENCE =
  'It is for organizers of programming contests who want every contestant to work on a known, locked-down system: olympiads, school contests and ICPC-style team contests run on Codeforces or vJudge. The contest computers start from the stick, so their own disks are not used.';

export const STEPS = [
  {
    name: 'Keeper Forge writes the sticks',
    text: 'On a Windows or macOS computer, Keeper Forge saves the contest settings in a profile and writes Keeper OS to USB sticks, each with its own identity. On a Mac, Forge asks for the administrator password before writing. Every stick is read back and checked after writing. Forge then tells your Hub about the sticks.',
  },
  {
    name: 'Keeper OS locks down the contest computer',
    text: 'Start each computer from its stick. Keeper OS applies the settings at boot and locks the network before it comes up: the contestant reaches only the allowed sites, through a proxy on the stick. The desktop has Chromium, Code::Blocks and VSCodium, with C, C++, Java, Python and Kotlin.',
  },
  {
    name: 'Keeper Hub shows every stick live',
    text: 'Each stick sends signed reports to Keeper Hub. The organizer sees which sticks are online, who logged in to the judge, every submission, and warnings when something does not add up. If the Hub cannot be reached, reports wait on the stick and are sent, oldest first, when it is back.',
  },
];

export const FEATURES = [
  'A network lock and a list of allowed sites. The organizer can add a site from the Hub during the contest, for the whole contest or for one stick.',
  'Settings applied at boot: computer name, wallpaper, bookmarks, welcome text, files on the desktop, Wi-Fi, and blocks for USB storage and Bluetooth.',
  'Submissions on Codeforces and vJudge matched to what the sticks reported. A submission that no stick explains is marked as suspect.',
  'Warnings for a stick that stops reporting, a gap or a change in its reports, one stick heard from two places at once, more than one user in one boot, and settings that differ from the ones Forge wrote.',
  'From the Hub, on one stick or many: send a message, lock or unlock the screen, take a screenshot, start or stop the recording, shut down.',
  'Screen recording, on by default, kept on the stick. It is uploaded only if the organizer chooses so.',
  'Teams give their name on the first start and can exchange messages with the organizers.',
  'Accounts and organizations with owner, admin and viewer roles.',
];

export const FAQ = [
  {
    q: 'How do I stop contestants from using other websites or AI tools during a programming contest?',
    a: 'Start each contest computer from a Keeper OS stick. The network is locked before it comes up, and the contestant reaches only the sites on the contest list, through a proxy on the stick. Every other site is refused. Keeper OS cannot see a phone or a second computer, so you still need proctors in the room.',
  },
  {
    q: 'How can I watch contestants’ computers live during a contest?',
    a: 'Register the sticks with Keeper Hub. Its page shows every stick: online or offline, the team, the room, who logged in to the judge, the submissions, and warnings. From there you can message a team, lock a screen, take a screenshot or shut a computer down.',
  },
  {
    q: 'Which judges does Contest Keeper work with?',
    a: 'Codeforces and vJudge. Keeper Hub reads the contest’s submissions from the judge and matches each one to what the sticks reported. Watching Kilonova is not built yet.',
  },
  {
    q: 'What computers do I need?',
    a: 'The contest computers must be x86-64 PCs that can start from a USB stick. Apple silicon Macs cannot start the stick. Keeper Forge, which writes the sticks, runs on Windows 10 or newer and on macOS (where it asks for the administrator password to write a stick).',
  },
  {
    q: 'Does Contest Keeper prove that someone cheated?',
    a: 'No. The Hub shows evidence for the organizers to look at, not a verdict. A missing warning does not prove fair play either: a contestant who uses a phone or another computer, or never logs in on the stick, may cause no warning at all.',
  },
  {
    q: 'What does it record about contestants?',
    a: 'The screen is recorded by default, in low quality, and kept on the stick unless the organizer chooses to upload it. To see logins and submissions, the proxy opens the HTTPS traffic to the allowed sites. A stick with a Hub sends heartbeats, logins and submissions on Codeforces and vJudge, the addresses of pages loaded through the proxy, the team name, messages, and a screenshot when the organizer asks for one. For a submission it sends a hash and the size of the source, not the source itself. Telling contestants about this is the organizer’s job.',
  },
  {
    q: 'Is it free, and is it ready?',
    a: 'It is free and open source, under the Apache License 2.0. It is still a work in progress: it has not yet been tested end to end with a real contest on real hardware.',
  },
];

export const OPEN_SOURCE =
  'Contest Keeper is free and open source under the Apache License 2.0. The code of every part is on GitHub, and you can run your own Hub.';

export const REPOS = [
  { name: 'Keeper Forge', href: 'https://github.com/contest-keeper/ck-forge' },
  { name: 'Keeper OS', href: 'https://github.com/contest-keeper/ck-os' },
  { name: 'Keeper Hub', href: 'https://github.com/contest-keeper/ck-hub' },
];
