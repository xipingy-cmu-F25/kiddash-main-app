# Slides

The presentation deck. It lives inside `public/`, so it is published together with the app, at `…/slides/`. Being on the same site as the app is what lets the embedded demo work without storage limits.

## Open it

| Running        | Address                                  |
| -------------- | ---------------------------------------- |
| `npm run dev`  | http://localhost:5173/slides/index.html  |
| `npm run demo` | https://localhost:5173/slides/index.html |
| Published site | `<site address>/slides/`                 |

Left and Right arrows move between slides. `#3` at the end of the address opens slide 3.

## Files

- `index.html`: the slides. Each `<section class="slide">` is one slide.
- `slides.css`: the look. Colours are copied from `design/tokens.css`.
- `slides.js`: moving between slides and sizing the phones.

The title and thank-you slides are placeholders. Replace them with the real deck, and put images in this folder.

## The live demo slide

It embeds the real app twice: `../teacher` and `../parent`. Both frames are the same browser on the same site, so they share the app's data: the parent slides “I’m at school” and the teacher's Arrived count changes, with no server.

- **Before presenting**, press **Demo director** and tap **Reset to the official demo**. It opens in a new tab and resets both phones.
- **Follow [USER_FLOW.md](../../USER_FLOW.md)** for what to tap. On one computer the teacher scans with **Use demo code for Justin**, so the parent must be David Han (the default).
- **To switch the parent account**, use the PARENT menu inside the right-hand phone.
- Arrow keys pressed while a phone has focus go to the app. Click the ‹ › buttons in the corner to change slide.
- Use **Chrome**. If a phone looks stuck, press **Reload both phones**.

Keep a backup: run the project locally and open the same address on `localhost`, in case the room has no network.
