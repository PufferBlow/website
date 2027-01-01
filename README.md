<div align="center">

<img src="./public/pufferblow-logo.svg" width="120" alt="Pufferblow logo" />

# Pufferblow Website

**The public website for Pufferblow, at [pufferblow.space](https://pufferblow.space).**

[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue?style=flat-square)](LICENSE)
[![Node](https://img.shields.io/badge/node-20%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind](https://img.shields.io/badge/Tailwind-4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![GitHub Stars](https://img.shields.io/github/stars/PufferBlow/website?style=flat-square&color=yellow)](https://github.com/PufferBlow/website/stargazers)

</div>

---

## Overview

One page that shows what Pufferblow is, with the app's own screens rebuilt to work on the page, plus the terms and the privacy policy. It is a React + Vite app that builds to a static `dist/`.

The documentation is not hosted here. It lives in [`pufferblow/docs`](https://github.com/PufferBlow/pufferblow/tree/main/docs), and the site links to it.

### Rules for what the page says

- **Show the app as it is.** The screens are live, not pictures or recordings. They are in `src/app-ui/` and copy the client's layout, wording and classes. Do not draw a screen or a control the client doesn't have. People and messages may be made up. A control that isn't rebuilt is drawn but can't be pressed (`Still` in `parts.tsx`).
- **Always the desktop app.** The app is made for desktops. On a smaller screen its screens are scaled down whole (`Scaled.tsx`), never rearranged, so the page doesn't suggest a phone version.
- **Claim only what is built.** The list under "Implemented" in the [roadmap](https://github.com/PufferBlow/pufferblow/blob/main/docs/roadmap.md) is the reference. The page doesn't list what is missing or planned; it links to the roadmap.
- **Follow the client.** When one of these screens changes in the [client](https://github.com/PufferBlow/client), change it here too, and retake `public/og-image.png`, the picture that link previews show.

---

## Project Layout

Pufferblow is made up of six repositories that work together:

| Repository | Language | Role |
|---|---|---|
| **[pufferblow](https://github.com/PufferBlow/pufferblow)** | Python / FastAPI | Control plane — REST API, auth, storage, federation |
| **[client](https://github.com/PufferBlow/client)** | TypeScript / React / Electron | Desktop and web client |
| **[media-sfu](https://github.com/PufferBlow/media-sfu)** | Go / Pion WebRTC | Media plane — WebRTC voice forwarding |
| **[pypufferblow](https://github.com/PufferBlow/pypufferblow)** | Python | Official SDK and bot framework |
| **[spines](https://github.com/PufferBlow/spines)** | TypeScript / CSS | Design language shared by the client and this site |
| **website** (this repo) | TypeScript / React / Vite | The public website |

---

## Routes

| Path | Page |
|---|---|
| `/` | Home |
| `/terms` | Terms & conditions |
| `/privacy` | Privacy policy |

---

## Tech Stack

| Layer | Library |
|---|---|
| UI framework | React 19 + React Router v7 (client-side, `react-router-dom`) |
| Styling | Tailwind CSS v4 |
| Build | Vite 7 |
| Language | TypeScript 5 |

No server-side rendering: the site is one static bundle.

---

## Development Setup

### Prerequisites

- Node.js 20 or later
- npm 10 or later

### Install dependencies

```bash
npm install
```

### Run the dev server

```bash
npm run dev
```

Opens at `http://localhost:5173`. The client's dev server uses the same port, so run one at a time.

### Production build

```bash
npm run build
```

Produces a fully static `dist/`. Serve it with any static host — Caddy, nginx, Cloudflare Pages, GitHub Pages, S3, etc. There is no server component.

---

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start the Vite dev server on port 5173 |
| `npm run build` | Type-check, then build static output to `dist/` |
| `npm run preview` | Serve `dist/` locally on port 4173 |
| `npm run typecheck` | Run TypeScript without emitting |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code with Prettier |

---

## Project Structure

```
website/
├── public/
│   └── (favicons, manifest, og-image, sitemap, robots, security.txt)
├── src/
│   ├── app-ui/                 The app's screens, rebuilt for the page, and the made-up people in them
│   ├── components/             SiteChrome (nav, footer), LegalShell, PufferblowBrand
│   ├── hooks/                  Small browser-side hooks
│   ├── pages/                  One file per route (Home, Terms, Privacy, NotFound)
│   ├── app.css                 Page base styles (tokens, text and buttons come from @pufferblow/spines)
│   └── main.tsx                Router root
├── index.html
└── vite.config.ts
```

---

## Deployment

`npm run build` produces a static `dist/` directory. There is no server component, no database, no API. Drop the directory behind any static host:

### Cloudflare Workers (pufferblow.space)

`wrangler.jsonc` serves `dist/` as static assets, with single-page-app fallback so `/terms` and `/privacy` resolve on refresh, and binds the custom domains `pufferblow.space` and `www.pufferblow.space` (the zone must be on the same Cloudflare account).

```bash
npm run build
npx wrangler login      # once
npm run deploy          # build + wrangler deploy
```

Security and cache headers live in `public/_headers`; `robots.txt` and `sitemap.xml` are in `public/`.

The site makes no requests to other hosts at runtime.

---

## Contributing

Contributions are welcome. Please open an issue before starting work on a non-trivial change so we can discuss approach.

1. Fork the repository
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "feat: describe the change"`
4. Open a pull request against `main`

---

## License

Released under the [GNU General Public License v3.0](LICENSE).
