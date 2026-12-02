# Slides

The pitch deck (“Kiddash · Story pitch”, 9 slides, 12 minutes). It lives inside `public/`, so it is published together with the app, at `…/slides/`. Being on the same site as the app is what lets the deck embed the live demo with no storage limits.

## Open it

| Running        | Address                                  |
| -------------- | ---------------------------------------- |
| `npm run dev`  | http://localhost:5173/slides/index.html  |
| `npm run demo` | https://localhost:5173/slides/index.html |
| Published site | `<site address>/slides/`                 |

Double-clicking `index.html` still works for the slides themselves, but the live demo needs one of the addresses above.

## Keys

| Key           | Does                                                     |
| ------------- | -------------------------------------------------------- |
| ← →           | Previous / next slide                                    |
| **D**         | Open or close the **live demo** (slides 4, 5 and 6)      |
| Esc           | Close the live demo                                      |
| P             | Presenter window (notes, timer). Allow pop-ups.          |
| F · B · R · N | Fullscreen · blank the screen · replay animation · notes |

## The live demo

Slides 4, 5 and 6 are the three demo acts. On each, press **D** or the **▶ Live demo** button: the slide is covered by the real app, twice, as two phones.

| Slide | Act                           | Teacher starts on | Parent starts on |
| ----- | ----------------------------- | ----------------- | ---------------- |
| 4     | A parent says they’ll be late | Pickup            | Running late?    |
| 5     | The parent arrives            | Pickup            | Pickup           |
| 6     | Scan, check, confirm          | Scan pickup code  | Pickup code      |

- Both phones are the same site in the same browser, so they share the app's data: what the parent does shows on the teacher's phone, with no server.
- The demo carries on from one act to the next. Each act moves both phones to the screen it starts on.
- The middle column lists what to do. In act 2 it has a **Jump to 3:35 PM** button. **Director** swaps the column for the whole demo director (`/dev`).
- **Before presenting**: open the live demo and press **Reset demo**.
- Keys typed while a phone has focus go to the app. Use the ← → buttons at the top of the live demo to change slide.
- On one computer the teacher scans with **Use demo code for Justin**, so the parent stays signed in as David Han.
- Use **Chrome**. If a phone looks stuck, press **Reload phones**.

Keep a backup for a room with no network: run the project on the laptop and open the `localhost` address.

## Updating the deck

`index.html` is one generated, self-contained file (fonts and pictures are inside it), so it is not formatted by Prettier. Two things are added on top of the generated deck: the live demo (a `<style id="live-demo-style">`, the `#live` layer inside the stage, and the last `<script>`) and the analytics slides 7 and 8, which replace the generated deck's slide 7.

When a new version of the deck is exported, add them to it again:

```bash
python3 scripts/add_live_demo_to_deck.py path/to/new-deck.html public/slides/index.html
```

The acts (titles, starting screens, steps) are the `ACTS` table in that script. Its keys are slide numbers counted from 0, so slide 4 is `3`. Change them if the deck's slide order changes.

## Speaker notes and slide text

The generated deck was written for the older Figma prototype. The script that adds the live demo also brings these in line with the app as it is now:

- **Notes** for slide 3, the three demo acts (slides 4, 5, 6) and slide 9. The demo is inside the deck, check-in is the **I’m at school** slide, a regular arrival needs no teacher reply, and the app says **pickup code**.
- **Act 2 is the “saves the day” moment**: the presenter taps **Jump to 3:35 PM**, Justin's late card rings on the teacher's phone, Ms. Chen taps **I’m ready →**, then David checks in.
- **Slide text**: the value proposition is on slide 3, slide 5's headline and lines match act 2, slide 9 states the difference from Pikmykid in one line, and the footers of slides 3, 4 and 5 are updated.

All of it is the `NOTES`, `SLIDE_TEXT` and `ACTS` tables in `scripts/add_live_demo_to_deck.py`, so it is applied again whenever the deck is re-exported.

Notes edited in the Presenter window are saved in that browser and win over the built-in ones. If the old notes still show, a saved copy is in the way: clear the site's data.

## Slides 1, 2, 3 and 9: a picture and few words

These four slides are rebuilt by the script. Each has one picture made from the deck's own characters and only a handful of words; the numbers and the argument are spoken, from the speaker notes.

### Title (slide 1)

- **Vision, as the headline**: “Every school pickup, live.” It is the largest line in the deck, with “live” marked in honey and a pulsing dot after it.
- **Vision statement, under it**: “We are the dash between school — and home: every family and every teacher can see each pickup, from “running late” to “handed over.”” It uses the name: a dash joins two things, and Kiddash is the dash in “school — home”. It is read aloud in full.
- **Hook, spoken only**: the takeout story that opens the talk (“We follow a burrito more closely than a school pickup”).
- **The scale, in three lines**: 49 million students go home from school · 99,000 public schools · every afternoon, and none of it has a live status.
- **Picture**: the reunion, the teacher handing the child back to the parent. The same picture closes the deck on slide 9.

