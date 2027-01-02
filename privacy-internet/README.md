# Pillar 3: Nonexistent Privacy and the Internet

A one-page scroll about being followed online, told on a map seen from above. Pillars 1 and 2 are drawn from the side. Read [AGENTS.md](../AGENTS.md) first.

## The idea: one evening's drive

The author's own brief is in [rawprompt.md](rawprompt.md): a glass house, a car, tags like AirTags, and Flock. The story joins them.
Sam, from pillar 2, has a secret: a baby is on the way. **Sam never types it.** Strangers work it out from ordinary things, such as lotion and
"why am I so tired", then sell it and use it. That guess is the frightening part, so don't let Sam search for baby things. In the end Sam
repairs the car and comes home to the same glass house, now with curtains.

**Every building is a website** and carries its own page on the roof, because readers did not see that a shop stood for a website.
Step 1 says it in words. Keep the "On your screen" boxes: they tie the picture to what a reader has seen.

| Step | Scene (function in `world.js`) | What it stands for |
|---|---|---|
| 0 | `home` | The glass house at dusk: online, everybody can look in |
| 1 | `site` | The car is the browser, each building a website |
| 2 | `site`, `crowd` | A stranger sticks a tag on the car: a third-party cookie |
| 3 | `site`, `crowd` | Four websites side by side to pick (`data-stop`). Keep them close, so the camera hardly moves |
| 4 | `tower`, `camera`, `giant` | One company with a camera at every website sees the whole map |
| 5 | `flock` | The same idea in a real street: number plate cameras. No watchers here, because Flock and web trackers are not connected |
| 6 | `gateFront` | Without tags, dents and stickers still give the car away: a fingerprint |
| 7 | `overlay`, `GUESS` | The diary: notes on the map add up to a secret. Five real cases (`data-guess`) |
| 8 | `auction` | Ad auctions and data brokers |
| 9 | `wallet` | Use one: weak moments, personal prices, insurance (`data-ploy`) |
| 10 | `feed` | Use two: somebody sorts what Sam sees. Links to pillar 4 |
| 11 | `door` | "Nothing to hide": everybody closes the bathroom door |
| 12 | `garage`, `repaired` | Four repairs (`data-fix`) |
| 13 | `disguise`, `tunnel` | Incognito, clearing cookies and VPN (`data-myth`): Sam is still tracked |
| 14 | `home` | The glass house with curtains. One pane is open, because Sam chose it |

The town is measured in blocks of `G` pixels: x runs down to the right, y down to the left. `ROUTE` is the drive, `ODO` how far the car is at each
step, `SCENE` where the camera looks. Steps 4 and 7 pull back to the whole town. Buildings stand behind their street, so they never hide the car.
The dark (`SKY`, `--dread`), the eyes between the houses and the watchers (`pack`) grow until step 11 and are gone by step 14.
The owner prefers the plain purple watchers (`coat`). Don't redraw them.

Below the story: five jobs with pictures, what to swap, short answers (the five questions of a threat model are the first one), Tor and I2P for the curious (`detour`, `data-route`), and your next step: Firefox, places to get help and the next guide.

The first version of this page was drawn from the side. It is in the git history, in commit `c906c17`.

The stills are WebP at quality 82, not lossless: the soft dark edges make lossless files five times as big.

The helpers and the people were copied from pillar 2. A fix in one may be needed in the other.

## What each source gave the page

