# Portraits

Every student, guardian and teacher in the demo has a photo portrait here, 192 × 192. **None of them shows a real person.**

- **Four from Figma** (`justin.jpg`, `sofia.jpg`, `noah.jpg`, `david.jpg`): the portraits in the Figma file (`Photo / Justin`, `Sofia`, `Noah`, `David`, nodes 14-52 to 14-58). AI-generated assets made for this prototype (design-system §6).
- **Everyone else** (`<id>.jpg`, e.g. `stu_ava.jpg`, `g_mei_wong.jpg`, `staff_chen.jpg`): AI-generated faces by [Generated Photos](https://generated.photos), taken from the public “100,000 Faces” set (mirror: github.com/ozgrozer/100k-faces). `SOURCES.txt` lists which file each one came from.

## Licence: read before reusing

Generated Photos' free terms allow **personal and non-commercial use only**, and ask for a visible, clickable credit, “Photos by Generated.Photos”, wherever the images are used. The app shows that credit on the start page. This fits a class prototype. If Kiddash is ever published commercially, buy a licence or replace these files. Check the current terms at generated.photos before relying on this note.

## How they are used

The seed (`kiddash-mock-backend/src/seed.js`) points each person's `avatarUrl` at the Figma photo if there is one, otherwise at `/portraits/<id>.jpg`. If a file is missing or fails to load, the app shows the person's initials instead.
