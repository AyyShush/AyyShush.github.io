---

title: Rebuilding Nostalgia OS without losing the old internet
slug: nostalgia-os-migration
description: Why I moved my retro desktop website from jQuery to React and TypeScript, and how one content model now feeds two editions.
tags: [react, typescript, accessibility]
projectIds: [nostalgia-os]
type: devlog
draft: true
---

The first Nostalgia OS was a jQuery page pretending to be a Windows desktop. It had a typewriter
boot screen, draggable windows and an MSN-style contact form. It was also slow to reach anything
useful, hard to read on a phone and impossible for a search engine to understand.

## Two editions, one source of truth

The rewrite splits the site into a **Web edition**, which is a normal fast website, and a
**Desktop edition**, which keeps the windows, taskbar and Start menu. Both read the same typed
content, so a project is written once and shows up in both places.

## Static first

Every page is prerendered to HTML at build time:

```
vite build            # client bundle
vite build --ssr ...  # server render bundle
node scripts/prerender.mjs
```

The page works before JavaScript loads. React then hydrates the small interactive parts.

## What stayed

- The pink title bars, hard drop shadows and pixel font
- The wallpaper themes
- A boot sequence, now short, skippable and optional