49 million and 99,000 are NCES national figures for public schools. They size the vision; they are not Kiddash users. They are students, not families: there is no “100 million families” figure, so do not say one. The comparison is to delivery apps in general: no other company's name, logo or colours are used, and the notes say not to name one. The $30,000 pilot is spoken and in the footer.

### Problem (slide 2)

- **Headline**: millions of families do pickup; it still runs on guesswork.
- **Picture**: the teacher with two children, asking “Who still needs attention?”
- **Two national numbers**: 54% of U.S. schoolchildren are driven to school · 1 in 3 parents have missed work for the school run.
- **What we heard in 5 interviews**: staff wait with the child when a parent is late · several lists, not always in sync · a changed plan means an email or a call.

Keep straight when presenting:

- **The national figures are published statistics** (FHWA National Household Travel Survey 2017; AP-NORC / HopSkipDrive 2025 survey of 838 parents; references in the notes). They show how many families the pickup moment touches, not what Kiddash fixes: Kiddash does not shorten the drive or the car line.
- **The interview findings are the team's own**, from the interview debrief notes and affinity diagram (Miro board “Early Education Logistic”, themes 01–04, 5 interviewees). They are our paraphrased notes, not verbatim quotes, so the slide has no quotation marks and no interviewees' names. The notes used are listed in the slide's sources. Five interviews are a small sample.

### Solution (slide 3)

- **Headline**: Kiddash gives every pickup a live status, in five steps.
- **Value proposition**: parents know their update was received; teachers know which child needs them next.
- **Picture**: the five-step track with the characters on it (running late, got it, at the gate, code scanned, handed over). One picture per step, appearing as the step lights up: the parent sets off · the teacher gets the message (a message bubble with a tick) · the teacher waits at the gate with the child · the code is scanned (a phone showing a pickup code) · the child is back with the parent. The bubble and the phone are small drawings made for this deck, in the same style as the characters.

These are the steps the live demo walks through on slides 4 to 6. The notes give one sentence per step.

### The ask (slide 9)

The course asks for a call for a **donation**. A donor gets a feeling, not a return: being the reason a specific moment goes well. The slide is built to make that felt.

- **Headline**: be the reason 6,000 school pickups end like this. “This” is the picture next to it: the reunion.
- **What your gift makes possible**, as three people at 3:15 PM: a parent who knows the message arrived · a teacher who knows who is at the gate · a child handed back only after the adult is checked.
- **One small line for the pilot**: $30,000 · 2 schools · 100 families · 12 weeks. Then: you’ll be the first to make it real, and we’ll tell you how it went, including what failed.
- **Where the money goes**: one bar for the $30,000, cut into its four parts.

6,000 is arithmetic on our own targets: 100 families × 60 school days (12 weeks × 5), one pickup per family per day. It is not a measured result, and the footer says so. The impact is worded “would” in the notes. Nothing claims the product is safer, and nothing is promised to the donor beyond the results report: no naming, visits or other perks are offered unless the team decides to. The footer says “A donation, not equity”.

## Landing page analytics (slide 7)

The generated deck's slide 7 was a placeholder (“Not yet supplied”). It is replaced by **one slide** with the landing page's Google Analytics results for Nov 1 – 28, 2026, built to make the case to a donor in its minute:

- **Headline**: visitors chose to try Kiddash, not to watch it.
- **Do people want it?** A bar chart of what the 22 visitors did: 8 opened the demo, 8 finished it (21 runs), 2 played the video.
- **Who do we sell to first?** Early-grade teachers and school staff, close to home: 18 of the 21 located visitors were in the Bay Area. The cities say where visitors were, not who they were.
- **What don’t we know yet?** Which group responds most. “Your funding answers that” leads into the ask on slide 9.

The deck has no separate data slide. The rest of the Analytics numbers (views, bounce rate, time engaged, the video events) are in slide 7's speaker notes, to say aloud if someone asks.

- Say “8 opened, 8 finished”, not “all 8 finished”: Analytics counts people per event, so the two groups are not proven to be the same people. The notes say so.
- Sign-ups and visitor roles were not tracked, so the target segment is a hypothesis, and 22 visitors is a small sample. The slide's footer and the notes say both.
- `scripts/add_live_demo_to_deck.py` builds the slide, so it comes back when the deck is re-exported. Its numbers, words and notes are in the script's “Landing page analytics” part: change them there, not in `index.html`.
- Notes edited earlier in the Presenter window are no longer shown: the slide order changed, so the deck saves notes under a new name. Export notes again after editing.

## Still to do before presenting

- Rehearse with a timer: the two minutes per act are an estimate.
