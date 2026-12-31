# Pillar 3: Nonexistent privacy and the internet

A one-page scroll about being followed online, in the style of [pillar 1](../linux-free-software/). Read [AGENTS.md](../AGENTS.md) first.

## The idea: one evening's drive

The author's own brief is in [rawprompt.md](rawprompt.md): a glass house, a car, tags like AirTags, and Flock. The story joins them.
Sam, from pillar 2, has a secret: a baby is on the way. Sam goes online for one evening, as a drive from website to website. Strangers
put the secret together, sell it and use it. Then Sam repairs the car and comes home to the same glass house, now with curtains.

| Step | Scene (function in `world.js`) | What it stands for |
|---|---|---|
| 0 | `front` | The glass house at dusk: online, everybody can look in |
| 1 | `signpost` | The car is the browser, each website is a stop |
| 2 | `shop` | A stranger sticks a tag on the car: a third-party cookie |
| 3 | `crowd` | Three stops to pick (`data-stop`). Each adds tags and tells something else |
| 4 | `network` | One company with a camera at every stop sees the whole drive |
| 5 | `flock` | The same idea in a real street: number plate cameras. Sam's yellow car is not in this scene, a red one is |
| 6 | `scanner` | Without tags, dents and stickers still give the car away: a fingerprint |
| 7 | `diary` | The habits, pinned on a board, add up to the secret |
| 8 | `auction` | Ad auctions and data brokers |
| 9 | `wallet` | Use one: weak moments, personal prices, insurance (`data-ploy`) |
| 10 | `feed` | Use two: somebody sorts what Sam sees. Links to pillar 4 |
| 11 | `door` | "Nothing to hide": everybody closes the bathroom door |
| 12 | `garage`, `repaired` | Four repairs (`data-fix`) |
| 13 | `disguise` | Incognito, VPN and clearing cookies (`data-myth`) |
| 14 | `back` | The glass house with curtains. One pane is open, because Sam chose it |

Each step stands `GAP` pixels after the last. `ROAD` says where the car stands at each step and `tagsAt` how many tags it carries. The pipe
under the road (`under`) carries what the tags tell to the buildings of steps 7 to 10, and is dry after that.

Below the story: five jobs, what to swap, five questions (a threat model), short answers and links.

The helpers, the people, the sky and the camera were copied from pillar 2. A fix in one may be needed in the other.

## What each source gave the page

- [Privacy Guides](https://www.privacyguides.org/): the bathroom door, the five questions, browser settings. A non-profit without affiliate links.
- [Surveillance Self-Defense](https://ssd.eff.org/) (EFF): fingerprints, the security plan, safety with trackers.
- [awesome-privacy](https://github.com/pluja/awesome-privacy): "avoid this, use that", which became the swap section.
- [PrivacyTools](https://privacytools.io/): the incognito myth. **It sells some of its places**: several entries are marked "Ad", so the page says so and recommends nothing on its word alone.
- [DeFlock](https://deflock.org/): what number plate cameras record. Its pages need JavaScript, so read them in a browser.

## Verified facts, checked 31 December 2026

- Trackers, third-party cookies and ad auctions: dozens of advertisers get the bid request, in milliseconds, and the losers still receive the data:
  [EFF, 2019](https://www.eff.org/wp/behind-the-one-way-mirror).
- Five trackers on an average site, Google's in 67.9% of measured web traffic: [Ghostery](https://www.ghostery.com/whotracksme). It sells a blocker, and gives no date.
- Firefox keeps cookies apart by default, Chrome doesn't block third-party cookies by default: [MDN](https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Third-party_cookies).
- Fingerprints: [EFF](https://ssd.eff.org/module/what-fingerprinting).
- BetterHelp: $7.8 million, final order July 2023: [FTC](https://www.ftc.gov/news-events/news/press-releases/2023/07/ftc-gives-final-approval-order-banning-betterhelp-sharing-sensitive-health-data-advertising).
- The data broker with "more than 17 billion signals from around a billion mobile devices daily" is Gravy Analytics:
  [FTC, December 2024](https://www.ftc.gov/news-events/news/press-releases/2024/12/ftc-takes-action-against-gravy-analytics-venntel-unlawfully-selling-location-data-tracking-consumers).
- Personal prices: first staff findings. The baby thermometer is the FTC's hypothetical example, and two of five commissioners objected to the release:
  [FTC, January 2025](https://www.ftc.gov/news-events/news/press-releases/2025/01/ftc-surveillance-pricing-study-indicates-wide-range-personal-data-used-set-individualized-consumer).
- General Motors: [FTC, January 2025](https://www.ftc.gov/news-events/news/press-releases/2025/01/ftc-takes-action-against-general-motors-sharing-drivers-precise-location-driving-behavior-data).
- What number plate cameras record: [DeFlock](https://deflock.org/what-is-an-alpr). Flock's side: [Flock](https://www.flocksafety.com/products/license-plate-readers).
- The officer in Kentucky: 2,048 searches, charged in August 2026, no verdict known. We don't name the officer:
  [CNN, on CP24](https://www.cp24.com/news/world/2026/08/26/police-officer-arrested-after-tracking-ex-girlfriend-on-flock-camera-system-over-2000-times-authorities-say/).
- The experiment on X: 1,256 people, ten days, about two points on a scale of 100: [Science, 2025](https://arxiv.org/abs/2411.14652).
- Political ads fitted to the viewer worked better in one test and much less so in another: [PNAS, 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10288628).
- uBlock Origin left the Chrome Web Store on 31 August 2026 and advises against a second blocker: [uBlock Origin](https://github.com/gorhill/uBlock).
- [Privacy Badger](https://privacybadger.org/) works in Chrome. [Incognito's limits](https://support.google.com/chrome/answer/9845881). [VPN limits](https://www.privacyguides.org/en/basics/vpn-overview/).
- Phone menus: [Android](https://support.google.com/accounts/answer/6179507), [iPhone](https://support.apple.com/en-us/102420).
- Global Privacy Control in Firefox and in California: [GPC](https://globalprivacycontrol.org/).
- Removing a tracker can alert an abuser: [Tech Safety](https://www.techsafety.org/spyware-and-stalkerware-phone-surveillance), [EFF](https://ssd.eff.org/module/how-to-detect-bluetooth-trackers). Keep the red box.

**Simplified on purpose:** trackers also use invisible pictures and scripts, not only cookies. The number of tags in the pictures is not a count.

**Goes out of date fastest:** Chrome's cookie rules, where uBlock Origin is available, Ghostery's numbers, the case in Kentucky, phone menus.

**Left out:** the number of cameras on DeFlock's map (its counter did not load for us), Cambridge Analytica and Life360 (not checked against a primary source).
