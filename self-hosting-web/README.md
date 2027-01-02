# Pillar 2: One day, your own corner of the web

A one-page scroll about self-hosting, in the style of [pillar 1](../linux-free-software/). Read [AGENTS.md](../AGENTS.md) first.

## The idea: one town, one phone call

The author's own brief is in [rawprompt.md](rawprompt.md). The reader is brand new to computers, not only to Linux.

The page is one small pixel-art town. The camera walks through it from night, through a storm, to a sunny morning. From step 8 to
step 12 it follows one phone call, which is a web request, from Sam outside a bookshop to the right room inside Anna's laptop.

| Step | Scene (function in `world.js`) | What it stands for |
|---|---|---|
| 0, 1 | `skyweb`, `home` | The World Wide Web: houses, phones, laptops and a company, joined by threads |
| 2 | `depot` | A cloud lifts off a building full of somebody else's computers |
| 3 | `depot`, `graph` | The building goes bad. Four branches: it breaks, loses files, is robbed, changes the rules (`data-bad`). Links to pillar 3 |
| 4 | `depot`, `PICS.web0`, `PICS.web1` | Two kinds of internet, side by side in a wide card: the need, before the how. It has no `step-4.webp`, because its pictures have their own stills |
| 5 | `counter` | A server is a café: ask, and something is brought |
| 6 | `home` | The front wall opens. Anna's old laptop works while Anna sleeps |
| 7 | `address` | Two signs: 1234 Maple Drive, and the IP address 203.0.113.7 |
| 8 | `friend`, `wires` | Sam asks for anna.example. The call leaves along the phone line |
| 9 | `office`, `trip` | DNS is the phone book. The number goes back to Sam, who then calls Anna. The book never passes the call on |
| 10 | `board` | The router is a switchboard. Port forwarding is one cable from extension 443 to the laptop |
| 11 | `hall` | A reverse proxy is a receptionist. Three buttons pick the room (`data-room`), and the answer goes back |
| 12 | `vault` | Along the way: HTTP can be overheard, HTTPS is scrambled, a certificate is an ID card for a name |
| 13 | `ways` | Home only, private line or public line (`data-way`). The private line is a green coat on the same wire, because a VPN uses the ordinary internet |
| 14 | `poles`, `rain` | The line breaks. Inside, everything still works |
| 15 | `cage` | Convenience is a soft chair in a cage. Freedom is a short climb, and you may stop on the first step |
| 16 | `signs` | Eleven names in three colours: packing, control, all in one |
| 17 | `plots` | A shared kitchen, a Docker box, a flat, a house (`data-pack`) |
| 18 | `keepers` | Remote control (Dockge) or caretaker (YunoHost). The scaffolding holds the seven jobs that Docker boxes leave to you; the same list is ticked off on YunoHost's wall |
| 19 | `pots` | Three boxes with a pot each, or one shared kitchen. An idea, not a measurement |
| 20 | `village` | Many homes, one web |

The first version followed a letter past a wall with gates and a doorman. It was replaced because a phone call covers every step
with one picture: number, phone book, extension, receptionist, private line, cut line.

Steps 3 and 4 stay inside scene 2. So in `world.js`, `u` and the `data-at` numbers of labels count two lower than the step from there on.
The `SCENE` list and the stills use the real step numbers.

Below the story: what to run, five basic steps with pictures, the names sorted (closed until you ask for them), short answers, and your next step: YunoHost's demo, places to get help and the next guide.

The helpers, the penguin and the camera were copied from pillar 1. Each pillar keeps its own `world.js`, so a fix in one may be needed in the other.
The method of the pixelcore skill was used for the art: walls in courses, light worked out per block, things that stand on something.

## Corrected on 2 January 2027

