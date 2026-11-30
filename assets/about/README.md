# About me visual assets

This page uses its own `about.css` and `about.js`, plus `curtains.css` and `curtain-transition.js` shared with Home.

- Typography: Inter, from https://github.com/google/fonts/tree/main/ofl/inter. The unmodified font file is stored as `Inter.ttf`; its license is preserved in `Inter-OFL.txt`.
- Visual inspiration: https://brittanychiang.com/ — restrained typography, soft slate text, subtle link cards and compact icon links. The implementation here is original and preserves the existing personal content.
- The background is an original procedurally drawn star field, with slow rotation, brightness variation, and slight stellar color differences. It is decorative rather than an astronomical map for a specific time and location.
- Entrance and exit curtains use Home's geometry, material and gold cords. Both side panels move completely beyond the viewport on entrance; the valance and lower decoration move out vertically. These movements reverse before internal navigation, with interaction locked until departure. Pointer position never controls the About me curtains.
- Icons are inline SVG drawings. Email addresses and GitHub URL are retained from the existing page.
