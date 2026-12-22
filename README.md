# 2083

Portfolio of Brendan McCormick, built with [Astro](https://astro.build) as a fully static site.

## Development

```sh
nix run .#serve        # astro dev on http://localhost:4321
nix run .#serve-prod   # production build, served locally
nix build              # noindex preview build in ./result
nix build .#prod       # production build (canonical URLs, sitemap, robots)
```

Without Nix: Node 24, then `npm ci` and `npm run dev`.

## Tests

Inside `nix develop` (Chromium and lychee come from nixpkgs):

```sh
npm run build              # the tests use dist/
npm test                   # Playwright: navigation, carousel, lightbox, axe, screenshots
npm run test:links         # lychee on dist/
npm run test:lighthouse    # Lighthouse CI budgets (LCP, page weight, JS)
BASE_URL=https://… npm test   # against a deployed site instead
```

After an intended visual change, regenerate the screenshots with `npx playwright test visual --update-snapshots`. `@playwright/test` must match `playwright-driver` in nixpkgs: bump both together with `flake.lock` (Dependabot leaves it alone).

The axe checks skip `color-contrast` and `target-size` on purpose: the light greys and the small works menu keep the look of the old site.

## Content

Each work is a folder in `src/content/works/<slug>/`: an `index.md` plus its images, at full resolution. The build generates every size and format. The schema in `src/content.config.ts` validates the front matter:

Image paths are relative to `index.md`. Images can be grouped in subfolders, for example `src/content/works/diaspora/images/`.

Diaspora's individual items live under `src/content/works/diaspora/items/<item-number>/`, using zero-padded folders from `001` to `202`. Each item has an `index.md` with its item number, location, latitude, longitude, location precision, and image list. Coordinates are validated against latitude/longitude ranges; use `approximate` when the marker represents a city rather than an exact public location.

The Diaspora page renders a local Leaflet map using low-detail Natural Earth land outlines and clusters nearby markers. Item records and map presentation are separate; adjust marker and map colors in `src/components/DiasporaMap.astro`. The map does not request external map tiles.

```yaml
title: Tyre fragments
location: Sheikh Zayed Road _ E11   # optional, shown above the title
description: One or two sentences, used for search engines and link previews.
year: 2017                          # optional
materials: [tyre fragments]         # optional
dimensions: ["50 × 50 × 5 cm"]      # optional
infoOnRequest: true                 # optional, adds an enquiry link
cover:
  src: ./cover.jpg
  alt: Description of the image
gallery:
  - src: ./tyre_01.jpg
    alt: Description of the image
  - video: ./chalk_04               # chalk_04.mp4 and chalk_04.webm in the same folder
    poster: ./chalk_04-poster.jpg
    alt: Description of the video
```

The body of `index.md` is the text of the work, in Markdown.

The carousel order is maintained centrally by `WORK_ORDER` in `src/lib/site.ts`. Add, remove, or reorder work slugs there rather than adding position fields to each work's front matter.

## Deploy

GitHub Actions builds with Nix and deploys with [muelle](https://github.com/haztecaso/muelle): `master` goes to *next*, `v*` tags to production, and every other branch to its own preview. Only tag builds use `.#prod`; the rest are `noindex`. After each deploy CI runs the tests above against the deployed URL; Dependabot PRs, which are not deployed, run them on a local build.
