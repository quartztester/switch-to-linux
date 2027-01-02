# Guide for agents

Plain, pixel-art, one-page-scroll guides for people who know nothing about operating systems.
The repository holds several pillars; see [README.md](README.md). Pillar 1, `linux-free-software/`, is the live introduction
to Linux for Windows users. Live at https://quartztester.github.io/switch-to-linux/ (the root is a hub page; pillar 1 is at
`/linux-free-software/`).

The rules below apply to every pillar. Paths are given relative to a pillar folder unless they start at the repository root.
For pillar 1 also read [linux-free-software/README.md](linux-free-software/README.md). It explains each scene, lists the
checked facts with their sources, and records what was left out and why.

## Run it

```sh
python -m http.server 8124 --bind 127.0.0.1
```

Run it from the repository root. Then open http://127.0.0.1:8124/linux-free-software/ (the hub is at http://127.0.0.1:8124/). There is no build step, no dependency and no package manager. Keep it that way.

**Pushing to `main` publishes the site.** GitHub Pages serves `main` from the root folder. Work on a branch, and push only when
the owner asks.

## Where things are

| Path | What it holds |
|---|---|
| `index.html` (root) | The hub page: links to the pillars, no JavaScript |
| `assets/` (root) | One picture per card on the hub: 16 frames of 240 x 150 side by side, taken from the guide's opening scene every 250 ms at a 1366 x 768 window (1366 x 530 for pillar 4, so the whole planet fits). Lossless WebP. Take new ones when an opening scene changes |
| `sitemap.xml` (root) | The finished pages, for search engines |
| `README.md` (root) | The pillar list and the layout of the repository |
| `fonts/` | Local fonts and their licenses, shared by every pillar (`../fonts/` from a pillar page) |
| `<pillar>/index.html` | Every word, the layout and all CSS of that pillar |
| `<pillar>/world.js` | All the art and interaction of that pillar, drawn in code on `<canvas>` |
| `<pillar>/assets/still/` | The pictures shown when JavaScript is off |
| `<pillar>/assets/steps/` | Pictures for the steps and cards below the story, cropped from that pillar's stills |
| `<pillar>/assets/` | Other pictures of that pillar, credited in its `index.html` |

Pillar 1 is `linux-free-software/`, pillar 2 is `self-hosting-web/`, pillar 3 is `privacy-internet/` and pillar 4 is `fediverse/`. Each has a scene guide in its `README.md`.

## Decisions the owner has made

- **Assume no knowledge.** Explain every term the first time, in plain words, with a Windows comparison where one helps.
- **Keep one flowing story:** what Linux is, its history, worries, trying it, why free software matters, swapping apps,
  self-hosting. Put side topics in a popup (`dialog.side`), not in the middle.
- **Keep free software guidance concise and tied to switching.** Replace repeated explanations rather than adding parallel ones,
  and link to primary sources for detail. Mint is mostly free software but not FSF-endorsed as completely free; nonfree additions
  are okay when readers understand the distinction.
- **Packages are gems:** mine, workshop, shop, you. Use those words, and draw a Flatpak or Snap as a gem in a case.
- **We advise against Omarchy.** Reasons stay in its popup. Attribute claims about people to whoever makes them.
- **Say that things can break,** calmly, and after saying that they mostly work.
- **Use the pixelcore skill's method for graphics.** Its engine stays out of the page.
- **Pillar 2 follows one phone call through one town.** A server is a café, an IP address a street address in numbers, DNS a phone book,
  the router a switchboard, a port an extension, a reverse proxy a receptionist, HTTPS a scrambled call, a VPN a private line, an app's helper programs a kitchen.
  Keep those pictures and don't mix in others. One picture means one thing: the café is only ever the server, so Sam sits outside a bookshop. Its reader is brand new to computers. The author prefers YunoHost; say that it is their
  opinion, and be fair to Docker.
- **Pillar 3 follows one evening's drive.** It is a map seen from above, unlike pillars 1 and 2. The car is the browser, every building a website with its page on the roof, a tracker a tag stuck on the car, a tracking company a stranger in a coat,
  a fingerprint dents and stickers, the profile a diary, a VPN a tunnel, and privacy curtains in a glass house. Flock's cameras are the same idea in a real street;
  never say that Flock and web trackers are connected. Call the FTC cases settlements, and say "can" where the evidence is mixed.
  Sam never searches for the secret; companies guess it. Every real case links to its source in the text.
- **Pillar 4 is a flight through space.** Scrolling moves nearer and farther. A solar system is one kind of activity, a planet a server (instance), its building the software,
  a person an account, and a ship the client. The big worn planets are the big platforms, each in its own dirty color and sized by its number of people. Several names can do the same job, such as Lemmy and PieFed. There is no head office and no center. Don't use houses here. The start is nearly empty, and each step reveals one new thing.
