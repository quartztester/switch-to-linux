# Pillar 4: The Fediverse and big tech's hold on our social lives

A one-page scroll about social media without one owner, in the style of [pillar 1](../linux-free-software/). Read [AGENTS.md](../AGENTS.md) first.

## The idea: a flight through space

The author's own brief is in [rawprompt.md](rawprompt.md). Pillar 1 scrolls down, pillar 2 sideways, pillar 3 over a map. This one moves
**nearer and farther**: out from one giant planet, then down to small ones. Sam and Anna come from pillar 2.

| Picture | What it stands for |
|---|---|
| The big grey planet | The well-known platforms: Reddit, YouTube, Facebook, Instagram, TikTok, Snapchat, Pinterest, Threads, X and LinkedIn. Cracked and worn, in a neutral grey, without any logo or brand color. It has several owners |
| A sun | What you do there: forums, short messages, photos, videos |
| A solar system | All servers for that job, whatever software they run |
| A planet | A server (instance) with its own owner |
| The building on it | The software: town hall for Lemmy, market hall for PieFed, bandstand for Mastodon, radio mast for Misskey, gallery for Pixelfed, cinema for PeerTube |
| A person on a planet | An account |
| Sam's ship | The client: a website or an app |
| A road between systems | What two kinds of server software can exchange |
| Mail rockets and parcels | ActivityPub messages |

A sun stands for an activity, never for a company or a central server. There are several suns, because the Fediverse has no center. Don't use a house or a café here: they mean other things in pillars 2 and 3.

The start is almost empty on purpose. **One new thing appears per step**, and the crowded sky at step 16 is the reward. Keep it that way: don't show
a planet, a sun or a ship before its step. In `world.js`, `born` on each planet and sun holds the step at which it appears.

| Step | Scene | What it shows |
|---|---|---|
| 0 | `top` | The big planet and Sam's rocket, nothing else |
| 1 | `giant` | Sam and the friends on Facebook, one owner |
| 2 | `hold` | What holds Sam there (three buttons) |
| 3 | `leave` | From space: ten well-known names on the worn planet |
| 4 | `email` | Gmail and Outlook: two owners, one mail |
| 5 | `planet` | One planet = one server = one instance. Lemmy instead of Reddit |
| 6 | `account` | One person = one account. How to read the address |
| 7 | `neighbor` | A second Lemmy planet answers. No second account |
| 8 | `piefed` | PieFed: the same job under another name |
| 9 | `system` | The first solar system: sun, planets, people |
| 10 | `ships` | The ship = the client. Same planet, three ships |
| 11 | `short` | Mastodon and Misskey instead of X |
| 12 | `photos` | Pixelfed instead of Instagram |
| 13 | `videos` | PeerTube instead of YouTube |
| 14 | `crossing` | Roads between systems: open, narrow, none (three buttons) |
| 15 | `range` | Which systems one ship can visit |
| 16 | `sky` | The whole sky gets its name: the Fediverse |
| 17 | `mail` | ActivityPub: shared rules, no boss |
| 18 | `borders` | Limit, suspend, or block it yourself (three buttons) |
| 19 | `moving` | Moving, and what stays behind |
| 20 | `honest` | What isn't good |
| 21 | `both` | The bridge to the big planet stays |

`SCENE` holds the camera of each step: a place, a size `z`, and how far Anna's planet has turned. `flight()` moves between two cameras and
pulls back on the way. `fits` makes a scene smaller when the space beside the card is small. Text in the picture is drawn after scaling, so it stays sharp.

The helpers were copied from pillar 3. Each pillar keeps its own `world.js`, so a fix in one may be needed in the other.

## Verified facts, checked 31 December 2026

- 3.64 billion people used Meta's apps on an average day in September 2026: [Meta](https://investor.atmeta.com/investor-news/press-release-details/2026/Meta-Reports-Third-Quarter-2026-Results/default.aspx), read in search results only.
  Ads were $63.06 of $64.60 billion: [MediaPost](https://www.mediapost.com/publications/article/418930/meta-q3-boosts-ad-biz-users.html), not checked against Meta's own table.
- 15,357,220 accounts, 36,147 servers, 1,032,480 active in a month: [FediDB](https://api.fedidb.org/v1/stats). Mastodon's own count is 6,992 servers and
  725,695 active people: [Mastodon](https://api.joinmastodon.org/statistics).
- ActivityPub became a W3C Recommendation on 23 January 2018, with an inbox and an outbox for everybody. A server that receives a deletion SHOULD remove its copy: [W3C](https://www.w3.org/TR/activitypub/).
- Addresses have two parts: [Mastodon](https://docs.joinmastodon.org/user/signup/). Private mentions are not encrypted, and admins may read them: [Mastodon](https://docs.joinmastodon.org/user/posting/).
- Followers move if their software supports it, follows can be exported, posts can't be imported: [Mastodon](https://docs.joinmastodon.org/user/moving/).
- Limit and suspend: [Mastodon](https://docs.joinmastodon.org/admin/moderation/). Three months' warning: [Server Covenant](https://joinmastodon.org/covenant).
- lemmy.blahaj.zone and lemmy.today: [the announcement](https://lemmy.world/post/56385426), 29 December 2026, updated on 30 December. We know only the first side's account. The page names the servers, but no people.
- Threads shares posts if the user switches it on, and not everything crosses: [Meta, 2024](https://engineering.fb.com/2024/03/21/networking-traffic/threads-has-entered-the-fediverse/). Later steps: [Wikipedia](https://en.wikipedia.org/wiki/Fediverse).
- History (identi.ca 2008, Mastodon 2016): [Opensource.com](https://opensource.com/article/23/3/tour-the-fediverse).
- Bridgy Fed carries public posts to and from Bluesky: [its docs](https://fed.brid.gy/docs).

**Simplified on purpose:** each planet has one building, although one owner can run several apps. Planets send mail directly, although some use relays.

### Added on 31 December 2026

- Lemmy: one account reaches boards on other servers, users follow boards and not people: [first steps](https://join-lemmy.org/docs/users/01-getting-started.html), [federation](https://join-lemmy.org/docs/contributors/05-federation.html). Settings and followed boards can be exported: [release 0.19](https://join-lemmy.org/news/2023-12-15_-_Lemmy_Release_v0.19.0_-_Instance_blocking,_Scaled_sort,_and_Federation_Queue).
- PieFed does the same job as Lemmy ([its features page](https://join.piefed.social/features/)). Seen live: PieFed users answer on lemmy.world boards.
- Seen live on mastodon.social: Pixelfed photos arrive as pictures, and Lemmy boards can be followed as groups that pass on every comment. One answer from fosstodon.org was found on a Lemmy board, from 2023.
- Mastodon turns other kinds of posts into a status and adds the link: [its ActivityPub page](https://docs.joinmastodon.org/spec/activitypub/).
- Clients: [Voyager](https://github.com/aeharding/voyager) (Lemmy, PieFed), [Interstellar](https://github.com/interstellar-app/interstellar) (Mbin, Lemmy, PieFed), [Fedilab](https://fedilab.app/) (Mastodon, Pixelfed and others).
- [Loops](https://github.com/joinloops/loops-server) is the TikTok counterpart and speaks ActivityPub.
- What crosses between systems depends mostly on the server software. The client decides which systems you can open in one app. The page says both.

**Goes out of date fastest:** FediDB's numbers, Meta's numbers, what Threads can do, and the border story.

**Left out:** encrypted messages over ActivityPub (still a draft). Mobilizon's old address, joinmobilizon.org, is for sale; use [mobilizon.org](https://mobilizon.org/).
