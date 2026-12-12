# Home stage assets

Only `index.html` loads `home.css` and `home.js`. Home, About me, Blogs and Ramblings share curtain geometry and navigation transitions through `curtains.css` and `curtain-transition.js`.

## Curtain interaction

Desktop mouse movement opens the curtains in a centered rectangle occupying 80% of the viewport area, with each dimension equal to `sqrt(0.8)` of the viewport. The remaining outer frame closes them. On narrow screens (up to 700px), coarse pointers, and devices without hover, a direct visit to Home starts open and pointer position never closes the curtains. Returning from another page still plays the entrance. Keyboard navigation opens the stage; reduced-motion preferences disable motion.

Load `curtain-transition.js` in the head before the stage is rendered. Only Home marks this script with `data-home`. Internal clicks close the curtains before navigation. New pages and history restores play the same explicit opening keyframes. The left panel's completion events control navigation and unlocking, with timers as a fallback. Blogs, Ramblings and articles keep their side curtains, valance and bottom decoration; About me retracts them completely.

## Artwork

- `actor.png`: original transparent character illustration generated with the built-in imagegen tool on 2026-12-01. Copied into this directory from the tool's generated output; no image editing was applied.
- `wood-sign.svg` contains only the wood and screws. `hanging-signs.css` draws one continuous `.braided-cord` using `braided-cord.svg`, with a knot and tassel at its lower end. A mask on each board reveals the same braid at the centered upper and lower eyelets. `home.css` tilts the signs with `skewY` to keep both eyelets on that vertical axis.
- Curtains, stage floor and speech bubble are drawn in CSS. `velvet-grain.svg` supplies the cloth texture.
- Star patterns are decorative stage illustrations, not a sky chart for a specified observing time or location. The Big Dipper uses seven points; the Summer Triangle represents Vega, Deneb and Altair. Reference: https://science.nasa.gov/solar-system/skywatching/night-sky-network/summer-triangle-corner-altair/

## Fonts

- Creepster: https://github.com/google/fonts/tree/main/ofl/creepster — used for the wooden signs. License retained in `Creepster-OFL.txt`.
- Bangers: https://github.com/google/fonts/tree/main/ofl/bangers — used for the speech bubble. License retained in `Bangers-OFL.txt`.
- Both font files are served locally. No game font files or character artwork were copied.

## Character generation prompt

Use case: illustration-story. Asset type: transparent character cutout for a personal website theatrical stage. Create ONE original full-body MALE human cartoon theatre actor / vaudeville master of ceremonies, looking toward the viewer with a wonderfully expressive welcoming grin and raised eyebrows. Exaggerated classic American theatrical cartoon proportions inspired by the elastic acting and expressive silhouettes of SpongeBob and Tom and Jerry, but an ORIGINAL HUMAN character, not any existing character. Slim lanky body, oversized expressive face, long nose, swept dark hair, small curled moustache, burgundy tailcoat with gold trim, cream waistcoat, golden yellow bow tie, dark striped trousers, oversized glossy black shoes, white gloves. His body stands on the RIGHT, his extended arm points decisively toward the LEFT, index finger extended, inviting the audience to a menu there. The other hand holds a small black top hat by his hip. Three quarter view, playful bow / leaning pose, clear silhouette. Sophisticated hand-inked storybook game illustration, thick irregular dark outlines, warm textured cel shading, restrained antique crimson and gold palette, rich detailing but not photorealistic or 3D render. Warm theatre spotlight from above-left. Full character including complete feet and pointing fingertip in frame, generous transparent padding. Portrait-oriented asset. Background MUST be fully transparent. NO scenery, NO floor, NO signboards, NO ribbons, NO speech bubble, NO text, NO watermark.
