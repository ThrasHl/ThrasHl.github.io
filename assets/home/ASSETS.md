# Home stage assets

Only `index.html` loads `home.css` and `home.js`. Home, About me, Blogs and Ramblings share curtain geometry and navigation transitions through `curtains.css` and `curtain-transition.js`.

## Curtain interaction

Desktop mouse movement opens the curtains in a centered rectangle occupying 80% of the viewport area, with each dimension equal to `sqrt(0.8)` of the viewport. The remaining outer frame closes them. On narrow screens (up to 700px), coarse pointers, and devices without hover, Home loads open and pointer position never closes the curtains. Clicking a navigation sign closes the curtains and locks interaction until navigation on both desktop and mobile. Keyboard navigation opens the stage; reduced-motion preferences disable motion. Blogs and Ramblings open on entrance while retaining the side curtains, valance and lower decoration; pointer position does not control their curtains.

## Artwork

- `actor.png`: original transparent character illustration generated with the built-in imagegen tool on 2026-12-01. Copied into this directory from the tool's generated output; no image editing was applied.
- `wood-sign.svg`, `velvet-grain.svg`, `braided-cord.svg`: original SVG artwork for the wood grain, cloth texture, and narrow gold braid. The braid enters small holes at the top of each board, runs behind it, and emerges below. Curtains, stage floor and speech bubble are drawn in CSS.
- Star patterns are decorative stage illustrations, not a sky chart for a specified observing time or location. The Big Dipper uses seven points; the Summer Triangle represents Vega, Deneb and Altair. Reference: https://science.nasa.gov/solar-system/skywatching/night-sky-network/summer-triangle-corner-altair/

## Fonts

- Creepster: https://github.com/google/fonts/tree/main/ofl/creepster — used for the wooden signs. License retained in `Creepster-OFL.txt`.
- Bangers: https://github.com/google/fonts/tree/main/ofl/bangers — used for the speech bubble. License retained in `Bangers-OFL.txt`.
- Both font files are served locally. No game font files or character artwork were copied.

## Character generation prompt

Use case: illustration-story. Asset type: transparent character cutout for a personal website theatrical stage. Create ONE original full-body MALE human cartoon theatre actor / vaudeville master of ceremonies, looking toward the viewer with a wonderfully expressive welcoming grin and raised eyebrows. Exaggerated classic American theatrical cartoon proportions inspired by the elastic acting and expressive silhouettes of SpongeBob and Tom and Jerry, but an ORIGINAL HUMAN character, not any existing character. Slim lanky body, oversized expressive face, long nose, swept dark hair, small curled moustache, burgundy tailcoat with gold trim, cream waistcoat, golden yellow bow tie, dark striped trousers, oversized glossy black shoes, white gloves. His body stands on the RIGHT, his extended arm points decisively toward the LEFT, index finger extended, inviting the audience to a menu there. The other hand holds a small black top hat by his hip. Three quarter view, playful bow / leaning pose, clear silhouette. Sophisticated hand-inked storybook game illustration, thick irregular dark outlines, warm textured cel shading, restrained antique crimson and gold palette, rich detailing but not photorealistic or 3D render. Warm theatre spotlight from above-left. Full character including complete feet and pointing fingertip in frame, generous transparent padding. Portrait-oriented asset. Background MUST be fully transparent. NO scenery, NO floor, NO signboards, NO ribbons, NO speech bubble, NO text, NO watermark.
