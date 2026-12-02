# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Static personal portfolio — single HTML page, no build step, no dependencies. Run by opening `index.html` directly or with `python -m http.server 8000`.

## Structure

- `index.html` — complete page markup; all sections (hero, about, skills, projects, certifications, education, contact) live here
- `style.css` — CSS custom properties on `:root`, responsive grid/flex layouts, breakpoint rules at 1400/900/700/390px, reduced-motion support
- `script.js` — DOM interactions only: mobile menu toggle, IntersectionObserver reveal animations, active-nav tracking via scroll position, mailto form handler, back-to-top button
- `assets/` — `profile.jpg` (replaceable), `favicon.png`

## Running Locally

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

No npm, no bundler, no test runner.

## Key Conventions

- **Design tokens** are CSS variables on `:root` — change the palette there. Accent color is `--accent: #A6B397`.
- **Profile photo**: put your image at `assets/profile.jpg`. The fallback (initials "V.") shows automatically if the image fails to load or has zero dimensions.
- **Projects section**: project cards sit inside `.projects-grid`. Each card is an `<article class="project-card">` — duplicate or remove freely. Add screenshots as `<img>` inside `.project-art`.
- **Certifications**: each cert is a `.cert-item` with optional verification links on the title and the arrow symbol.
- **Contact form**: uses `mailto:` via JavaScript — no backend. The recipient email (`vanshgrowws@gmail.com`) appears in both `index.html` and `script.js`; update both if changed.

## Deploy

Site deploys as plain static files to any host (Netlify, Vercel, GitHub Pages). Set root/publish directory to `.` — no build command needed.