- **Text is Atkinson Hyperlegible Next.** One file holds the weights from 400 to 700, for Latin letters. Only the pixel font, Jersey 10, and the lettering drawn in the pictures are different.
- **Every guide ends with "Your next step":** one small thing to do today, then places to get help, then the next guide. Nothing comes after it but the footer.
- **Below the story, steps have pictures from the story.** Don't add rows of plain boxes. Put side questions in "Good to know".
- **Mac stays in its popup.** Outside it, only short pointers.
- **No app search and no list of where each app comes from.** Both existed and were removed. The answer varies too much by app.
- **The distro tree must be true.** A branch means descent. Arch does not come from openSUSE. Slackware, Gentoo and NixOS stand alone.
- **Backups are red and prominent.** So are the proprietary tiles, because they must read as negative.
- **Load nothing from other sites.** Fonts, scripts and pictures are local. Outside links are fine.
- **It must work without JavaScript, by keyboard and on a phone.**

## Required for every page

The owner requires all three, for new pages and for every change to an old one. A page is not done until it passes.

**1. Accessible: WCAG 2.2, level AA.** axe finds only part of the problems, so also check by hand:

- A focused control is never hidden under the menu bar, going forwards with Tab and backwards with Shift+Tab (2.4.11).
- Everything you can press is at least 24 by 24 pixels, except links inside a sentence (2.5.8).
- Focus is easy to see on every background. `clip-path` cuts off outlines, so draw them inside the shape (2.4.7).
- Text keeps a contrast of 4.5 to 1, also over the canvas, which axe can't measure (1.4.3).
- Nothing is cut off or scrolls sideways at 320 pixels wide, at 200% zoom, or with wider text spacing (1.4.4, 1.4.10, 1.4.12).
- Moving art has a pause button, and nothing flashes more than three times a second (2.2.2, 2.3.1).
- Whatever a picture tells is also in the text or its description. Colour is never the only sign (1.1.1, 1.4.1).
- One `h1`, headings in order, `lang` set, and a skip link when there is a menu.

**2. Findable: SEO.**

- A unique `<title>` and description in the words a beginner would search for.
- A canonical address, Open Graph tags and a 1200 x 630 share picture.
- Every word is in the HTML, not only drawn by the script.
- Link the page from the hub and from a related pillar, and add it to `sitemap.xml`.
- A page that isn't finished gets `noindex` and stays out of the sitemap.

