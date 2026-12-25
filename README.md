# Tanisha Sharma: Portfolio Website

My personal portfolio, which opens on an interactive koi pond. Feed the fish, bloom the flowers or switch to night, then scroll down for my skills, projects, experience and contact details.

[![Built with React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)

**[Visit the live site](https://tanishasharma01.github.io/Portfolio-Website/)**

![The koi pond opening screen by day, with koi, two ducks and the words "Hello, it's Tanisha"](docs/screenshots/pond-day.jpg)

## How it was designed

I redesigned this site using **[Ivy by FLORA](https://flora.ai)** connected with **[Claude](https://claude.com)**. The pond began as a standalone page, and Claude Code then helped me build it into my existing React site and restyle every section to match.

## Features

- **Interactive pond:** koi and ducks swim around, react to your cursor and come over when you click the water to feed them.
- **Painted water:** the ripples, light and reflections are drawn live with WebGL2, and my name is painted into the water.
- **Flower bloom:** a button opens the flowers around the bank.
- **Night mode:** the moon button turns the whole site to night, with a moon and fireflies on the pond.
- **Made for phones too:** the layout adapts to small screens. Swipe to scroll and tap to feed.
- **Considerate by default:** the pond pauses when it is off screen, lowers its resolution on slower devices, respects reduced-motion settings and falls back to a still picture without WebGL2.
- **Contact form:** messages are sent through EmailJS, so no server is needed.

| Night mode | Projects | Phone |
|---|---|---|
| ![The pond at night with a moon](docs/screenshots/pond-night.jpg) | ![The projects section](docs/screenshots/projects.jpg) | <img src="docs/screenshots/pond-phone.jpg" alt="The pond on a phone" width="180"> |

## Run it locally

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
git clone https://github.com/TanishaSharma01/Portfolio-Website.git
cd Portfolio-Website
npm install
npx vite
```

Then open <http://localhost:5173/Portfolio-Website/>. The `/Portfolio-Website/` part is required.

> `npm run dev` starts an older Express server that the published site does not use, and it fails on macOS. Use `npx vite` instead.

To build the site and preview the result:

```bash
npm run build
npx vite preview
```

## Built with

- **React 18 and TypeScript** for the page
- **WebGL2 and plain JavaScript** for the pond
- **Tailwind CSS** for styling
- **Framer Motion** for the scroll-in effects
- **EmailJS** for the contact form
- **Vite** for development and builds

## Project structure

```text
client/
├── index.html              Page title, description and icon
├── public/pond/            The pond
│   ├── main.js             Setup, drawing and controls
│   ├── life.js             How the koi, ducks and petals move
│   ├── shaders.js          Water, light and night effects
│   └── assets.js           The artwork
└── src/
    ├── index.css           Day and night colours, fonts and pond layout
    ├── pages/home.tsx      Puts the sections together
    └── components/         Navigation and one file per section
```

## Make changes

| To change | Edit |
|---|---|
| Number of koi and ducks, resume link, greeting | `client/src/components/hero-section.tsx` |
| About text and stats | `client/src/components/about-section.tsx` |
| Skills | `client/src/components/skills-section.tsx` |
| Projects | `client/src/components/projects-section.tsx` |
| Experience, education, certifications | `client/src/components/experience-section.tsx` |
| Contact details and form | `client/src/components/contact-section.tsx` |
| Colours for day and night | `:root` and `.dark` in `client/src/index.css` |

To add a section, create a component in `client/src/components/`, add it to `client/src/pages/home.tsx`, and add its link to `navigation.tsx`.

## Deployment

Every push to `master` builds the site and publishes it to GitHub Pages through [this workflow](.github/workflows/deploy.yml).

## Acknowledgments

- [Ivy by FLORA](https://flora.ai) and [Claude](https://claude.com) for the redesign
- [shadcn/ui](https://ui.shadcn.com/) and [Radix UI](https://www.radix-ui.com/) for UI components
- [Lucide](https://lucide.dev/) for icons
- [Unsplash](https://unsplash.com/) for project photos

---

Made by [Tanisha Sharma](https://github.com/TanishaSharma01)
