# LinkNest — Quick save extension

A tiny browser extension for **Chrome, Edge and Brave** that saves pages to [LinkNest](https://dbasdanis.github.io/linknest/) in one click.

- **Toolbar button** — click the LinkNest icon to save the page you're on.
- **Right-click a link** → *Save link to LinkNest* to save it without opening it.
- **Right-click a page** → *Save page to LinkNest*.

LinkNest opens in a new tab with the link already filled in. Pick a folder (it remembers the last one you used) and press **Save**.

## Install (takes a minute)

The extension isn't in the Chrome Web Store yet, so you load it from this folder:

1. Download the code: on the [repository page](https://github.com/dbasdanis/linknest) click **Code → Download ZIP** and unzip it (or `git clone` the repo).
2. Open `chrome://extensions` (Edge: `edge://extensions`, Brave: `brave://extensions`).
3. Turn on **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the `extension` folder.
5. Optional: click the puzzle-piece icon in the toolbar and pin **LinkNest** so the button is always visible.

To update later, download the new code and click the ↻ reload icon on the extension's card.

## Privacy

The extension asks for two permissions, neither of which shows a warning when installing:

- `activeTab` — lets it see the address and title of the tab you're on, **only at the moment you click its button**.
- `contextMenus` — adds the right-click options.

It doesn't read page content or browsing history and sends nothing anywhere. When you click it, it opens LinkNest with the page's address and title in the URL — that's all.

## Using your own copy of LinkNest

If you host LinkNest somewhere else, change `LINKNEST_URL` at the top of `background.js`.

## Safari and Firefox

Use the **bookmark button** instead: open LinkNest, click **⚡ Quick save**, and drag *Save to LinkNest* to your bookmarks bar. It works in every browser.
