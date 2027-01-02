# Pillar 4: The Fediverse and Big Tech's Hold on Our Social Lives

A one-page scroll about social media without one owner, in the style of [pillar 1](../linux-free-software/). Read [AGENTS.md](../AGENTS.md) first.

## The idea: a flight through space

The author's own brief is in [rawprompt.md](rawprompt.md). Pillar 1 scrolls down, pillar 2 sideways, pillar 3 over a map. This one moves
**nearer and farther**: out from one giant planet, then down to small ones. Sam and Anna come from pillar 2.

| Picture | What it stands for |
|---|---|
| The big planets | The well-known platforms, one planet each: Reddit, YouTube, Facebook, Instagram, TikTok, Snapchat, Pinterest, Threads, X and LinkedIn. Each has its own color under dirt, craters and cracks, so it doesn't look inviting. No logos. The area grows with the number of people. `BIG` in `world.js` holds the numbers |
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
| 0 | `top` | Facebook's planet and Sam's rocket, nothing else |
| 1 | `giant` | Sam and the friends on Facebook, one owner |
| 2 | `hold` | What holds Sam there (three buttons) |
| 3 | `leave` | All ten big planets in one view, and the Fediverse as a dot at the same scale |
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
| 21 | `both` | Meta wants in, and many servers closed the border |

`SCENE` holds the camera of each step: a place, a size `z`, and how far Anna's planet has turned. `flight()` moves between two cameras and
pulls back on the way. `fits` makes a scene smaller when the space beside the card is small. Text in the picture is drawn after scaling, so it stays sharp.

Below the story:

1. What could you use instead (`#swap`).
2. Find your planet (`#start`), for the place where most people give up: there is no page where you join "the Fediverse". It explains that with e-mail, then offers
   **three doors** to well-known planets, so nobody has to read a list. Five pictures show what happens while signing up. Only then comes how to read a list of servers.
3. Good to know (`#more`). The true story about the closed border is an answer there (`#case`), and links to it open it.
4. Your next step (`#help`): look around without an account, places to get help, and the first guide.

The sign-up pictures are in `PICS`. Their stills are in `assets/still/`.

The helpers were copied from pillar 3. Each pillar keeps its own `world.js`, so a fix in one may be needed in the other.

## Corrected on 2 January 2027

- Mastodon's limit hides an account from everybody except its followers. It delays nothing, so the sign says "quiet" and not "slow":
  [Mastodon](https://docs.joinmastodon.org/admin/moderation/).
- ActivityPub doesn't define addresses like @sam@anna.example. [WebFinger](https://docs.joinmastodon.org/spec/webfinger/) does.
- PieFed can follow people on Mastodon since 2026, and calls it experimental: [PieFed](https://codeberg.org/rimu/pyfedi/releases).
- Blocking a planet on Lemmy hides its boards, not its people:
  [Lemmy](https://join-lemmy.org/news/2023-12-15_-_Lemmy_Release_v0.19.0_-_Instance_blocking,_Scaled_sort,_and_Federation_Queue).
- piefed.social is open for registration, according to its own API.
- Recheck in mid-2027: Mastodon plans encrypted private messages.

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
- Clients: [Voyager](https://github.com/aeharding/voyager) (Lemmy, PieFed), [Interstellar](https://github.com/interstellar-app/interstellar) (Mbin, Lemmy, PieFed), [Fedilab](https://codeberg.org/tom79/Fedilab) (Mastodon, Pixelfed and others).
- [Loops](https://github.com/joinloops/loops-server) is the TikTok counterpart and speaks ActivityPub.
- What crosses between systems depends mostly on the server software. The client decides which systems you can open in one app. The page says both.

- Size of the big planets, in millions of people a month: Facebook 3,000 and Instagram 3,000 (Meta), YouTube 2,770 and TikTok 2,330 (people their ads reach, [DataReportal](https://datareportal.com/social-media-users)), Snapchat 956, Pinterest 631, X 600, Threads 500, LinkedIn 416. Reddit publishes no monthly number: 450 is our guess. Most come from search results, such as [Social Media Today](https://www.socialmediatoday.com/news/meta-still-has-the-widest-social-media-reach/825259/), and they are not counted in the same way. The Fediverse has 1.03, so Facebook has about 3,000 times as many.
- The border against Meta: [Anti-Meta Fedi Pact](https://fedipact.online/), 2023. About 850 addresses of admins stood on it on 31 December 2026. A pledge isn't proof of a block. mastodon.social and lemmy.world still exchange posts with Threads, says [this tracker](https://fedipact.veganism.social/). The post the author gave us: [lemmy.world](https://lemmy.world/post/1110170), 6 July 2023. It is an opinion, so the page only quotes what can be checked elsewhere.
- Meta's past: [the Myanmar report](https://about.fb.com/news/2018/11/myanmar-hria/) (2018, ordered by Meta, which agreed), [the FTC's 5 billion dollars](https://www.ftc.gov/news-events/news/press-releases/2019/07/ftc-imposes-5-billion-penalty-sweeping-new-privacy-restrictions-facebook) (2019, a settlement; the page itself was read in search results only), [the mood experiment](https://pmc.ncbi.nlm.nih.gov/articles/PMC4066473/) (2014, with a later expression of concern by the journal).

### Added on 2 January 2027: signing up

- mastodon.social: open, no approval, from 16 years. The form goes through rules, details and confirming the e-mail: [its settings](https://mastodon.social/api/v2/instance), [sign-up](https://mastodon.social/auth/sign_up). Its [explore page](https://mastodon.social/explore) can be read without an account.
- pixelfed.social: open, no approval, from 16 years: [its settings](https://pixelfed.social/api/v1/instance). The makers call it a good default: [Pixelfed](https://pixelfed.org/).
- piefed.social asks for a request that a person approves. Its [chooser](https://piefed.social/auth/instance_chooser) has "Join piefed.social" and "I don't know, help me".
- Apps ask for the server first, then for e-mail and password: [Fedi.Tips](https://fedi.tips/how-do-i-join-mastodon/).
- On Lemmy the name can't be changed later, and some servers ask why you want to join: [first steps](https://join-lemmy.org/docs/users/01-getting-started.html).

**Goes out of date fastest:** whether the three doors are open and their age limits, the sizes of the big planets, FediDB's numbers, Meta's numbers, what Threads can do, and the border story.

**Left out:** encrypted messages over ActivityPub (still a draft). Mobilizon's old address, joinmobilizon.org, is for sale; use [mobilizon.org](https://mobilizon.org/).
