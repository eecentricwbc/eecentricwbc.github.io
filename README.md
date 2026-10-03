# End-Effector-Centric Whole-Body Predictive Control

Project website for **End-Effector-Centric Whole-Body Predictive Control for Quadrotor Aerial Manipulation**.

Public website: https://eecentricwbc.github.io/

## Current release

- Anonymous paper PDF and original paper figures.
- Supplementary experimental video with chapter navigation and embedded captions.
- Simulation and hardware tracking results from Table II.
- C1 mechanical design archive: 40 SolidWorks parts, 5 assemblies, and 2 STEP files.
- Standalone arm STEP model and a file manifest with SHA-256 checksums.

**Controller implementation code is not included.**

The paper reports 0.258 N contact-force RMSE. The video documents a separate trial and reports 0.277 N. The page explicitly distinguishes these trials.

## Edit and preview

Edit `index.html` and `static/css/template.css`. Video chapter controls are in `static/js/site.js`. All assets are served locally, without external fonts, trackers, or build dependencies.

Run `python3 -m http.server 8765` in this directory and open `http://localhost:8765`.

GitHub Pages uses the `main` branch and repository root. `.nojekyll` keeps the site as plain static files. The anonymous author line and no-index metadata are retained from the original review template.

## Research assets

- Paper source version: `ICRA_2027_WBC_for_aerial_manipulation (26).pdf`
- Video source version: `supplementary_compact_v3.mp4`
- Hardware source package: `C1`

The PDF, MP4, and original CAD files are copied without changes. Hardware archive integrity is checked against the supplied files. Full SolidWorks assembly rebuilding has not been verified; see `static/hardware/README.txt`.

## Template attribution

The layout and `static/css/index.css` are adapted from [Nerfies](https://github.com/nerfies/nerfies.github.io), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Changes include the project content, navigation, responsive styling, result table, video chapters, and hardware resources. The adapted website template retains that license.

Bulma v0.9.1 is distributed under MIT; see `BULMA-LICENSE.txt`. Website template licenses do not apply to the paper, experimental media, or CAD files. No additional license is granted for those materials in this release.

## Large media delivery

The original video and CAD archive are stored as lossless binary parts under `static/media/` to accommodate the connected upload interface. The browser fetches these parts on demand and assembles the original file in memory. Video playback and the complete CAD download require JavaScript; the paper and standalone STEP model use direct links. No external hosting service is involved. `static/media/manifest.json` records the original size and SHA-256 digest. The assembled byte streams are checked against the originals before publication. Keep all numbered parts when updating a resource.
