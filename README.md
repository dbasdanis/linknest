# ◆ LinkNest

**Organize your links in folders and subfolders — without the bookmark mess.**

👉 **Try it live: [dbasdanis.github.io/linknest](https://dbasdanis.github.io/linknest/)**

LinkNest is a small, open-source web app for saving and organizing links. Create a tree of folders as deep as you like, drop links into them, and find anything instantly with search. No account, no server, no tracking: your data stays in your browser.

## Features

- 📁 **Nested folders** — create, rename, delete and collapse folders at any depth
- 🔗 **Links with notes** — title, URL and an optional note for each link
- 🖱️ **Drag & drop** — move links and folders between folders
- 🔍 **Instant search** across titles, URLs, notes and folder names
- 📥 **Import browser bookmarks** — the `.html` export from Chrome, Firefox, Safari or Edge
- 💾 **Export / restore** a JSON backup
- 📋 **Paste to add** — paste a URL anywhere on the page to save it
- 🌗 Light & dark mode, works on mobile
- ⚡ Zero dependencies, no build step

## Getting started

Open `index.html` in your browser — that's it.

Or serve it locally:

```bash
python3 -m http.server 8000
```

then visit <http://localhost:8000>.

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| `/` | Focus search |
| `n` | Add a new link |
| `Esc` | Clear search |

## Deploying

LinkNest is a static site, so it can be hosted for free on **GitHub Pages**: in your repository go to *Settings → Pages*, choose *Deploy from a branch*, pick `main` and `/ (root)`.

## Where is my data?

Everything is stored in your browser's `localStorage`. Clearing site data or switching browsers means starting fresh — use **Export** regularly to keep a backup, and **Import** to restore it.

## Project structure

```
index.html   – page layout and dialogs
styles.css   – styling (light/dark)
app.js       – all app logic (state, rendering, drag & drop, import/export)
```

## Roadmap

Ideas for future versions — contributions welcome:

- [ ] Tags and filtering by tag
- [ ] Sync across devices (optional backend / account)
- [ ] Browser extension to save the current tab
- [ ] Sort options (name, date added, manual order)
- [ ] Duplicate link detection

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
