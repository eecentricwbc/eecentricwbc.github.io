# Research project page

A blank, anonymous academic project-page template with the Nerfies/Bulma layout used by many research project sites, including Flying Hand.

## Edit the page

- Edit `index.html` to fill in the project title, abstract, method, and experiments.
- Put videos in `static/videos/` and figures in `static/images/` (create these folders when needed).
- Replace a media placeholder with, for example:

```html
<video controls muted playsinline preload="metadata" src="./static/videos/teaser.mp4"></video>
```

- Replace each disabled resource button with a link when that resource is available:

```html
<a class="button is-normal is-rounded is-dark" href="./static/pdf/paper.pdf">Paper</a>
```

- Keep the author line anonymous during anonymous review.
- The BibTeX section is hidden until a public citation is available.
- The page requests no search indexing while it is a placeholder. Remove the robots meta tag when ready.
- Adjust `static/css/template.css` to change spacing or appearance.
- The site has no JavaScript, analytics, external font requests, or build dependencies.

## GitHub Pages

In this repository's **Settings → Pages**, select **Deploy from a branch**, then **main** and **/ (root)**, and save.

The intended public address is https://eecentricwbc.github.io/ .

## Template attribution

The layout and `static/css/index.css` are adapted from [Nerfies](https://github.com/nerfies/nerfies.github.io), by the Nerfies website contributors, under [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/). This adaptation removes all paper-specific content and adds empty media placeholders and responsive adjustments. The adapted website template is distributed under the same license.

`static/css/bulma.min.css` is Bulma v0.9.1 by Jeremy Thomas and contributors, distributed under the MIT license; see `BULMA-LICENSE.txt`.

Reference layout: https://lecar-lab.github.io/flying_hand/ . No Flying Hand paper, author details, photos, or videos are included.
