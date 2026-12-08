# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Static personal portfolio — single HTML page, no build step, no dependencies. Run by opening `index.html` directly or with `python -m http.server 8000`.

## Structure

- `index.html` — complete page markup; all sections (front page, projects, report, certificates, contact, wire ticker) live here
- `style.css` — CSS custom properties on `:root` (`--accent: #C34424`, Bodoni Moda / DM Sans / IBM Plex Mono), retro editorial publication layouts, breakpoint rules at 1400/900/700/390px, reduced-motion support
- `script.js` — DOM interactions: sets `html.js` on load (the gate for all `.reveal` hidden states, so content is never invisible with JS off), page entrance, a single rAF-throttled `scroll` listener that drives both the progress bar and the sticky-header `body.scrolled` state, custom cursor (header/nav links return early in delegation so they keep the native pointer), mobile menu toggle, one **shared** `IntersectionObserver` (`revealElements()`) reused by the page body and the GitHub archive renderer, active-nav tracking, mailto form handler, back-to-top button, GitHub auto-archive integration (username: `vaanssxh`, 30-min localStorage cache)
- `assets/` — `profile.jpg` (replaceable), `favicon.png`

## Running Locally

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

No npm, no bundler, no test runner.

## Key Conventions

- **Design tokens** are CSS variables on `:root` — change the palette there. Key tokens: `--bg: #F2EEE5` (paper), `--text: #191713` (ink), `--accent: #C34424` (vermilion), `--text-secondary: #81796F` (muted), `--border: #B9B0A2`, `--border-soft: #D5CFC3`.
- **Fonts**: `--serif: 'Bodoni Moda'` (display), `--sans: 'DM Sans'` (body), `--mono: 'IBM Plex Mono'` (labels/kickers). Loaded via Google Fonts with system fallbacks.
- **Profile photo**: put your image at `assets/profile.jpg`. The fallback (initials "V.") shows automatically if the image fails to load or has zero dimensions.
- **Front page**: `.front-masthead` (oversized name + identity strip), `.front-byline`, `.front-body` grid (content + optional sidebar at 1400px+), `.front-sidebar` (INDEX / CONNECT / COLOPHON columns).
- **Projects section**: one unified section. Two hand-authored `.featured-story` entries (001 Finaurial with a CSS-built `.project-visual`, 002 Univxrse with a real `.project-media` image + CSS `.project-media-fallback`). Below them, `#github-archive` auto-loads the remaining public repos from `vaanssxh` as numbered `.archive-item` entries starting at 003 (forks and the featured repos are excluded; live links only when a repo configures a homepage).
- **Certifications**: each cert is a `.cert-clipping` (typographic clipping, not a card) with a verification link on the title and arrow symbol.
- **Wire ticker**: `<div class="wire-ticker">` between the sticky header and front page. CSS-only marquee (45 s linear infinite `translateX`); `aria-hidden` (decorative). No JS required.
- **Interactions**: `.progress-bar` (scroll position, fixed top), `.cursor-dot` / `.cursor-follower` / `.cursor-trail` (custom delayed cursor with motion trail and hover labels, gated to `pointer: fine` and disabled under `prefers-reduced-motion`; header and nav links are exempted so they keep the native pointer), `.page-entrance` staggered entrance on `.is-loaded`.
- **Sticky header**: `.site-header` is `position: fixed` (z-50, height `--header-h` 56px). At the top it shows the base paper tone; on `body.scrolled` (set when `scrollY > 50`) it shifts to a slightly more translucent paper (`rgba(242,238,229,0.88)`) with a firmer `var(--border)` bottom edge, animated over 0.3s. It is a fixed element, so the change causes no layout shift. Under `prefers-reduced-motion` the transition is disabled but the static scrolled colors still apply; below 700px `backdrop-filter` is forced off because the full-screen mobile menu (z-55) covers the header.
- **Scroll reveal**: elements carry `.reveal` (fade + `translateY(18px)`), plus the nested variants `.reveal-img` (project previews, fade + `translateY(20px)`) and `.reveal-fact` (fact boxes, fade only with a 120ms delay). Certificate clippings stagger via a CSS `transition-delay` cascade (0/0.06/0.12/0.18s, ≤ 240ms) on `.cert-row > .cert-clipping`. All hidden states are gated behind `html.js` (added by `script.js`), so with JS off nothing is hidden; a single shared `IntersectionObserver` in `revealElements()` reveals each element once.
- **Contact form**: uses `mailto:` via JavaScript — no backend. The recipient email (`vanshgrowws@gmail.com`) appears in both `index.html` and `script.js`; update both if changed.

## Deploy

Site deploys as plain static files to any host (Netlify, Vercel, GitHub Pages). Set root/publish directory to `.` — no build command needed.
