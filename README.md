<p align="center">
  <img src="favicon.svg" alt="LinkNest logo" width="96" height="96" />
</p>

<h1 align="center">LinkNest</h1>

<p align="center">
  <strong>Organize your links in folders and subfolders — without the bookmark mess.</strong>
</p>

<p align="center">
  👉 <strong>Try it live: <a href="https://dbasdanis.github.io/linknest/">dbasdanis.github.io/linknest</a></strong>
</p>

LinkNest is a small, open-source web app for saving and organizing links. Create a tree of folders as deep as you like, drop links into them, and find anything instantly with search. You start with an empty library and build it your way. No account, no server, no tracking: your data stays in your browser.

## Features

- 📁 **Nested folders** — create, rename, delete and collapse folders at any depth
- 🔗 **Links with notes** — title, URL and an optional note for each link
- 🖱️ **Drag & drop** — move links and folders between folders
- 🔍 **Instant search** across titles, URLs, notes and folder names
- 📥 **Import browser bookmarks** — the `.html` export from Chrome, Firefox, Safari or Edge
- 💾 **Export / restore** a JSON backup
- ⚡ **Quick save from any website** — a bookmark button (all browsers) or a small extension (Chrome, Edge, Brave) sends the page you're on to LinkNest
- 📋 **Paste to add** — paste a URL anywhere on the page to save it
- 🌗 Light & dark mode, works on mobile — and you can add it to your phone's home screen
- 🌐 Works in Chrome, Firefox, Safari and Edge
- ⚡ Zero dependencies, no build step

## Getting started

Open `index.html` in your browser — that's it.

Or serve it locally:

```bash
python3 -m http.server 8000
```

then visit <http://localhost:8000>.

### Save links from any website

You don't need to open LinkNest to save something. Click once while browsing, and LinkNest opens with the page already filled in. Pick a folder (it remembers the last one) and press **Save**.

- **Bookmark button (every browser, including Safari):** in LinkNest click **⚡ Quick save** and drag *Save to LinkNest* onto your bookmarks bar.
- **Browser extension (Chrome, Edge, Brave):** adds a toolbar button and a right-click *Save link to LinkNest* option. See [extension/README.md](extension/README.md) to install it.

Under the hood both just open `https://dbasdanis.github.io/linknest/?add=<url>&title=<title>`, so you can build your own shortcuts too (for example an iOS Shortcut or an Alfred/Raycast command).

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| `/` | Focus search |
| `n` | Add a new link |
| `Esc` | Clear search |

## Deploying

LinkNest is a static site, so it can be hosted for free on **GitHub Pages**: in your repository go to *Settings → Pages*, choose *Deploy from a branch*, pick `main` and `/ (root)`. Every push to `main` updates the live site within a minute or two.

Browsers cache the site's files, so when you change `styles.css`, `app.js` or the icons, bump the `?v=` number on their links in `index.html` (for example `styles.css?v=2` → `styles.css?v=3`). That makes everyone get the new version right away.

## Where is my data?

Everything is stored in your browser's `localStorage`. Clearing site data or switching browsers means starting fresh — use **Export** regularly to keep a backup, and **Import** to restore it.

## Project structure

```
index.html             – page layout and dialogs
styles.css             – styling (light/dark)
app.js                 – all app logic (state, rendering, drag & drop, import/export)
favicon.svg            – the logo, used as the tab icon and in the header (source for the PNG/ICO files)
favicon.ico            – tab icon for Safari and older browsers
favicon-32.png         – 32×32 PNG tab icon
apple-touch-icon.png   – 180×180 icon for iPhone/iPad home screens
extension/             – the Quick save browser extension (Chrome, Edge, Brave)
```

## Roadmap

Ideas for future versions — contributions welcome:

- [ ] Tags and filtering by tag
- [ ] Sync across devices (optional backend / account)
- [x] Quick save from any website (bookmark button + extension)
- [ ] Extension popup that saves straight into a folder (needs sync)
- [ ] Publish the extension to the Chrome Web Store
- [ ] Sort options (name, date added, manual order)
- [ ] Duplicate link detection

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