- A local number reaches the laptop, but the reverse proxy picks an app by name. The router must know the name:
  [YunoHost](https://doc.yunohost.org/en/admin/tutorials/domains/dns_local_network/).
- YunoHost starts with a certificate that it signed itself: [YunoHost](https://doc.yunohost.org/en/admin/get_started/install_on/regular_computer).
- Umbrel is a whole system and erases the disk you choose: [Umbrel](https://github.com/getumbrel/umbrel).
- IBM's 2014 test: almost no loss for processor and memory, but more for heavy disk and network use.
- People share torrent pieces while they download: [BitTorrent](https://www.bittorrent.org/beps/bep_0003.html).
- Some Home Assistant devices need their brand's cloud: [Home Assistant](https://www.home-assistant.io/faq/).

## Verified facts, checked 31 December 2026

- YunoHost needs 512 MB of memory and 16 GB of disk, and its installer erases the disk:
  [install guide](https://doc.yunohost.org/en/admin/get_started/install_on/regular_computer).
- YunoHost recommends Etcher for the stick. Its page opens at `https://yunohost.local` on most home networks, not all, and the first visit
  brings a certificate warning: [install guide](https://doc.yunohost.org/en/admin/get_started/install_on/regular_computer).
- YunoHost is a system based on Debian with about 700 apps (713 in its catalog on 2 January 2027), backups, one login, NGINX and Let's Encrypt:
  [what it is](https://github.com/YunoHost/doc/blob/main/docs/admin/02.what_is_yunohost/index.mdx).
- It offers free names under nohost.me, noho.st and ynh.fr, with dynamic DNS: [domains](https://doc.yunohost.org/en/admin/domains).
- Its apps get a database in a shared MySQL or PostgreSQL: [packaging](https://github.com/YunoHost/doc/blob/main/docs/dev/50.packaging/15.resources.mdx).
- Port forwarding, gates 80 and 443, and providers that block port 25:
  [port forwarding](https://doc.yunohost.org/en/admin/get_started/post_install/port_forwarding).
- The web name may fail inside your own network: [local network](https://github.com/YunoHost/doc/blob/main/docs/admin/45.tutorials/05.domains/dns_local_network.mdx).
- Let's Encrypt is free. Certificates last 90 days, falling to 45 by 2028:
  [FAQ](https://letsencrypt.org/docs/faq/), [announcement](https://letsencrypt.org/2025/12/02/from-90-to-45).
- Proxmox runs virtual machines (KVM) and LXC containers and is based on Debian:
  [features](https://www.proxmox.com/en/products/proxmox-virtual-environment/features).
- Incus runs system containers, app containers and virtual machines: [introduction](https://linuxcontainers.org/incus/introduction/).
- Podman has no daemon and can stand in for the `docker` command: [docs](https://docs.podman.io/en/latest/).
- CasaOS, Runtipi, Cosmos and Umbrel are built on Docker (Umbrel is a whole system), from their own repositories. CasaOS's newest release was v0.4.15, 19 December 2024.
- Containers cost very little speed: [IBM's tests, 2014](https://www.read.seas.harvard.edu/~kohler/class/cs260r-s19/containerperf14.pdf).

- Amazon's fault began at 11:49 PM on 19 October 2025 and ended at 3:01 PM the next day, Pacific time. It also hit Amazon.com:
  [Amazon](https://www.aboutamazon.com/news/aws/aws-service-disruptions-outage-update).
- Myspace lost 12 years of uploaded music in a server move: [BBC, 2019](https://www.bbc.com/news/technology-47610936).
- All 3 billion Yahoo accounts were hit in 2013. The theft may have included names, phone numbers and birth dates: [Engadget, 2017](https://www.engadget.com/2017/10/03/yahoo-2013-hack-three-billion).
- New uploads to Google Photos count toward a limit since 1 June 2021: [Google](https://blog.google/products/photos/storage-changes/).
  Google also says that it collects the content you upload: [privacy policy](https://policies.google.com/privacy).

- The browser first asks DNS for the address, then calls the server itself: [MDN](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works).
- A port is like a telephone extension: [TechTarget](https://www.techtarget.com/searchnetworking/definition/port).
- HTTPS hides what is said, not which site is visited, and a certificate proves control of a name, not honesty:
  [APNIC](https://blog.apnic.net/2018/05/22/understanding-the-limitations-of-https/).
- A VPN sends its scrambled traffic over the internet: [WireGuard](https://www.wireguard.com/).
  Tailscale can connect homes that can't open a port: [connection types](https://tailscale.com/kb/1257/connection-types).
- Containers share the core of the system, virtual machines don't: [Docker](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/).
- YunoHost brings a tool for each of the seven jobs, checked 31 December 2026. [Overview](https://github.com/YunoHost/doc/blob/main/docs/admin/02.what_is_yunohost/index.mdx)
  (backups, certificates, NGINX, fail2ban), [security](https://github.com/YunoHost/doc/blob/main/docs/admin/42.security.mdx) (automatic upgrades are an optional app),
  [DNS](https://github.com/YunoHost/doc/blob/main/docs/admin/05.get_started/40.post_install/20.dns_config.mdx) (it suggests the settings; with your own domain you may have to enter them),
  and a [scheduled check](https://github.com/YunoHost/yunohost/blob/HEAD/conf/yunohost/yunohost-diagnosis.timer).
- Cosmos has a reverse proxy, automatic HTTPS, backups, monitoring, updates and its own protection, SmartShield, instead of fail2ban:
  [its README](https://github.com/azukaar/Cosmos-Server#readme). We found nothing about setting up DNS for you, so the page says "most".
- YunoHost's apps share one system, without Docker, partly to stay light: [what it is](https://github.com/YunoHost/doc/blob/main/docs/admin/02.what_is_yunohost/index.mdx).
- Immich asks for 6 GB of memory, so it is a bad first app for an old computer: [requirements](https://docs.immich.app/install/requirements).
- The internet joined many independent networks, with no global control: [Internet Society](https://www.internetsociety.org/internet/history-internet/brief-history-internet/).

**Simplified on purpose:** some addresses contain letters (IPv6), the receptionist unscrambles the call before hearing the name, boxes can
share some parts, and home Wi-Fi traffic still passes the router.

**Goes out of date fastest:** the CasaOS release, the number of YunoHost apps, how long certificates last.

## The YunoHost preference

It is the author's opinion and is labelled so. The original note said that Docker is less efficient on weak hardware. The tests
show almost no loss of speed, so the page puts the cost where it is: several copies of the same parts, which use memory and disk.
We did not measure YunoHost against Docker.
