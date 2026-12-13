# About page (kunalsatpal.com/cinematic-about.html): change stack

Status: `ready` = agreed, send it · `open` = still being discussed

**Now live in `cinematic-about.html`** (merged 12 Dec; the reference copy `cinematic-about-stack.html` was folded in and removed). New assets are in `site/img/stack/`.

---

## 1. Books: continuous scroll + Kunal's note on hover · ready

- **Fix an asset bug:** `site/img/book_19.jpg` is a second copy of *Rest* (book_17). The real 19 is *A Short History of Nearly Everything*. Source: https://kunalsatpal.com/images/books/19.jpg
- The strip moves by itself as an endless loop, like the original (`moveSlideshow`, about 160s per loop, row duplicated for a seamless wrap). It no longer depends on scroll position. Scroll may nudge the speed, but it never stops.
- Hover or keyboard focus on a cover pauses the strip. The cover lifts, and a card shows the title and Kunal's note. On touch, tap to open and tap again to close.
- Mark two favourites on the cover: Atomic Habits ("most impact") and Crucial Conversations ("read it twice").
- Because the strip moves by itself, the scene is **not pinned**. It's an ordinary section sized to its content (16vh above, 12vh below). Covers are larger: clamp(230px, 38vh, 400px).
- `alt` = book title (all are empty now). Reduced motion: a static row you can scroll sideways.

Data (file number → title, author, note). Kunal's words, with typos fixed:

