# So you want to switch to Linux? Welcome!

A one-page, visual, pudding.cool-style introduction to Linux for average computer users.

The goal: make the *shape* of the Linux world intuitive — where it came from, why there are so many
flavors, what you pick, and what changes on day one — without turning any computer-science concept
into a lecture. The [Arch Wiki](https://wiki.archlinux.org/) has all the information. Nobody has the
intuition. This page is the intuition.

## The core metaphor (scroll order)

1. **Two founders.** Richard Stallman announces the GNU Project (1983): he builds every tool an
   operating system needs except one — the kernel. Linus Torvalds, a student in Finland (1991),
   writes the missing kernel: *"just a hobby, won't be big and professional like gnu."*
   → Visual: **a kernel of corn** (Linux) **and a shaker of popcorn seasoning** (GNU utilities).
2. **Into the PC.** The kernel + the GNU tools combine — that's a complete operating system.
   → Visual: corn and seasoning pour into a pixel PC; the screen boots.
3. **It grows.** One kernel + one toolset, watered by decades of volunteers, grows into a tree.
   → Visual: the seed inside the PC sprouts and grows; each **branch is a distro family**
   (Debian → Ubuntu → Mint, Red Hat → Fedora, Arch, SUSE, …).
4. **Pick your fruit.** The distro is the tree; the **desktop** is the basket you catch the fruit in.
   → Visual: fruit falls from the tree into **baskets = desktop environments**
   (GNOME, KDE Plasma, Cinnamon, Xfce).
5. **"Where's my C drive?"** The one screen that panics every Windows switcher on day one: the
   file system. A side-by-side map of `C:\Users\you` vs `/home/you` fixes it in 30 seconds.
6. **"But my apps and games?"** Software Center instead of downloading `.exe` files; Steam +
   Proton runs ~106k of Steam's ~118k games. Honest caveat: some anti-cheat games don't work.
7. **Nothing happens until you say so.** Try it from a USB stick without installing anything.

## Ideas backlog (add later, keep simple)

- **Layer cake diagram**: hardware → kernel → GNU tools → desktop → *you*. One figure, kills the
  "what even is an OS" confusion before the story starts.
- **"Everything is a file"** one-liner moment for the file-system section.
- **No registry**: one line + one pixel icon vs. a tangled ball of yarn.
- **Live USB demo moment**: pixel USB stick that "boots" the desktop without touching the PC.
- **Real screenshots** (planned): Windows 11 desktop → GNOME 51 → KDE Plasma 6 → Cinnamon
  (Linux Mint). Place as `assets/*.png`. Use Wikimedia Commons files (check licenses) or take your own.
- **Terminal de-mystification**: type `ls`, see your files. One tiny interactive moment.
- **"You can't break it by clicking"**: reassurance section, myth-busting format.
- **Mini quiz**: "which distro suits you?" at the end (Mint for switchers, Fedora for current
  software, …). Only if it stays 3 questions.

Deliberately left out (too deep for this page): package managers by name, init systems, window
managers vs desktop environments, Wayland/X11, rolling vs fixed releases (maybe one line on the Arch
branch), licenses/GPL (one line in the footnotes only).

## Verified facts used (Dec 2026)

- GNU announced by Richard Stallman, Sept 1983; by ~1990 GNU had nearly everything except the kernel.
  Linux made GNU usable. ([gnu.org](https://www.gnu.org/gnu/linux-and-gnu.en.html))
- Torvalds announced Linux on Usenet, 25 Aug 1991; first release ~10,000 lines; freed under the GPL
  in 1992; Linux 1.0 in 1994. ([LWN](https://lwn.net/Articles/698042/))
- Distro families today: Ubuntu is Debian-based; Mint is Ubuntu-based; Fedora descends from Red Hat
  (1994); Arch (2002) is its own family. ([distro.watch](https://distro.watch/))
- Desktop environments: GNOME (Ubuntu, Fedora), KDE Plasma (most common default across distros),
  Cinnamon (built by the Mint team, closest to the Windows panel+menu), Xfce (light, old PCs).
- Gaming: Proton makes roughly **106,000 of Steam's ~118,000 games** playable on Linux
  ([ProtonDB via VoxBooster](https://voxbooster.com/blog/linux-gaming-statistics-2026)); Steam's
  Nov 2026 survey puts Linux at **4.19%** of gamers, after a record 5.33% in Mar 2026
  ([Phoronix](https://www.phoronix.com/news/Steam-Survey-November-2026)). Main failures: anti-cheat
  online games (Call of Duty, Apex Legends, PUBG).
- File system: no `C:` — one tree rooted at `/`; your files in `/home/you`; Windows drives appear
  under `/run/media/...`; apps come from the Software Center, not `C:\Program Files`.

## How this page is built

- `index.html` — the whole site. No build step, no dependencies (pixel fonts from Google Fonts).
- Scroll-driven scenes on `<canvas>`: logical 320×200, integer-scaled with
  `image-rendering: pixelated`, one shared palette — the same laws a pixelcore frame obeys.
- **Pixelcore plan**: rebuild each scene (kernel + seasoning, booting PC, the tree, the baskets) as
  pixelcore stills/loops, export with `shot.mjs` / `record.mjs` at exact pixel scale, and drop the
  images into the same scroll slots. The HTML scroll machinery stays; only the art gets richer.

## TODO

- [ ] Real screenshots: Windows 11 desktop, GNOME, KDE Plasma, Cinnamon (license-safe sources).
- [ ] Pixelcore-rendered versions of the four canvas scenes.
- [ ] Proofread tone: friendly, zero jargon, no scolding.
- [ ] Mobile pass (sticky scenes + label positions).
