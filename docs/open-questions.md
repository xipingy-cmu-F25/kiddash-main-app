# Open questions

Conflicts found between the Figma file, the web style guide and the existing mock backend, plus decisions the team should confirm. Each has a **default** that the docs already use, so work can continue. When one is decided, update the linked doc and mark it ☑ here.

| # | Question | Where they disagree | Default used in the docs | Status |
|---|---|---|---|---|
| Q1 | Which source wins when Figma and the web style guide disagree? | Figma style guide is v1.0 (16 Nov). Web guide is v1.3 (23 Nov) and newer. | Figma wins for screens, copy and flows. Web `kiddash.css` wins for component CSS details. | ☑ Xiping: OK |
| Q2 | What color is the default primary button? | Figma §07: “Primary action: coral (clay) surface”; Figma palette: honey = “Primary Scan action”. Web color page labels honey “Primary action”, and `.kd-button` defaults to honey with clay as `.decision`. | No default. Variants are named by purpose: `scan` = honey (Scan pickup code), `primary` = clay (Confirm handoff, Send update, other decisions), `secondary` = mist. | ☑ Xiping: yellow only for Scan; coral for the main commit button of a task (e.g. Confirm handoff, Send update). |
| Q3 | Bottom-nav selected style | Figma: “visible selected marker”. Web v1.3 replaced its sage underline with a mist glyph background + bold label. | Web v1.3 (mist glyph background + bold). | ☐ |
| Q4 | Approaching-response button labels | Figma T19: “← Wait” / “Ready →”. Web specimen: “Need a minute” / “Getting ready”. | Figma labels. | ☐ |
| Q5 | Attention card action cue | Figma: “Reply →”. Web specimen: “Read & reply”. | Figma (“Reply →”). | ☐ |
| Q6 | How does a user pick Teacher vs Parent? | Figma has no start/login screen; headers differ by role. | ~~Plain start page~~ → login-style start page with **Teacher / Parent** variations, demo accounts, no password (product-spec §3.1). | ☑ Xiping: simple login-like start page with Teacher and Parent variations |
| Q7 | Where do we host the demo? | Not specified. | GitHub Pages from `main` (free, works with the repo already on GitHub). Vercel if preview-per-PR is wanted. | ☐ |
| Q8 | Screen IDs are inconsistent inside Figma | Teacher frames T19/T20/T10/T05b/T05c carry labels T22/T23/T24/T26/T27, and T22–T24 are reused for conversation screens. The parent flow notes on page 01 still use some v1 numbers (P10/P11/P12/P13 for late update and messages). | Use the **frame name** (T19, T20, T10, T05b, T05c; T22 = Noah chat, T23 = David chat, T24 = Grade 1) and the integrated parent frames (P01–P27). Worth renaming the labels in Figma. | ☐ |
| Q9 | Demo handoff time | T07 says “Today, 3:15 PM”; parent P09/P24 say “3:24 PM”. | App shows the clock-driven API time (3:15 PM in the `justin-picked-up` scenario). | ☐ |
| Q10 | Static counts in Figma | T07 and E05 still show “2 Attention” after the change, and T07 shows 12/8 next to “7 children still at school”. | Ignore: counts always come from the API (T07 shows 13 picked up / 7 remaining). | ☐ |
| Q11 | Spacing and radius tokens | Figma documents 4–64 spacing and radii 8/12/16/24/28/32. Web adds spacing 20/40/56 and names radii sm/md/lg/pill. | Superset of both in `design/tokens.css`. | ☐ |
| Q12 | Real camera scanning in the MVP? | Figma shows a camera scanner; the web guide excludes camera integration. | **Real camera in the MVP** (getUserMedia + QR decoding), with manual entry and demo-pass fallbacks (product-spec §4.3). | ☑ Xiping: yes, real camera in the MVP |
| Q13 | Stack details | Brief says TS/JS + React. | Vite 8, React 19, TypeScript 6 strict, React Router 7, CSS Modules, Vitest, Playwright, npm, Node 22. See roadmap M0. | ☐ |