```js
const BOOKS = [
  [1,  'Atomic Habits', 'James Clear', 'The book with the most impact on me.'],
  [2,  'Predictably Irrational', 'Dan Ariely', "Humans often think they're rational, but they're not. These irrationalities can be predicted, which makes it valuable for product people."],
  [3,  'The Art of War', 'Sun Tzu', 'Tactics that apply to war and to everyday life. A must-read.'],
  [4,  'Normal People', 'Sally Rooney', 'All about the complex dynamics of relationships, love and growing up. The ending got me a bit emotional.'],
  [5,  'What If?', 'Randall Munroe', 'Best for any science geek: absurd questions answered with scientific speculation.'],
  [6,  'Crucial Conversations', 'Patterson, Grenny, McMillan, Switzler', "Packed with complex ideas, and incredibly useful for navigating crucial conversations. I couldn't resist reading it twice."],
  [7,  'A Wild Sheep Chase', 'Haruki Murakami', 'A totally absurd story. Give it a read if you like Murakami.'],
  [8,  'Educated', 'Tara Westover', 'A memoir that feels like fiction.'],
  [9,  'Sprint', 'Jake Knapp', "A game-changer for tackling challenges with focused collaboration and rapid prototyping."],
  [10, 'Immune', 'Philipp Dettmer', 'Our very complex immune system, explained in very simple language.'],
  [11, 'White Roses, Red Petals', 'Saba', 'Special mention: written by a close friend, Saba. Kudos, boi.'],
  [12, 'Mindset', 'Carol S. Dweck', 'It made me realise how a growth mindset can change every scenario.'],
  [13, 'Seeing Like a Feminist', 'Nivedita Menon', 'A few pages in, I had already questioned so many things.'],
  [14, 'Creative Confidence', 'Tom Kelley & David Kelley', "One of my very first books on design. I still recommend it to anyone stepping into the field."],
  [15, 'Before the Coffee Gets Cold', 'Toshikazu Kawaguchi', 'A simple weekend fiction.'],
  [16, 'Whole Numbers and Half Truths', 'Rukmini S.', 'Challenges conventional wisdom and pushes critical thinking with data. A must-read if you want your thinking stretched.'],
  [17, 'Rest', 'Alex Soojung-Kim Pang', 'True to its title: the link between rest and productivity, with practical ways to use rest to do your best work.'],
  [18, 'The Rosie Project', 'Graeme Simsion', 'An introverted psychologist searches for the perfect partner, reads body language like an expert, and responds hilariously badly. Funny. Loved it.'],
  [19, 'A Short History of Nearly Everything', 'Bill Bryson', "One of my best reads that year. Some of the biggest discoveries came from silly bets, and you'll meet a lot of familiar scientists."],
  [20, 'Zero to One', 'Peter Thiel', 'One of my first reads. Zero-sum versus win-win thinking, and how collaboration leads to extraordinary outcomes.'],
  [23, 'The Flatshare', "Beth O'Leary", 'Loved it, a cute small read. The ending was a bit predictable and stretched. That was the only low.'],
  [24, 'Creative Selection', 'Ken Kocienda', "A slow start, then an insider's view of the team building the next generation of devices at Apple."],
  [25, 'Dataclysm', 'Christian Rudder', 'A fun read on how data reveals behaviour. It showed me how simple data can be analysed for real insight.'],
  [26, 'Make Your Bed', 'William H. McRaven', "Better titled '10 Things to Improve Your Life'. It opens simply: make your bed every day, and it sets the tone for the day."],
  [27, "So Good They Can't Ignore You", 'Cal Newport', 'Challenges "follow your passion" and argues for building skill and craft instead.'],
]
```
(The longest original notes, for 16, 17, 18, 20, 24, 25 and 26, are trimmed to one or two lines so they fit a hover card. Kunal should approve these. The full originals are in the live site's about.html as `data-title`.)

---

## 2. People: bring back all six photos · ready

The original had 6 photos with captions. The new page has 3, and the family photo is missing.

| Photo | Caption | In the new page? |
|---|---|---|
| people.png (IIT group). On hover it swaps to boys.png | (none) | no (team_iit.jpg is used instead) |
| boys.png | (hover swap) | no |
| gofood_team.jpeg | GoFood Design | yes |
| cult-team.jpg | Cult.fit Design | yes |
| family.jpg | All time supporters | **no** |
| img_lunch.jpg | IMG Design & imposters | no |

Missing files: https://kunalsatpal.com/images/{boys.png,family.jpg,img_lunch.jpg}

Proposal: a bento grid like the original (large group photo on the left, 2×2 on the right) with captions. The hover swap from people.png to boys.png comes back, and the existing "settle into place" motion is kept, staggered across six photos. On phones: the large photo, then a 2×2 grid.

---

## 3. Games: split screen, Elden Ring | Expedition 33 · ready

Kunal's favourites now are **Elden Ring** and **Clair Obscur: Expedition 33**. God of War and FIFA are out, and so are `gow.png`, `fifa.png` and the God of War `blades.jpg`. This matches the map card.

- **Words:** small line "When I need a break", headline **"I play games that fight back"** (the map's line), no paragraph.
- **Set:** the frame is split down the middle. Elden Ring on the left: dark, with the gold of the Erdtree. Expedition 33 on the right: a painted look, the Paintress and the number on the monolith. Each half has its own light, gold for Elden Ring and a painted red/ivory for Expedition 33.
- **Split:** an even 50/50 at rest (Kunal rejected a moving, uneven split). The seam starts below the headline, so it never cuts through the text.
- **Scroll:** only on arrival. The seam draws itself down, then both games rise in, Elden Ring a beat first. The pin is short (140vh).
- **Hover (desktop):** the side under the cursor leans to about 57/43, and the other game dims.
- **PSN:** a pill at the bottom, "PSN · bionic-depth80", that copies the ID on click and shows "Copied" for a moment.
- **Phones:** the halves stack top and bottom, and the seam moves vertically.
- **Length:** about 160vh.
- **Art:** the official Steam library heroes (3840×1240, `steam/apps/1245620` and `1903340/library_hero_2x.jpg`), cropped to 2000px around each subject: `site/img/stack/elden-hero.jpg` (275 KB) and `e33-hero.jpg` (435 KB). Each sits in a window the size of its half (`left`/`right` follow `--seam`), so the subject stays centred when it leans. There are no square cover tiles, only the name and studio low in each half.
- **Opening line:** change "…or scoring some crazy goals in FIFA" to something like "When I'm not working, you'll find me lifting, reading, or losing to a boss fight." Kunal to approve.

---

- **Soft edges:** the games frame is the only opaque scene. Its top and bottom 16% fade out with a mask, so it dissolves into the light around it with no hard line.
- **Kunal's own content replaces the studio names:**
  - Elden Ring: `142 HRS · PLATINUM · ~600 DEATHS` in JetBrains Mono 13px, with the numbers bold in gold (#f2c96b). 142 and 600 count up from 0 as the scene arrives.
  - Expedition 33: "A touching story, and a new kind of gameplay." (Kunal's line, lightly tidied), 17px, 26ch wide.
- **Readability and life:** the top of each half is darker (.92 → .62 at 22%), so the headline sits on a band and not on the busy art. The art drifts very slowly (scale 1.07 → 1 while pinned). The PSN pill is brighter (75% black, 32% white border, white text), with the label "ADD ME ON PSN".
- **Names:** larger (28–42px). On hover the leaned-into game's name grows a little and its studio turns mint, and the other game dims to 55%.

---

## 4. Opening: "It's also …" · ready

Tried and rejected: floating objects (twice), cycling the headline word itself (Kunal: "Life is more than books" says the wrong thing, since these ARE life), and photos inside letters (unreadable).

Final:
- The headline stays **"Life is more than (work)"**, with the circle drawing around "work" as before. No strike-through.
- The paragraph is replaced by one line beneath: **"It's also ___"**, cycling every 2s through **lifting → books → games → anime → people**. Inter Tight 500, 24–34px, muted white. The word is 700 in its chapter's colour (lifting #ffd65a, books #f1dcb4, games #ff8a5c, anime #ff8a2a, people #ffb894).
- Beside each word, its picture sits in a **soft blob** (2.1em, an organic border-radius that slowly morphs). It springs in as the word lands: the Goku Super Saiyan frame, Atomic Habits, Expedition 33, a Naruto poster, the IIT group.
- **Nothing is clickable.** The slot's width animates so the centred line re-centres smoothly. Screen readers get one sentence through `aria-label`.
- The green "About me" pill is removed. `.opening-scene` is `position: relative`, which also fixes the SCROLL cue.

**Update, 13 Dec: WORK in photos (Kunal's call).** No transition. The opening is a still 100vh screen: "Life is more than" (Instrument Serif italic, picked from four rendered pairings) above a giant WORK (Inter Tight 900, `min(27vw, 50vh)`, 30vw on phones). Each letter is clipped from a photo with `background-clip: text`: **W** `people.jpg`, **O** `books-wall.jpg` (12 covers tiled), **R** Goku going Super Saiyan (`goku-super-saiyan-poster.jpg`; the push-up read as a smudge, and flames or a plain gradient were mocked and passed over), **K** `elden-hero.jpg`. All four letters share one warm duotone (`background-blend-mode: luminosity` over an orange gradient), because the raw photos clashed ("looks a little off"). Black and white with colour on hover, and plain full colour, were mocked and passed over. It drifts up and fades as you scroll. Tried and dropped on the way here: the laptop, the "After 6 pm" clock (3297984), "work" shrinking into the headline, and the giant word stack.

**Shelf fix, 13 Dec:** a cover drifting under a resting cursor used to open its note and stop the shelf ("the horizontal scroll is gone"). Now only a real mouse move opens a note, and scrolling the page closes it.

## 5. Words alignment, every scene · ready

**Everything is centred** (Kunal: the left/right headline-and-paragraph split looked off). `.words` is one column, `justify-items: center; text-align: center; gap: 18px`: lead-in line, headline, then the one-line paragraph beneath it (`margin: 0 auto`). The old `align-items: end` and the `:has(> small)` offset are gone. Lift was already centred in lift.css.

## 6. Visual pass · ready (Kunal chose each direction)

- **Light from content:** new palettes on `.set`. `p-paper` (books), `p-naruto` (anime: black with orange key), and `p-dusk` (people and Say hello) replace warm/amber/mint. `games-light` is near-black with faint gold and red pools, because the art carries the colour. The opening stays warm, and lift stays violet into gold.
- **Mint hand-drawn marks:** the same language as the circled "work". `.mk` spans with an SVG path that draws in when the scene gets `.on`: a bookmark ribbon under "book", a speed-line burst behind "anime", and a doodled heart beside "most". Games has its art and lift has Super, so they get no mark.
- **Alignment:** all centred (see item 5).
- **Copy:** one line each. Lift "The gym keeps me sane while I ship." Books "Mostly non-fiction. Fiction to unwind." Anime "I've watched Naruto more times than I can count, so I started making posters of it." People "People are important wherever I go." Say hello "Available for conversations about design, AI products and remote work."
- **Anime:** the panning strip is replaced by a **wall of all 22 posters** in the scene: two rows of eleven (1:3 posters, 12px gap, max width 1240px). Each poster rises in as the scene enters, column by column, with the second row a beat behind. Hover lifts a poster 10px and scales it to 1.06. The scene is **not pinned** (height: auto, like books). Phones: four across, the first 20. (A fanned hand of cards was tried and rejected.)
- **Ending:** Goku on the Nimbus (`.flyby`, fixed) crosses the screen on a gentle arc over the last 85vh of scroll and is gone by the bottom of the page. He's hidden for reduced motion.

## Where things stand (12 Dec 2026)

- **Live page:** `cinematic-about.html` now has every item above. It was merged from the reference copy, keeping the other agent's later lift work (no flames on Super; the aura lives in site/lift.css and lift-variants.js). Preview: `python3 -m http.server 8765` in this folder → http://localhost:8765/cinematic-about.html
- **Screenshots work now:** headless Chrome via CDP, as in the session's `shots.py` (launch with `--remote-debugging-port`, `window.scrollTo`, `Page.captureScreenshot`). The laptop opening was checked this way at 1440×900 and 390×844.

## Pending: start here next time

1. **Review the last two builds on screen** (not yet seen by Kunal):
   - Games: the stats line and count-up, the E33 line, the darker headline band, the brighter "ADD ME ON PSN" pill, the slow art drift.
   - Opening: WORK in photos. Check whether the letters read on phones; the Super Saiyan poster is only 498px wide, so watch for softness on big screens.
2. ~~Opening tweaks~~: done by the other agent in 4edfb29 (tight blob crops, a quieter "It's also" line, a more uneven blob).
3. ~~Port into `cinematic-about.html`~~: done. Tell the other agent its page changed underneath it.
4. **Still undecided:**
   - Total scroll length: pinned scenes are now lift 220vh and games 140vh, people 160vh; books and anime aren't pinned. Check it still feels long.
   - Mobile pass: nothing has been checked on a phone yet (games stacked halves, the poster wall at 4 across, the "It's also" line wrapping).
   - Goku's fly-by at the end: check it reads as playful, not distracting.
   - Expedition 33 stats: Kunal gave only a line. Add numbers if he wants parity with Elden Ring.
5. **Housekeeping:** `_mock/` (the other agent's lift prototypes) is untracked and was left out of the commit. Delete it or commit it once lift is settled.

## Rejected along the way (don't retry)
- Opening: floating objects (corners, then around the headline), sticker variant, cycling the headline word itself ("Life is more than books" says the wrong thing), photos inside letters (unreadable), a clickable word.
- Games: an uneven split where the seam travels across the screen, square cover tiles on the art.
- Anime: a fanned hand of 7 cards, then of 22 cards.
- The green "About me" pill.