- [Privacy Guides](https://www.privacyguides.org/): the bathroom door, the five questions, browser settings. A non-profit without affiliate links.
- [Surveillance Self-Defense](https://ssd.eff.org/) (EFF): fingerprints, the security plan, safety with trackers.
- [awesome-privacy](https://github.com/pluja/awesome-privacy): "avoid this, use that", which became the swap section.
- [PrivacyTools](https://privacytools.io/): the incognito myth. **It sells some of its places**: several entries are marked "Ad", so the page says so and recommends nothing on its word alone.
- [DeFlock](https://deflock.org/): what number plate cameras record. Its pages need JavaScript, so read them in a browser.

## Corrected on 2 January 2027

- A cookie is only a number. Unlike an AirTag it sends nothing, and only the company that set it can read it, where it has a tracker. The story says so.
- Besides California and Colorado, about ten US states make companies respect Global Privacy Control:
  [Foster Garvey](https://www.foster.com/newsroom/legal-alerts/global-privacy-controls-preparing-for-the-next-wave-of-enforcement/).
- iPhone location is under Location Services, and Tracking is a separate switch: [Apple](https://support.apple.com/en-us/102647).
- Firefox's settings were redesigned in 2026. Strict is under Enhanced Tracking Protection. Not yet tried in a real Firefox.
- Political ads: fitted ads won in one test and not in the other: [PNAS, 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10288628).
- The Kentucky officer: we could not open a report of a plea, so the page only says that a charge is not a conviction.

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
- [Privacy Badger](https://privacybadger.org/) works in Chrome. [Incognito's limits](https://support.google.com/chrome/answer/95464). [VPN limits](https://www.privacyguides.org/en/basics/vpn-overview/).
- Phone menus: [Android](https://support.google.com/accounts/answer/6179507), [iPhone](https://support.apple.com/en-us/102420).
- Target: about 25 products, lotion without perfume, the father and the coupons: [The New York Times, 2012](https://www.nytimes.com/2012/02/19/magazine/shopping-habits.html).
  One employee told the story of the father, and Target answered that "almost all" of the statements contained inaccurate information.
  [KDnuggets](https://www.kdnuggets.com/2014/05/target-predict-teen-pregnancy-inside-story.html) doubts that the computer had guessed it. Keep that doubt on the page.
- Flo shared the fact of a pregnancy with Facebook, Google and others: a settlement with the [FTC, 2021](https://www.ftc.gov/news-events/news/press-releases/2021/01/developer-popular-womens-fertility-tracking-app-settles-ftc-allegations-it-misled-consumers-about).
  A jury found Meta liable in August 2025 ([Burr & Forman](https://www.burr.com/newsroom/articles/jury-found-meta-liable-in-flo-privacy-case-what-to-do-if-your-website-or-app-collects-user-health-data)) and the judge let it stand in September
  ([CIPAWorld](https://cipaworld.com/2025/09/22/verdict-intact-metas-post-trial-attempts-to-avoid-liability-in-massive-cipa-ruling-fall-flat-as-court-refuses-to-decertify-class-and-set-aside-jury-finding/)). We found no final judgment.
- Ads to visitors of 600 Planned Parenthood clinics: a claim by [Senator Wyden's office, 2024](https://www.wyden.senate.gov/news/press-releases/wyden-reveals-phone-data-used-to-target-abortion-misinformation-at-visitors-to-hundreds-of-reproductive-health-clinics).
- Eleven data brokers willing to sell mental health data: [Duke University](https://techpolicy.sanford.duke.edu/data-brokers-and-the-sale-of-americans-mental-health-data/).
- 88% is for telling one gay man from one straight man, not for finding gay men in a crowd: [PNAS, 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3625324/).
- Grindr's fine of 65 million Norwegian kroner, upheld on appeal in October 2025: [Norwegian Consumer Council](https://www.forbrukerradet.no/news-in-english/grindr-loses-appeal/).
- Tracking after cookies are deleted: [EFF](https://coveryourtracks.eff.org/about), [Texas A&M, 2025](https://engineering.tamu.edu/news/2025/06/websites-are-tracking-you-via-browser-fingerprinting.html).
- Firefox's fingerprint protection works in Strict mode and private windows: [Mozilla, November 2025](https://www.firefox.com/en-US/blog/fingerprinting-protections/).
- Tor: [what each of the three computers knows](https://www.privacyguides.org/en/advanced/tor-overview/), [logging in](https://support.torproject.org/faq/staying-anonymous/),
  [watching both ends](https://support.torproject.org/about-tor/security/attacks-on-onion-routing/). On Tor with a VPN, the [Tor Project](https://support.torproject.org/tor-browser/general/vpn-with-tor/) and
  [Privacy Guides](https://www.privacyguides.org/en/tor/) disagree, and the page says so.
- I2P: [not for ordinary websites, everybody carries traffic](https://i2p.net/en/docs/overview/faq/), [little studied](https://i2p.net/en/docs/overview/threat-model/).
- drip keeps data on the phone, by its own account: [drip](https://dripapp.org/faq.html).
- Global Privacy Control in Firefox and in California: [GPC](https://globalprivacycontrol.org/).
- Removing a tracker can alert an abuser: [Tech Safety](https://www.techsafety.org/spyware-and-stalkerware-phone-surveillance), [EFF](https://ssd.eff.org/module/how-to-detect-bluetooth-trackers). Keep the red box.

**Simplified on purpose:** trackers also use invisible pictures and scripts, not only cookies. The number of tags in the pictures is not a count.

**Goes out of date fastest:** Chrome's cookie rules, where uBlock Origin is available, Ghostery's numbers, the cases in Kentucky and against Meta, phone menus.

**Left out:** the number of cameras on DeFlock's map (its counter did not load for us), the UK privacy regulator on Google and fingerprints, the American priest exposed through app data, Cambridge Analytica and Life360 (not checked against a primary source).
