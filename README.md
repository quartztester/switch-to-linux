# Intro to the Modern Internet

Plain, friendly, pixel-art guides for people who know nothing about operating systems.
Each pillar is a one-page scroll. Live at https://quartztester.github.io/switch-to-linux/.

## The pillars

| # | Folder | Topic | Status |
|---|--------|-------|--------|
| 1 | [`linux-free-software/`](linux-free-software/) | Linux and Free Software | Live |
| 2 | [`self-hosting-web/`](self-hosting-web/) | Self-Hosting and the World Wide Web | Written |
| 3 | [`privacy-internet/`](privacy-internet/) | Nonexistent Privacy and the Internet | Written |
| 4 | [`fediverse/`](fediverse/) | The Fediverse and Big Tech's Hold on Our Social Lives | Written |

## Layout

- Each pillar folder holds its own `index.html`, `world.js` (art and interaction, drawn in code) and `assets/`.
- `fonts/` is shared at the root. Pages reference it as `../fonts/`.
- The root [`index.html`](index.html) is a plain hub page linking to the pillars.
- GitHub Pages serves `main` from the root: pillar 1 is at `/linux-free-software/`.

Conventions, decisions and traps for working on pillar 1 are in [AGENTS.md](AGENTS.md).
Each written pillar has its own guide (scenes, verified facts, sources): [pillar 1](linux-free-software/README.md), [pillar 2](self-hosting-web/README.md), [pillar 3](privacy-internet/README.md) and [pillar 4](fediverse/README.md).
