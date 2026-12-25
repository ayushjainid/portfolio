<div align="center">
  <img alt="Logo" src="https://raw.githubusercontent.com/ayushjainid/portfolio/main/src/images/logo.png" width="100" />
</div>
<h1 align="center">
  Portfolio Website Version 1
</h1>
<p align="center">
  The first version of <a href="https://ayushjain.dev" target="_blank">ayushjain.dev</a> built with <a href="https://www.gatsbyjs.org/" target="_blank">Gatsby</a> and hosted with <a href="https://www.netlify.com/" target="_blank">Netlify</a>
</p>
<p align="center">
  Thanks to Brittany for the source code:
  <a href="https://github.com/bchiang7/v4" target="_blank">v4</a>.
</p>

You can fork this repo. Please give proper credit to Brittany Chiang by linking back to [brittanychiang.com](https://brittanychiang.com).

<p align="center">
  <a href="https://app.netlify.com/sites/ayushjainid/deploys" target="_blank">
    <img src="https://api.netlify.com/api/v1/badges/1963b488-7b78-48c9-9e2d-6fb5e47ab3af/deploy-status" alt="Netlify Status" />
  </a>
</p>

![demo](https://raw.githubusercontent.com/ayushjainid/portfolio/main/src/images/demo.png)

## 🪐 Designs

The site can show any design it has had. Each one lives in `src/designs/<id>/` and is listed in
[`src/designs/registry.js`](src/designs/registry.js).

| Design       | Id        | Year | Notes                                                      |
| ------------ | --------- | ---- | ---------------------------------------------------------- |
| Gravity well | `gravity` | 2026 | Default. Vertical space-time portfolio with a planet rail. |
| Classic      | `classic` | 2023 | The original site, archived unchanged in `src/components`. |

- **Pick the live design** with the `GATSBY_SITE_DESIGN` environment variable at build time,
  for example `GATSBY_SITE_DESIGN=classic npm run build`. On Netlify, set it under
  Site configuration, Environment variables. Without it, the site uses `DEFAULT_DESIGN`.
- **Preview any design** at `/designs/<id>/`, or see them all at `/designs/`. Preview pages
  aren't indexed by search engines.
- **Add a design** by building its `Home.js` and `pages/` under `src/designs/<id>/`, adding its component to
  `src/designs/index.js` and an entry to `registry.js`.

The live design also supplies the writing, tag, archive and 404 pages, from its `pages/` folder.
Switching to Classic brings back all of its pages, not only the home page.

## 🛠 Installation & Set Up

1. Install the Gatsby CLI

   ```sh
   npm install -g gatsby-cli
   ```

2. Install and use the correct version of Node using [NVM](https://github.com/nvm-sh/nvm)

   ```sh
   nvm install
   ```

3. Install dependencies

   ```sh
   yarn
   ```

4. Start the development server

   ```sh
   npm start
   ```

## 🚀 Building and Running for Production

1. Generate a full static production build

   ```sh
   npm run build
   ```

1. Preview the site as it will appear once deployed

   ```sh
   npm run serve
   ```

## 🎨 Color Reference

| Color          | Hex                                                                |
| -------------- | ------------------------------------------------------------------ |
| Navy           | ![#0a192f](https://via.placeholder.com/10/0a192f?text=+) `#0a192f` |
| Light Navy     | ![#112240](https://via.placeholder.com/10/0a192f?text=+) `#112240` |
| Lightest Navy  | ![#233554](https://via.placeholder.com/10/303C55?text=+) `#233554` |
| Slate          | ![#8892b0](https://via.placeholder.com/10/8892b0?text=+) `#8892b0` |
| Light Slate    | ![#a8b2d1](https://via.placeholder.com/10/a8b2d1?text=+) `#a8b2d1` |
| Lightest Slate | ![#ccd6f6](https://via.placeholder.com/10/ccd6f6?text=+) `#ccd6f6` |
| White          | ![#e6f1ff](https://via.placeholder.com/10/e6f1ff?text=+) `#e6f1ff` |
| Green          | ![#64ffda](https://via.placeholder.com/10/64ffda?text=+) `#64ffda` |
