# Contributing to LinkNest

Thanks for your interest in improving LinkNest! 🎉

## Ways to help

- **Report a bug** — open an issue with steps to reproduce, what you expected and what happened, plus your browser and OS.
- **Suggest a feature** — open an issue describing the problem it solves.
- **Send a pull request** — for anything bigger than a small fix, please open an issue first so we can agree on the approach.

## Development

There is no build step. Clone the repo and open `index.html`, or run:

```bash
python3 -m http.server 8000
```

## Guidelines

- Keep it dependency-free and simple — plain HTML, CSS and JavaScript.
- Never break existing saved data: if you change the data shape in `app.js`, add a migration.
- Test in at least one Chromium browser and Firefox, in light and dark mode.
- Keep pull requests focused on one change and describe what and why.

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
