# So you want to switch to Linux? Welcome!

A one-page, visual, pudding.cool-style introduction to Linux for average computer users.

The goal: make the *shape* of the Linux world intuitive — where it came from, why there are so many
flavors, what you pick, and what changes on day one — without turning any computer-science concept
into a lecture. The [Arch Wiki](https://wiki.archlinux.org/) has all the information. Nobody has the
intuition. This page is the intuition.

## The idea: one world, one kernel

The page is a single tall pixel-art world. Scrolling moves a camera through it, and one kernel of corn
travels the whole way.

1. **Windows is the middle layer.** Hardware, operating system and apps as three slabs. The Windows slab
   slides out and a corn-yellow Linux slab slides in.
2. **Two rooms in the night sky.** Stallman (1983) fills a shaker of GNU seasoning. Torvalds (1991) makes
   the kernel. Both fall out of the sky and the seasoning lands on the kernel (1992).
3. **Planted in a PC.** The kernel drops into an open case on a hill and the computer boots.
4. **The tree.** It grows out of the case. Trunk height is to scale with lines of kernel code, 1991 to 2025.
   Then the foliage takes on its family colours: Debian, Red Hat, SUSE, Arch. Slackware, Gentoo and NixOS are
   separate shoots because they belong to no family. Buttons grow CachyOS, Bazzite and others from their real
   parent. Families never touch each other's leaves, because overlap reads as descent.
5. **The baskets.** Fruit falls into Cinnamon, KDE, GNOME and Xfce. Choosing one shows a real screenshot.
6. **The roots.** "Where's my C: drive?" The Linux file system is also a tree with a root, so it is drawn as
   the roots of this one. Choose what you are looking for and its burrow lights up.
7. **The popcorn bowl.** 100 kernels stand for 100 Windows games: about 90 pop, about 10 do not.
8. **Where do my apps come from?** Apps are gems. The mine holds raw code (code repositories), each distro's workshop cuts it
   into a package, and a shop sells it. One map (`gems`) shows five workshops, three shops and three PCs; the buttons (Mint,
   Ubuntu, Fedora) dim every other road (`LANES` and `SHOPS` in `world.js`). A gem in a case is a Flatpak or a Snap: it brings its
   own parts. Four close-ups then compare a native package, Flathub, Snap and a file from a website. There is no list of
   apps by source: it is too nuanced and changes too often.
   Later, "Fill your basket" shows one shop with the same milk on both shelves: the Software
   Manager has Flathub built in, and offers a menu when an app comes from both.
9. **You already know most of this.** Windows names next to Mint names. Then try it, your first evening and three surprises: USB stick, then Timeshift, updates, drivers and apps,
   then repositories, root and capital letters. Each has a small looping picture.
10. **A pretend terminal, common questions, and where to get help.** You tidy a messy Downloads folder. A file
   window beside the terminal shows each command happening, with its meaning and the Windows way to do the same
   job (`disk` and `CMD` in `world.js`, `#tells` in `index.html`). After the questions, "Linux has related systems" shows BSD, Linux and
   Hurd as three plots of one garden: BSD on a real Unix root, the other two linked only by a dotted line of ideas.

11. **Backups in red.** The red panel sits above the install steps. The Mac guide sorts Macs by chip, because that decides
   whether Linux runs at all. "Words you may overhear" shows start-up as a relay from GRUB to the desktop (`RELAY` in `world.js`).
12. **Teaser: your own corner of the web** (`#selfhost`). One paragraph, one picture and a button to
   [pillar 2](../self-hosting-web/), which now holds the self-hosting section. The picture is pillar 2's `web1.webp`.

13. **Why free software matters** comes after the reader has Linux. Four cards in the old recipe-card slot explain running,
   studying and changing, sharing copies, and sharing changes. Source code is a recipe; the GPL protects the freedoms when
   modified versions are shared. Six real cases (`.woes`) show proprietary software spying, breaking or being dropped, then
   Ruffle as the free software rescue. CrowdStrike is left out: free code would not clearly have helped. Four tiles split price
   from freedom. A compact note explains that Mint is mostly free software but is not FSF-endorsed as completely free, and that
   nonfree additions are usually proprietary. The section stays shorter than its old 733 words so the guide remains about switching.
14. **Swap your apps, one at a time** (`#kinds`). Apps you install are simple swaps. Services you sign in to need a server,
   which leads into self-hosting.
15. **Side trips**: the Mac guide, "Words you may overhear" and the cousins are popups (`dialog.side`), so they don't break the
   story. Any link to one opens it. Without JavaScript they sit at the end of the page.

16. **When something breaks** (`#fix`) sits between "Your first evening" and getting help. A shaft with four levels (`depths`) says
   that the deeper you change the system, the more can fall on you; Timeshift is the rope. Then five calm steps, a red warning
   about pasted commands, and answers by symptom. It is a disclosure, not a scare: it opens with "most days, things just work".
17. **Why not Omarchy?** is a popup (`#omarchy`), linked from the Linux Mint step. It keeps apart what is checked (how it works, the
   Docker flaw and its fix) and what a campaign says about people and money, which is always attributed to the campaign.

**Page order**, one line of thought: what Linux is, its story, choosing a version and desktop, worries (C: drive, games, apps,
names, surprises, terminal, questions), try it, when something breaks, why free software matters, swap your apps, self-hosting, side trips, your next step (`#help`: one thing to do today, then where to get help).

## Ideas backlog (add later, keep simple)

- **"Everything is a file"** one-liner moment for the file-system section.
- **No registry**: one line + one pixel icon vs. a tangled ball of yarn.
- **"You can't break it by clicking"**: reassurance section, myth-busting format.
- **Mini quiz**: "which distro suits you?" at the end (Mint for switchers, Fedora for current
  software, …). Only if it stays 3 questions.

Deliberately left out (too deep for this page): window managers vs desktop environments, Distrobox, stable vs
bleeding edge. Package managers, systemd and Wayland appear only in the optional section.

## Corrected on 2 January 2027

- Mint 27 has a new installer. Automated Installation erases the whole disk, and it doesn't resize partitions. Keeping Windows means Manual Partitioning.
  "Encrypt the system partition" works only with Automated Installation: [Mint's install guide](https://linuxmint-installation-guide.readthedocs.io/en/latest/install.html).
- Most of Mint 27's packages come from Ubuntu: [Mint](https://linuxmint.com/download_all.php). The gem map has a road for it.
- Start-up menu: Shift on BIOS, Esc on UEFI: [Ubuntu](https://wiki.ubuntu.com/RecoveryMode).
- Linux had 7.72% of desktop use in December 2026: [StatCounter](https://gs.statcounter.com/os-market-share/desktop/worldwide).
- Kernel 7.3 had 232 employers, with AMD, Intel and Google first: [LWN](https://lwn.net/Articles/1100241/).
- Wayland is a protocol. The desktop draws the windows: [Wayland](https://wayland.freedesktop.org/). Mint 27 still starts with X11.
- The first kernel license allowed sharing but not selling. The first BSD (1978) was a set of add-ons to Unix.
- **Goes out of date fastest:** Mint's installer, Superlight's name, desktop share, M3 support.

## Verified facts used (Dec 2026)

- GNU announced by Richard Stallman, Sept 1983; by ~1990 GNU had nearly everything except the kernel.
  Linux made GNU usable. ([gnu.org](https://www.gnu.org/gnu/linux-and-gnu.en.html))
- Torvalds announced Linux on Usenet, 25 Aug 1991; first release ~10,000 lines; freed under the GPL
  in 1992; Linux 1.0 in 1994. ([LWN](https://lwn.net/Articles/698042/))
- Distro families today: Ubuntu is Debian-based; Mint is Ubuntu-based; Fedora descends from Red Hat
  (1994); Arch (2002) is its own family. ([distro.watch](https://distro.watch/))
- Lineage: Ubuntu from Debian; Mint, Pop!_OS and Zorin OS from Ubuntu; Kali from Debian; Fedora from Red Hat
  Linux; Bazzite from Fedora; SteamOS 3, CachyOS and Manjaro from Arch. Slackware began in 1993 from SLS, which
  is long gone. The first SUSE releases were based on Slackware, but SUSE has been its own family since the 1990s.
- Kernel size: 10,239 lines (0.01, 1991), 176,250 (1.0, 1994), 5.9 million (2.6.0, 2003), 15 million
  (2011), 27.8 million (2020), 40 million (6.14, 2025). Counts include comments and blank lines.
  ([Tom's Hardware](https://www.tomshardware.com/software/linux/linux-kernel-source-expands-beyond-40-million-lines-it-has-doubled-in-size-in-a-decade),
  [The Register](https://www.theregister.co.uk/2020/01/06/linux_2020_kernel_systemd_code/))
- Gaming: about 90% of Windows games at least *launch* on Linux (ProtonDB reports, Oct 2025). Launching is
  not the same as playing well, so the page says "start".
  ([Tom's Hardware](https://www.tomshardware.com/software/linux/nearly-90-percent-of-windows-games-now-run-on-linux-latest-data-shows-as-windows-10-dies-gaming-on-linux-is-more-viable-than-ever))
- File system: no `C:`, one tree rooted at `/`; your files in `/home/you`; USB drives under `/media/you` on
  Mint and Ubuntu, `/run/media/you` on Fedora and Arch.

- Desktops: the four main ones are tabs. "Other" opens a wall of the 20 others on the
  [Arch Wiki list](https://wiki.archlinux.org/title/Desktop_environment). Data and credits are in `#wall` in
  `index.html`, pictures are in `assets/desktops/`. Fifteen come from Wikimedia Commons under free licences. The
  Cutefish, SonicDE, Orbitiny, PaperDE and theDesk ones come from the projects' own sites, which state no licence
  for the pictures.
- GNU and Linux: GNU was announced on 27 Sep 1983 and work began in Jan 1984. Linus had bash and gcc running on his
  kernel when he announced it (25 Aug 1991). The GPL applied from 1 Feb 1992 (v0.12 release notes); his first
  license banned charging money. Android uses the Linux kernel without GNU tools. Ubuntu 25.10 and 26.04 replaced
  GNU coreutils with a Rust rewrite, so the page says "many distros" use GNU's.
- Cousins: BSD descends from Unix code. FreeBSD code is in the PlayStation 3, 4 and 5 and in Apple's Darwin (macOS,
  iOS). Complete BSD systems are not FSF-endorsed as fully free; the FSF notes nonfree firmware and instructions for obtaining
  nonfree programs ([common-distros](https://www.gnu.org/distros/common-distros.html)). GNU began the Hurd in 1990; Debian
  GNU/Hurd exists but has never been an official Debian release.
- Macs (29 Dec 2026): macOS's XNU kernel combines Mach and BSD code. Fedora Asahi Remix supports M1 and M2, has initial
  M3 support, and does not support M4 or newer. It installs from macOS. T2 Macs (most Intel models from 2018 to 2020) need
  the [t2linux](https://wiki.t2linux.org/state/) kernel. Check [Asahi](https://asahilinux.org/fedora/) again before editing.
- Apple and BSD: [FreeBSD Foundation](https://freebsdfoundation.org/news-and-events/latest-news/apples-open-source-roots-the-bsd-heritage-behind-macos-and-ios/).
  macOS is not a FreeBSD descendant. NeXTSTEP (Mach plus BSD) is older, and Apple added some FreeBSD parts later.
- Proprietary software cases: Avast ([FTC 2024](https://www.ftc.gov/news-events/news/press-releases/2024/06/ftc-finalizes-order-avast-banning-it-selling-or-licensing-web-browsing-data-advertising-requiring-it)),
  Vizio (FTC 2017, 11 million TVs, a settlement), LG (owner's network log in 2013, Texas agreement in May 2026), SafeDisc and SecuROM discs on Windows 10 (PCWorld), The Crew (servers off
  31 March 2024, revived by fans on 15 September 2025), Flash (ended 31 December 2020, blocked from 12 January 2021), Club Penguin (closed 30 March 2017).
- The printer story: Stallman's own account in [The GNU Project](https://www.gnu.org/gnu/thegnuproject.html). Sources disagree
  on the printer model and give 1978 or 1980, so the page says "around 1980".
- Who pays: LWN counted 249 employers behind Linux 7.2 ([August 2026](https://lwn.net/Articles/1088776/)), led by Intel, Google and
  Red Hat, with Microsoft at 1.2% of changes.
- Epic's launcher and Fortnite have been in Linux beta since late 2026.
- The Software Manager has Flathub built in and hides unverified Flathub apps by default (its source code, December 2026).
- Free software (checked 30 Dec 2026): the four freedoms are to run the program as you wish, study and change it, redistribute
  copies, and distribute modified versions. Source access is a precondition for studying, changing and sharing modified versions.
  Free software can be commercial. ([definition](https://www.gnu.org/philosophy/free-sw.html))
- Free software and open source cover nearly the same programs but express different values. Only a minuscule fraction of open
  source software is nonfree; most nonfree licenses are not open source either. ([GNU on the distinction](https://www.gnu.org/philosophy/open-source-misses-the-point.html),
  [GNU on the overlap](https://www.gnu.org/philosophy/free-open-overlap.html))
- The GPL's sharing rule applies when you pass on a changed version, and it allows charging money
  ([text](https://www.gnu.org/licenses/gpl-3.0.txt), section 4).
- Fully free distros (checked 30 Dec 2026): FSF-endorsed systems include and propose exclusively free software, reject nonfree
  apps, drivers, firmware and documentation, and follow the [Free System Distribution Guidelines](https://www.gnu.org/distros/free-system-distribution-guidelines.html).
  The FSF compares these distros only by freedom, not quality or security. ([endorsed list](https://www.gnu.org/distros/free-distros.html))
- Mint is not FSF-endorsed as completely free. The FSF identifies nonfree binary blobs in its packaged kernel, nonfree programs
  in its repositories and proprietary codecs. ([FSF on Mint](https://www.gnu.org/distros/common-distros.html)) Mint's own FAQ says
  proprietary drivers are easy to install but not installed by default, and that the vast majority of components are free and open
  source. ([Mint FAQ](https://linuxmint.com/faq.php), checked 30 Dec 2026). The page therefore says "mostly free software", not
  that the whole distro or its foundation is entirely free.
- Ruffle describes itself as free and open source under MIT/Apache 2.0 ([ruffle.rs](https://ruffle.rs/)). Ardour uses GPLv2
  ([license](https://ardour.org/)) and offers source code for people who do not want or cannot pay for its pre-built versions
  ([download](https://ardour.org/download.html)). Both were checked on 30 Dec 2026.
- OpenAlternative included entries marked "Unknown" and "Other" license when checked on 30 Dec 2026, so the page tells readers
  to check each app's license rather than calling everything in the directory free software. ([directory](https://openalternative.co/)).
- The optional section and the gaming-distro answer draw on [wfh's guide on Lemmy](https://lemmy.world/post/17833151)
  (July 2024), reworded. Its NVIDIA and X11 advice is out of date and its list of distros to avoid is opinion, so both
  are left out.
- Apps: readiness by type of work comes from
  [Year of the Linux Desktop](https://yearofthelinuxdesktop.net/) (Dec 2026).
- [Flathub](https://flathub.org/en/statistics) had 3,878 desktop apps on 29 Dec 2026. Mint's Software Manager
  [hides unverified ones](https://www.omgubuntu.co.uk/2024/06/linux-mint-will-hide-unverified-flatpaks) by
  default, and Zoom, Slack and Chrome were unverified on that day.
- From the [Arch Wiki](https://wiki.archlinux.org/title/General_recommendations): root and users,
  repositories, rolling release, disk encryption and dual-boot traps. Left out as too deep: boot loaders,
  systemd, mirrors, window managers, the AUR.

### Added 31 December 2026

- Packages: "repository" is the word for both a store of source code and a server of finished packages
  ([Ubuntu](https://documentation.ubuntu.com/project/how-ubuntu-is-made/concepts/package-archive/)). Flatpak apps bring or share runtimes, work on any distro, and see
  only what they are granted ([Flatpak](https://docs.flatpak.org/en/latest/basic-concepts.html)). Anyone can run a Flatpak repository; Snap works with
  one store, run by Canonical, over a protocol that is not open, and Mint blocks it
  ([Mint user guide](https://linuxmint-user-guide.readthedocs.io/en/latest/snap.html)). Snaps are confined too ([Snapcraft](https://snapcraft.io/docs/explanation/security/snap-confinement/)).
  An AppImage is one app in one file ([AppImage](https://docs.appimage.org/introduction/concepts.html)).
- Shops: Ubuntu's App Center handles snaps and .deb packages, not Flatpaks ([OMG! Ubuntu](https://www.omgubuntu.co.uk/2026/03/ubuntu-app-center-deb-management), March 2026).
  Fedora offers Flathub once third-party software is switched on ([Fedora](https://fedoraproject.org/wiki/Changes/UnfilteredFlathub)). That page is from 2022, so check it on a current Fedora.
- Repairs: "Advanced options" in the start-up menu lists the installed kernels, left Shift (BIOS) or Esc (UEFI) shows the menu, and updates can bring regressions
  ([Mint user guide](https://linuxmint-user-guide.readthedocs.io/en/latest/mintupdate.html)). Compatibility mode ([Mint](https://linuxmint-installation-guide.readthedocs.io/en/latest/boot_options.html)).
  Windows can overwrite the boot order ([Mint](https://linuxmint-installation-guide.readthedocs.io/en/latest/multiboot.html)). Timeshift covers system files and restores from a live USB
  ([Timeshift](https://github.com/linuxmint/timeshift)). System Information replaced System Reports in Mint 22.3 ([Mint](https://www.linuxmint.com/rel_zena_whatsnew.php)).
  Mint now removes old kernels by itself ([August 2026](https://www.omgubuntu.co.uk/2026/08/linux-mint-deletes-old-kernels-automatically)), so the page says it "usually" keeps one.
- Linux had 7.72% of desktop use in [StatCounter](https://gs.statcounter.com/os-market-share/desktop/worldwide), December 2026.
- Omarchy: the default user was in the `docker` group, which gives root, until 4.0.1 on 25 August 2026
  ([finder's report](https://0xcc.io/posts/omarchy-root-creds/), [release notes](https://github.com/omacom/omarchy/releases/tag/v4.0.1)). The firewall finding is from
  [マリウス's review](https://xn--gckvb8fzb.com/a-word-on-omarchy/) of v3.0.2, which adds that v3.1.0 appears to fix it. "Everything happens via the keyboard" is from Omarchy's
  [manual](https://github.com/omacom/omarchy/blob/quattro/manual/08-navigation.md). The political points are [Stop Omarchy](https://stopomarchy.org/)'s; its cited posts were not checked one by one.
- infradragon's guide scores 27 distros. Mint: 5/5 for installing and for managing packages, 0/5 for how new its packages are. Its
  screenshots state no license, so the page links to them and keeps its own freely licensed ones.
- [The Linux Desktop Guide](https://thelinuxbook.com/) is "all rights reserved". Only ideas were used, in our own words.

- Added 31 December 2026: Cinnamon is the edition Mint suggests when you are unsure, and Etcher writes the .iso file to the stick:
  [editions](https://linuxmint-installation-guide.readthedocs.io/en/latest/choose.html), [the stick](https://linuxmint-installation-guide.readthedocs.io/en/latest/burn.html).
  The BitLocker recovery key is at [aka.ms/myrecoverykey](https://support.microsoft.com/en-us/windows/find-your-bitlocker-recovery-key-6b71ad27-0b89-ea08-f143-056f5ab347d6) if it was saved to a Microsoft account.

## How this page is built

- The mine, the shaft and the package close-ups follow the method of the [pixelcore](https://github.com/xikhar/pixelcore) skill: every surface has a material, a form and
  computed light (`STUFF` and `lamplit` in `world.js`). Its WebGL engine is not used, because this page has no dependencies.

- `index.html`: the words, layout and labels. `world.js`: all the art. `assets/`: desktop screenshots.
  No build step and no dependencies. Fonts are in `fonts/` with their licenses (SIL Open Font License). The page
  loads nothing from other sites. Outside links are only links.
- All words live in `index.html`, and `world.js` reads the desktops, distro notes and command meanings
  from there. Edit them once.
- Without JavaScript, the `html:not(.js)` rules lay out every scene as a still picture from `assets/still/` and show
  every hidden answer. Those pictures are screenshots of the canvas, so take new ones if a scene changes much.
  Anything that needs the script has the class `live`.
- Accessibility: each scene has a text description (`.sr`), the button in the menu pauses all motion, and focus is a
  dark line plus a yellow line so that it shows on every background.
- Every drawing is computed on a low-resolution `<canvas>` and shown at a whole-number scale. There are no
  sprite sheets.
- `u` in `world.js` is the step the reader is on (3.5 is halfway from step 3 to step 4). Each scene is a
  function of `u`. `SCENE` lists where the camera looks at each step.
- Phones: upright, the card sits under the picture. On its side, the card sits beside it. The same media query is in
  `index.html` and in `upright` in `world.js`, so change both. The menu is a native popover and works without script.
  On touch screens "Try it" offers to send the page to a PC, because nobody can make a USB stick on a phone.
- Sprites are painted when first drawn or while the browser is idle (`make`, `ready`). Draw them with `put`.
- `assets/share.jpg` is the preview picture for links. Its address and the canonical one in `<head>` point at GitHub
  Pages. Change both if the site moves.
- With reduced motion turned on, or motion paused, scenes switch step by step and nothing moves by itself.

## TODO

- [ ] A real Windows 11 screenshot. The hero uses a drawn stand-in because Windows is not freely licensed.
- [ ] Test on real phones.

## License

Copyright (C) 2026 quartztester

This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for more details.

You should have received a copy of the GNU General Public License along with this program. If not, see <https://www.gnu.org/licenses/>.
