# Kiddash frontend

React + Vite + TypeScript app for the Kiddash prototype. It implements the
[Kiddash Design System v1.3](https://zexinlyu-cmu-f25.github.io/f26-fall-early-education-styleguide/)
as components and talks to `../kiddash-mock-backend`.

```sh
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build in dist/
```

## Structure (atomic design)

```
src/
  styles/        tokens.css (all design tokens), fonts, base, typography, layout, responsive
  assets/        logo, 14 icons, Nunito Sans
  components/
    atoms/       Button, TextLink, IconButton, Icon, Chip, Avatar, Spinner, Logo, Input/Textarea/Select, Choice, Text
    molecules/   Field, SearchField, CountTile, ListRow, AttentionCard, MessageBubble, Notice, EmptyState,
                 OpenRow, ArrivalStatus, SearchResult, MenuButton, ProgressSteps, IdentityPair
    organisms/   AppHeader, BottomNav, CountSelector, ArrivalQueue, ApproachingResponse, Dialog, ReplyDialog,
                 Scanner, GuardianMatch, PickupPass, JourneyScene, CampusMap, SummaryCard
    templates/   PhoneScreen (header + scrolling content + pinned action + bottom nav)
  api/           client.ts (the only backend import), types.ts, useApiQuery.ts
  pages/         home, teacher, parent, styleguide
```

Rules:

- Each component has its own folder with a `.tsx` and a `.css` file. Class names are the style guide's `.kd-*` names.
- Components read tokens from `styles/tokens.css`. Don't hard-code colours, spacing or radii.
- Atoms import nothing from other levels. Molecules import atoms. Organisms import both. Pages compose organisms inside a template and are the only place that calls the API.
- Import from the level's index: `import { Button } from '@/components/atoms'`.

## Routes

| Route | Screen |
|---|---|
| `#/` | Launcher: choose a role, reset demo data |
| `#/teacher/pickup` | T01 board · T02 arrival order · T03 still at school · T04 / T21 history · E01 search · T19 → T20 and T09 → T10 replies · T05 → T08 scan, identity check, handoff |
| `#/parent/pickup` | P01–P07, P09–P12, P16, driven by `getToday().stage` |
| `#/parent/code` | P08 pickup pass |
| `#/styleguide` | Foundations, atoms, molecules, organisms |

Teacher Map / Chat / Alerts and parent Chat show a "not built yet" page.

Open the teacher and parent routes in two tabs: they share the mock's `localStorage`, so each side updates when the other acts.

Screen codes (T01, P03, …) are the frame names in the Figma file. Where Figma and the style guide differ, components follow the style guide: its rounded icon set, its journey illustration, initials instead of portraits, and Clay for "Confirm handoff".
