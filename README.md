# Nostalgia OS

Aayush Shukla's portfolio as a retro desktop, served by GitHub Pages at https://ayyshush.dev.
Plain HTML, CSS and JavaScript: no build step and no jQuery.

## Structure

| Path | What it is |
| --- | --- |
| `index.html` | The desktop: icons, Start menu, windows |
| `js/retro.js` | Window manager (drag, focus, keyboard, touch), Start menu, clock, sound |
| `js/loader.js` | Boot screen (skip with Space, Enter, Escape, a click or a tap) |
| `js/themes.js` | Right-click menu and themes (remembered on the device) |
| `js/status.js` | Status.exe, which reads the public status snapshot |
| `js/contact.js` | MSN Messenger contact form (Formspree) |
| `youtoob*.html`, `js/youtube*.js` | The Youtoob video pages shown in the Internet Explorer window |
| `indexold.html` | The previous portfolio, kept as OldPortfolio.exe |

## Public status (Status.exe)

Status.exe reads one small public JSON file. The homelab uploads it to cloud storage every few minutes (Observatory `collectors/public_status.py`, `docs/PUBLIC_STATUS.md`).

- The browser never connects to the homelab, and the page holds no credentials.
- The window polls once a minute, and only while it is open.
- Every service shows **unknown** when the file is missing, invalid or older than its `stale_after_seconds`.

To connect it, set the URL in `index.html`:

```html
<meta name="nostalgia-status-url" content="https://status.ayyshush.dev/status/v1.json">
```

Then keep that origin in the Content Security Policy's `connect-src`. Until the URL is set, Status.exe says the feed is not connected yet.

## Security notes

- A Content Security Policy is set in a `<meta>` tag, because GitHub Pages can't send headers. It allows only this site plus Font Awesome, Formspree, YouTube embeds and thumbnails, and the status origin.
- Dynamic text is written with `textContent`. Video URLs must match YouTube embed and thumbnail patterns.
- The only third-party script is the Font Awesome kit, which cannot carry Subresource Integrity. To remove it, replace the toolbar icons.
- `indexold.html` still loads jQuery 3.4.1 from Google's CDN for the old page's effects.

## Checking changes locally

```
python3 -m http.server 8765
```

Open http://127.0.0.1:8765. Check a desktop and a phone-sized window, keyboard use (Tab, Enter, Escape, arrow keys in the Start menu), and the browser console.
