---

title: Rebuilding Nostalgia OS without losing the old internet
slug: nostalgia-os-migration
description: Why I moved my retro desktop website from jQuery to React and TypeScript, and how one content model now feeds a scrolling portfolio and a full desktop.
published: 2026-12-06
tags: [react, typescript, accessibility]
projectIds: [nostalgia-os]
type: devlog
draft: false
---

The first Nostalgia OS was a jQuery page pretending to be a Windows desktop. It had a typewriter
boot screen, draggable windows, an MSN-style contact window and a fake YouTube. It was also slow
to reach anything useful, hard to read on a phone and impossible for a search engine to understand.

The rule for the rebuild was simple: **nothing from the original is removed**. Every feature is
kept as it was, improved in place, or changed only when I decide to change it.

## Two editions, one source of truth

The rewrite splits the site into a **Web edition**, a scrolling portfolio that works like a normal
website, and a **Desktop edition**, which keeps the windows, taskbar and Start menu. Both read the
same typed content, so a project, a job or a video is written once and shows up in both places.
The same case study is a page on the web, a `README.txt` in Explorer and a page in Internet
Explorer on the desktop.

## One BIOS for everything

The original boot text and cadence are back exactly: 100 ms per character, the processing dots,
keystroke sounds and the dial-up ambience. Both editions and the Restart button use one boot
module, built as a pure timeline function so it can be tested without a browser. Quick boot is an
extra choice in the boot menu, not a replacement.

## Static first

Every page is prerendered to HTML at build time:

```
vite build            # client bundle
vite build --ssr ...  # server render bundle
node scripts/prerender.mjs
```

Only the home page carries a script, and only to run the BIOS at the top. Every other page ships
no JavaScript at all and says so in its Content Security Policy.

## Native apps, not one generic window

Explorer is a real folder tree built from the content model, with Back, Up and an address bar.
Internet Explorer has its own history and an allowlisted address bar. Messenger, Task Manager,
System Properties and the Control Panel each look like themselves.

## What stayed

- The pink title bars, hard drop shadows and pixel font
- The seven wallpaper themes and the original icons
- The classic boot, Youtoob and OldPortfolio.exe with its original skill bars
