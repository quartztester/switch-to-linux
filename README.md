# Switch to Linux

Plain, friendly, pixel-art guides for people who know nothing about operating systems.
Each pillar is a one-page scroll. Live at https://quartztester.github.io/switch-to-linux/.

## The pillars

| # | Folder | Topic | Status |
|---|--------|-------|--------|
| 1 | [`linux-free-software/`](linux-free-software/) | Linux and free software | Live |
| 2 | [`self-hosting-web/`](self-hosting-web/) | Self-hosting and the World Wide Web | Planned. The self-hosting section still lives inside pillar 1 |
| 3 | [`privacy-internet/`](privacy-internet/) | Nonexistent privacy and the internet | Planned |
| 4 | [`fediverse/`](fediverse/) | The Fediverse and big tech's hold on our social lives | Planned |

## Layout

- Each pillar folder holds its own `index.html`, `world.js` (art and interaction, drawn in code) and `assets/`.
- `fonts/` is shared at the root. Pages reference it as `../fonts/`.
- The root [`index.html`](index.html) is a plain hub page linking to the pillars.
- GitHub Pages serves `main` from the root: pillar 1 is at `/linux-free-software/`.

Conventions, decisions and traps for working on pillar 1 are in [AGENTS.md](AGENTS.md).
Pillar 1's own guide (scenes, verified facts, sources) is in [linux-free-software/README.md](linux-free-software/README.md).