**3. Fast: Google PageSpeed.** The goal is 100 in every category, on phones and computers. Below 95 for speed on a phone is a bug. Test locally with Lighthouse, and again at
[PageSpeed Insights](https://pagespeed.web.dev/) after publishing. Preload only the fonts seen first, give pictures a width and height,
load pictures below the fold lazily, and draw art only when it is near the screen.

## Writing

- Use short sentences and everyday words. Be friendly, and never mock Windows users.
- Check every fact against a primary source before you write it, then add it to "Verified facts" in the README with the date.
- Facts that go out of date fastest: Linux Mint's version, Mac chip support, game anti-cheat, Epic and Fortnite on Linux,
  the number of apps on Flathub, and the kernel's size.
- Link every project you name to its own website, or to its GitHub page if it has none. Link the first mention in each section,
  popup and picker panel. Names inside buttons and headings stay plain, so link them in the text beside or below.
- Do not copy text or pictures without a license that allows it. Credit pictures in `index.html`.

### Required skills for text changes

Before you change the words or the order of any page, load both skills. If one is missing, read it, then install it.

1. [editor](https://github.com/danicat/speedgrapher/blob/HEAD/skills/editor/SKILL.md) first, for the order and flow of scenes:
   `npx skills add danicat/speedgrapher --skill editor -a claude-code -g`
2. [reader-expectations-prose](https://github.com/quarto-dev/q2/blob/HEAD/.claude/skills/reader-expectations-prose/SKILL.md) second, for
   the wording: `npx skills add quarto-dev/q2 --skill reader-expectations-prose -a claude-code -g`

Change `-a` if you are not Claude Code. This file wins if a skill disagrees with it. Fixing a typo or a dead link needs neither.

## Traps in the code

- `world.js` is one classic script, so all top-level names share one scope. Search for a name before you add it.
- Story steps are counted by position. `SCENE` in `world.js` and `data-at` on labels use those numbers. Adding a `.step` in
  the middle shifts everything after it. In pillar 2, labels after step 4 count two lower; its README says why.
- Pictures are functions in `PICS`, drawn by `<canvas data-pic="name">`. Small icons are in `SIGN`, used by `data-sign`.
- Each `data-pic` canvas has a `<noscript>` image beside it with the same description. Change both descriptions together.
- The pixel font has capitals, digits and a few symbols. It has no apostrophe. Characters it lacks are skipped silently.
- `calm.matches` is true when motion is reduced or paused. Every animation needs a still state that makes sense on its own.
- `snap()` sizes canvases to whole pixels. Sections that size their own canvases are listed in its skip rule.
- `world.js` starts after the browser has shown the words, and `await breathe()` cuts its start into short tasks. Put one before any new slow part. Inside a frame, `ready()` paints for a few milliseconds and goes on in the next one.
- Get a canvas context with `pen(c)`. Measure the page first and change it afterwards: doing both in turn inside a loop makes the page slow.
- `AIR` in each `world.js` holds how much room the picture of a step needs on a phone. A card that is too tall starts below that room and scrolls up over the picture. After moving a scene, check its number at 390 x 664 and 320 x 568.
- `BOX` (not in the Fediverse guide) holds the size of a scene's subject. On a phone the camera moves closer until the subject fills the room above the card. After changing a scene, look at it on a phone screen: the subject must be large, its signs readable, and nothing important under the menu or the card. Press each button in the card and look again.
- On phones, the answers behind a card's buttons share one grid cell, so the card keeps its height and never slides over the picture.
  The longest answer sets that height: keep answers about equally long, and look at the picture at 390 x 664.
- The menu bar is fixed, so a page-overflow check misses it. Look at it at 360 pixels wide.
- The phone layout query is in `index.html` and in `upright` in `world.js`. Change both.
- Anything that needs the script has the class `live`.

### When you change a drawing

Save a new still, or readers without JavaScript see the old one. Turn on reduced motion, scroll to the picture, and run this in
the browser console:

```js
document.querySelector('canvas[data-pic="gems"]').toDataURL()
```

Save the result as lossless WebP at the same size in `assets/still/`. The `step-N.webp` files are screenshots of the story scenes
with the card, menu and labels' animation out of the way. If the opening scene changes, make a new `assets/share.jpg` (1200 x 630) too.

## Before you say it is done

There is no test suite in this repository. Check these in a real browser:

- [ ] `node --check world.js` passes and the console shows no errors.
- [ ] Nothing scrolls sideways at 320, 390, 768, 1366 and 1920 pixels wide, or on a phone turned sideways.
- [ ] Everything under "Required for every page" holds.
- [ ] Tab reaches every control, focus is visible, and Escape closes the popups.
- [ ] axe reports no violations, including with each popup open. Wait for colour fades to finish first.
- [ ] With JavaScript off, every section still shows its words and pictures.
- [ ] With reduced motion on, nothing moves by itself.
- [ ] The network panel shows no requests to other sites, and no link inside the page is dead.
- [ ] Lighthouse: 100 in every category. Take the middle of several runs, because speed varies, and serve the files compressed, as GitHub Pages does. Look at the last screenshot in the report: a script that failed to start also scores 100.
- [ ] You looked at screenshots at desktop and phone size. Passing checks do not prove that a picture reads well.

Some sites, such as DistroWatch, gnu.org and the FTC, refuse automated requests. A 403 from them does not prove that a link is broken.
Ask a person to click it.

## Useful skills

All optional, unlike the two under "Required skills for text changes". Read a skill before you install it, because it can tell an agent to run commands. Install into your home folder
(`--global`) where you can. If a skill installs into the project, do not commit its files.

| Skill | Use it for | Install |
|---|---|---|
| [playwright-cli](https://github.com/microsoft/playwright-cli) | Screenshots and every browser check above. Start with this one | `npm install -g @playwright/cli@latest`, then `playwright-cli install --skills --global` |
| [web-quality-skills](https://github.com/addyosmani/web-quality-skills) | Accessibility, speed and SEO audits | `npx skills add addyosmani/web-quality-skills --global` |
| [impeccable](https://github.com/pbakaus/impeccable) | Phone layout, clearer wording and visual polish | `npx impeccable install` (asks questions, and installs into the project) |
| [humanizer](https://github.com/blader/humanizer) | Removing stiff, machine-like phrasing | `npx skills add blader/humanizer --global` |
| [ponytail](https://github.com/DietrichGebert/ponytail) | Keeping changes small in a project with no dependencies | In Claude Code: `/plugin marketplace add DietrichGebert/ponytail`, then `/plugin install ponytail@ponytail` |

If a design skill disagrees with this file, this file wins. The pixel art, the two fonts and the colours are deliberate.
