# Kiddash user flow: step-by-step test script

This is the click-by-click walk through Kiddash, written so that someone who has never seen the app can test every main interaction in about ten minutes. It follows the official demo story. The reasons behind each step are in [docs/demo-scenario.md](docs/demo-scenario.md).

There are two roles. Each step below says which one acts:

- **Teacher**: Ms. Chen, Grade 2.
- **Parent**: one family at a time. The script uses **Elena Rossi** (late), then **David Han** (regular pickup).
- **Director**: the `/dev` page, used to reset the demo and move the demo clock. Anyone can press its buttons.

## Before you start

1. On the computer, run `npm run demo` and leave it running. It prints two addresses:
   - **Local**, `https://localhost:5173`: use it on the computer that runs the command.
   - **Network**, such as `https://192.168.1.20:5173`: use it on phones and other computers on the same Wi-Fi.
2. Open the app in three places. **Every one must use an address printed by that same `npm run demo`**, or the screens will not share data.

   | Screen       | Open   | Then                                                        |
   | ------------ | ------ | ----------------------------------------------------------- |
   | **Director** | `/dev` | Tap **Reset to the official demo**. Keep this page open.    |
   | **Teacher**  | `/`    | Choose **Teacher**, then **Continue as Ms. Chen**.          |
   | **Parent**   | `/`    | Choose **Parent**, pick **Elena Rossi**, then **Continue**. |

3. The first time, the browser warns about the certificate. Choose to continue (iPhone: **Show Details → visit this website**).
4. On `/dev`, check that the chip next to the demo time says **Connected to the laptop**. If it says **This browser only**, you opened an address from `npm run dev` instead.

### Which devices to use

| Setup                                  | Good for              | Notes                                                                                                                         |
| -------------------------------------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Computer = Teacher, phone = Parent** | Most testing          | The parent's slide, wheels and enlarged code feel right on a real phone. The teacher scans with **Use demo code for Justin**. |
| **Two phones**                         | The real presentation | The teacher can scan the parent's code with the camera.                                                                       |
| **One computer, two browser windows**  | A quick check         | Works, but see the next section.                                                                                              |

### On a computer, turn on the phone view

Kiddash is designed for a phone held upright (402 × 874) and for fingers. In a normal desktop window the layout is too wide, and the slide and swipe gestures do not behave like touch. To see the full interaction on a computer:

1. Open the browser's inspector: **Cmd + Option + I** (Mac) or **Ctrl + Shift + I** (Windows).
2. Turn on the device toolbar: **Cmd + Shift + M** (Mac) or **Ctrl + Shift + M** (Windows).
3. Pick a phone size, for example iPhone 14 Pro, and reload the page.

The mouse now acts as a finger: drag to slide, swipe and scroll the wheels.

## Part 1 · Dismissal update and a late parent

Demo time is 2:50 PM. Everyone is still at school.

| #   | Who                | Do                                                                      | Expect                                                                                        |
| --- | ------------------ | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 1   | **Teacher**        | On **Pickup**, tap **Publish today’s dismissal update**, then **Send**. | The message appears in the class chat. “✓ Delivered” shows briefly above the message box.     |
| 2   | **Parent** (Elena) | Wait a second or two. If nothing shows, reload the page.                | A card appears: “New from Ms. Chen”.                                                          |
| 3   | **Parent**         | Tap **Check out group chat**.                                           | The class announcement opens with the teacher's message.                                      |
| 4   | **Parent**         | Tap **Running late?** at the bottom.                                    | The late screen opens. The wheels show 0 hours 20 min.                                        |
| 5   | **Parent**         | Scroll the minutes wheel. Tap **30 min**, then **20 min**.              | The wheels jump to each value. The new arrival time and the message preview change with them. |
| 6   | **Parent**         | Tap **Send update**.                                                    | “Update delivered.”                                                                           |
| 7   | **Teacher**        | Look at **Pickup**.                                                     | **Needs attention** has a late card for Sofia R., expected 3:35 PM.                           |
| 8   | **Teacher**        | Open Sofia's card and tap one of the preset replies.                    | The reply is sent. On the parent's screen the **Chat** tab gets a dot.                        |

Optional, the “not sure” family: on the **Parent** screen, open the **PARENT** menu, **Sign out**, sign in as **Claire Martin**, then **Running late?** → **I’m not sure when I can arrive** → **Send update** → **Allow for this pickup**. The wheels dim while “not sure” is on. The **Teacher** gets a second late card, “Time not set”.

## Part 2 · A regular pickup

