# Slides

The pitch deck (“Kiddash · Story pitch”, 10 slides, 12 minutes). It lives inside `public/`, so it is published together with the app, at `…/slides/`. Being on the same site as the app is what lets the deck embed the live demo with no storage limits.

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

## Landing page analytics (slides 7 and 8)

The generated deck's slide 7 was a placeholder (“Not yet supplied”). It is replaced by two slides with the landing page's Google Analytics results for Nov 1 – 28, 2026: a summary (visitors, time engaged, demo opened and finished) and the detail (views, bounce rate, cities, every tracked event). They share the old slide's minute, 30 seconds each, so the talk is still 12 minutes, and each has its own speaker notes.

- Sign-ups and visitor roles were not tracked, so the first customer segment is still a hypothesis. The notes say so.
- `scripts/add_live_demo_to_deck.py` adds them, so they come back when the deck is re-exported. Their numbers, words and notes are in the script's “Landing page analytics” part: change them there, not in `index.html`.
- Notes edited in the Presenter window before this change were saved for nine slides, so the browser now shows the built-in notes instead.

## Still to do before presenting

- Rehearse with a timer: the two minutes per act are an estimate.
