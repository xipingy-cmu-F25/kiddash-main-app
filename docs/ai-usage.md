# AI usage log

This is the record behind [README §6](../README.md#6-ai-usage). It summarises the sessions one team member (Zexin) ran with **Claude Code** (Anthropic's coding assistant) between Nov 29 and Dec 6, 2026: about 100 prompts, most of them written in Chinese.

The prompts below are the main ones from each stage, **translated into English**. Short follow-ups ("run it", "which branch are we on", "give me the address again") are left out, and the AI's replies are summarised. Left out on purpose: an access token, private links to our interview board, and addresses on our home network.

Each prompt is a decision a team member made: what to build, what was wrong with the last result, what to try next. The research, the Figma prototype and the style guide that the prompts refer to were made by the team beforehand ([README §6.1](../README.md#61-what-the-team-did-and-where-the-ai-came-in)).

**Outcome** says what happened to the AI's output: **Used** (kept as produced), **Revised** (kept, but changed after our review), or **Ignored** (thrown away or undone).

## 1. Setup and project structure (Nov 29)

| Prompt (translated)                                                                                                                                      | What the AI did                                               | Outcome                                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------- |
| Study the style guide and the Figma file I sent you. Set up the front-end and component structure: build the parts separately, then put them together.   | Proposed an atomic component structure on the style guide's tokens. | Revised: replaced by a teammate's scaffold structure          |
| Look at this branch and make our configuration and structure match it.                                                                                   | Aligned our branch with the team's scaffold.                  | Used                                                          |
| We don't need these separate instruction files. One file is enough.                                                                                      | Merged the team documents into one file.                      | Ignored: a teammate had written them, so it was undone        |

## 2. Interaction improvements (Nov 30)

| Prompt (translated)                                                                                                                             | What the AI did                                                                                              | Outcome                                                                  |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| Check how far we are from the use cases in Figma. Are there any missing UI or UX parts?                                                         | Compared the app with Figma and listed gaps.                                                                 | Used as a to-do list                                                     |
| When the teacher is not on the Pickup page, nothing tells them a parent arrived, and the navigation has no badges. Build this.                  | Built the arrival alert and the badges on the bottom navigation.                                             | Used                                                                     |
| Make this scroll up and down like the Apple alarm clock: hours and minutes, 10 minutes by default. Make it one reusable component.              | Built `DurationPicker` and used it on every screen that picks a time.                                        | Used                                                                     |
| "Pass" and "code" are mixed. Honey yellow is used too much. The arrival queue has no avatars.                                                   | Used "pickup code" everywhere, kept honey yellow for Scan, added avatars.                                    | Used                                                                     |
| Any other UI improvements, like the time picker? Do them all.                                                                                   | Built seven: slide to confirm, delivery toast, vibration, enlarging code, count animation, swipe actions, journey animation. | Revised: swipe actions removed, slider redesigned (below)        |
| Go back to the original design here. One Scan button at the bottom is enough.                                                                   | Removed the swipe actions on Arrived rows.                                                                   | Used                                                                     |
| The button looks like a pause button. Make the button the avatar and slide it to the right, and make the animation above move with it.          | Redesigned slide to confirm.                                                                                 | Used                                                                     |

## 3. Portraits (Nov 30)

| Prompt (translated)                                                      | What the AI did                                                                           | Outcome                               |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------------- |
| Every teacher, child and parent in the database needs their own avatar.  | Drew an illustrated avatar for each person.                                               | Ignored: we wanted real-looking faces |
| No. I want real-person avatars. Look in online databases.                | Added AI-generated photo portraits for all 42 people, with the credit the licence needs.  | Used                                  |

## 4. Testing and documentation (Nov 30)

| Prompt (translated)                                                                                                          | What the AI did                                                    | Outcome                              |
| ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------ |
| How do I test now? How does our user flow go? How do the two phones' data stay connected?                                    | Explained the flow and `npm run demo`, and wrote a step table.     | Used                                 |
| What about Expo Go?                                                                                                          | Explained it would mean rebuilding the app in React Native.        | Ignored: we stayed with the web app  |
| Change the README, and put the user flow in its own file with the exact steps in English, labelled Teacher / Parents.        | Edited the README and wrote [`USER_FLOW.md`](../USER_FLOW.md).     | Used                                 |

## 5. Slide deck with a live demo (Nov 30)

| Prompt (translated)                                                                                 | What the AI did                                                                                    | Outcome                                    |
| --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Look at the slides in the Downloads folder and embed the web app in them.                           | Wrote `scripts/add_live_demo_to_deck.py`: teacher and parent phones side by side inside the deck.  | Used                                       |
| Rewrite the speaker notes for the current app flow.                                                 | Rewrote the demo notes.                                                                            | Revised: tightened later, and by a teammate |
| Do our slides meet the instructor's requirements?                                                   | Checked each required part and strengthened the weak ones.                                         | Used                                       |
| Is it a real live demo? Can the data be reset? Why does it say "Pass expired"?                      | Added Reset and clock controls, and changed the wording to "Code expired".                         | Used                                       |

## 6. Pitch deck refinement (Dec 2)

| Prompt (translated)                                                                                                    | What the AI did                                                                                             | Outcome                                                         |
| ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Merge slides 7 and 8. Design the slide around what investors want to see. The city data is good too.                   | Built one analytics slide around three questions. Added a backup slide.                                     | Revised: backup slide removed; a teammate changed the chart     |
| Our pitch is not attractive. The first slide doesn't catch the eye. We are called Kiddash: what is DoorDash like?      | Rebuilt the title slide around a "live status" idea.                                                        | Revised: bigger vision, fewer words, a vision statement         |
| I remember a TV show where people ask for money for equity. Make the last slide like that.                             | Rebuilt the last slide as a Shark Tank style ask.                                                           | Ignored: we ask for a donation, so the slide is about impact    |
| The impact is how many U.S. schools and families this affects. Add that "100 million families" number.                 | Found national figures with sources. Did not add "100 million": no source has it.                           | Revised: sourced figures used (49 million students, 99,000 schools) |
| For the problem slide, use the data you found together with our interview data.                                        | Read our interview board and rebuilt slides 1 and 2. Findings are paraphrased, with no names.               | Used                                                            |
| Slides 1, 2 and the last one have too many words and too few pictures.                                                 | Cut the text and added illustrations.                                                                       | Used                                                            |
| Slide 1 should have a vision statement. Is there one that relates to "dash"?                                           | Proposed two rounds.                                                                                        | First round ignored; one from the second round used             |
| The investors can't tell what value they get, the emotional value.                                                     | Rewrote the last slide: "Be the reason 6,000 school pickups end like this."                                 | Used                                                            |
| Check all the notes: are they in a spoken pitch style, 12 minutes in total?                                            | Tightened every slide's notes.                                                                              | Revised: a teammate rewrote two slides' notes                   |

## 7. Checking against the rubric (Dec 6)

| Prompt (translated)                                                                              | What the AI did                                                                 | Outcome |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | ------- |
| Here is the grading rubric. Are there any problems with what we did?                             | Checked the repo, the deployed site, the style guide and the deck against it.   | Used    |
| Translate our records, write a summary and add it to the README, with the two problems you found. | Wrote this file and README §6, added the deployed address, fixed one phrase.    | Used    |