| #   | Who          | Do                                                                                                                              | Expect                                                                                                                                                       |
| --- | ------------ | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 9   | **Parent**   | Open the **PARENT** menu, **Sign out**, then sign in as **David Han**.                                                          | The Pickup tab for Justin H.                                                                                                                                 |
| 10  | **Director** | Tap **Jump to dismissal (3:14 PM)**.                                                                                            | The demo time changes on every screen.                                                                                                                       |
| 11  | **Teacher**  | Open **Map**, search “Justin”, tap **Show Justin on map**.                                                                      | The map moves to the Playground and a pin with Justin's photo appears.                                                                                       |
| 12  | **Parent**   | On **Pickup**, slide the avatar on **I’m at school** halfway and let go.                                                        | It springs back. In the picture above, David's pin moved towards the gate and returned.                                                                      |
| 13  | **Parent**   | Slide it all the way to the end and let go.                                                                                     | While sliding: the pin rides the road to the gate and grows, and the track turns green with “Release to confirm”. After: “Your pickup code.” with a QR code. |
| 14  | **Parent**   | Tap the QR code.                                                                                                                | It fills the screen on white. Tap again to go back.                                                                                                          |
| 15  | **Teacher**  | Look at **Pickup**.                                                                                                             | **Arrived** goes from 0 to 1. Justin H. is in the Arrived list with his photo.                                                                               |
| 16  | **Teacher**  | Tap **Scan pickup code**. With a phone, point the camera at the parent's code. On a computer, tap **Use demo code for Justin**. | A card pairs Justin H. with David Han · Dad.                                                                                                                 |
| 17  | **Teacher**  | Tap **Matches →**, then **Confirm handoff**.                                                                                    | Back on Pickup: **Picked up** is 1 and Arrived is 0.                                                                                                         |
| 18  | **Parent**   | Open the **Pickup** tab.                                                                                                        | “Together again.” with a link to the receipt.                                                                                                                |

Tapping **I’m at school** once does nothing except show “Tap again to confirm”. This is on purpose: checking in is the only way into the Arrived list, so one stray tap must not do it. Slide, or tap twice.

**Use demo code for Justin** only works for Justin, so on a computer the regular pickup must be David Han. With a real camera any family works.

## Part 3 · The late family arrives

| #   | Who          | Do                                                                                                  | Expect                                                                                                                       |
| --- | ------------ | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 19  | **Director** | Tap **Jump to 3:35 PM**.                                                                            | On the **Teacher** screen, Sofia's card moves to the top and “rings” (bounce and glow). A banner shows on every teacher tab. |
| 20  | **Teacher**  | Swipe the card **left** (or tap **← 5 more minutes**).                                              | The card goes quiet. Elena gets “Ms. Chen is busy right now and will bring Sofia to the gate in 5 minutes.”                  |
| 21  | **Director** | Tap **+5 min**.                                                                                     | Sofia's card rings again.                                                                                                    |
| 22  | **Teacher**  | Swipe the card **right** (or tap **I’m ready →**).                                                  | The card clears. The parent gets no message.                                                                                 |
| 23  | **Parent**   | Sign in as **Elena Rossi** and slide **I’m at school**.                                             | Elena's pickup code opens. Sofia joins **Arrived** on the teacher's screen.                                                  |
| 24  | **Teacher**  | **Scan pickup code**, point the camera at Elena's code, then **Matches →** and **Confirm handoff**. | Sofia moves to **Picked up**.                                                                                                |

Step 24 needs a real camera. On a computer, stop after step 23.

If you did the optional “not sure” family: on the **Director**, tap **Claire enters the school zone**. Oliver's card rings the same way. Swipe right, sign in as **Claire Martin**, slide **I’m at school**, then scan and confirm.

## Part 4 · Wrap-up

| #   | Who                | Do                                                                    | Expect                                                   |
| --- | ------------------ | --------------------------------------------------------------------- | -------------------------------------------------------- |
| 25  | **Teacher**        | On **Pickup**, tap the **Picked up** tile, then **Pickup history →**. | Today's handoffs, latest first.                          |
| 26  | **Parent** (David) | On **Pickup**, tap **View pickup receipt**.                           | “Safely together.” with who picked up and who confirmed. |

## If something looks wrong

| Problem                                       | Fix                                                                                                                                                    |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The two screens don't update each other       | Both must use an address printed by the same `npm run demo`. On `/dev` the chip should say **Connected to the laptop**.                                |
| A phone can't open the Network address        | Put the phone and the computer on the same Wi-Fi. Some school and public networks block devices from reaching each other: use a phone hotspot instead. |
| The page shows old data or no photos          | Reload the page, then tap **Reset to the official demo** on `/dev`.                                                                                    |
| The slide or swipe does nothing on a computer | Turn on the phone view (see above) and reload.                                                                                                         |
| You want to start again                       | Tap **Reset to the official demo** on `/dev`.                                                                                                          |

More scenarios (three families already at the gate, offline, expired code) are at `/dev?tools=all`.
