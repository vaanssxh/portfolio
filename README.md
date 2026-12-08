# Vansh — The Build Log

A responsive, editorial-publication-style personal portfolio built with **HTML5, CSS3, and vanilla JavaScript**. No build step, framework, server, or runtime dependency.

The design is modeled after a developer's independent publication: dense asymmetric layouts, typographic hierarchy, mono-label accents, and a scrolling wire ticker — not a typical portfolio card grid.

## Features

- **Retro editorial publication layout** — oversized masthead, ruled identity strip, asymmetric lead story, editorial sidebar with dotted leaders, typographic certificate clippings, numbered sections, small red markers
- **Wire ticker** — scrolling factual strip between the masthead and front page (no invented statistics)
- **Interactions** — page entrance animation, scroll progress bar, custom delayed cursor with motion trail (desktop; a mouse-detection fallback activates it even when media queries report no fine pointer; reduced-motion users get a static dot only), scroll reveal animations, a sticky header that gains a slightly more translucent paper tone and a firmer bottom border once the page is scrolled, hover interactions
- **GitHub integration** — auto-discovers public repositories via GitHub REST API v3, rendered as numbered editorial entries in the Projects section
- **Responsive** — breakpoints at 1400px, 900px, 700px, and 390px
- **Accessible** — skip-link, ARIA attributes, focus states, `prefers-reduced-motion` support
- **Performance-conscious** — no external JS libraries, CSS custom properties, minimal reflows

---

## Project structure

```text
portfolio/
├── index.html       # Complete page markup; all sections live here
├── style.css        # CSS design tokens (:root), publication layouts, responsive rules
├── script.js        # Vanilla JS: DOM interactions, GitHub API integration, caching
├── README.md
└── assets/
    ├── profile.jpg  # Add your own photograph here
    └── favicon.png  # Included monogram favicon
```

---

## Page sections

| ID | Kicker | Contents |
|---|---|---|
| `#front` | Front Page | Publication masthead, byline, portrait figure, meta grid, CTA |
| `#projects` | 01 · Projects | Two featured stories (Finaurial, Univxrse), auto-loaded GitHub entries |
| `#report` | 02 · Report | Skills grid (5 columns), interests line, education entry |
| `#certificates` | 03 · Profile | Certificate clippings grouped by year (8 total, verification links) |
| `#contact` | 04 · Letters | Contact copy, social links, mailto form, compact footer |

The wire ticker (`<div class="wire-ticker">`) sits between the sticky header and the front page. It is `aria-hidden` (decorative) and uses a CSS-only infinite scroll animation.

---

## 1. Run locally

1. Download or clone this folder.
2. Add your profile image as described below.
3. Open `index.html` directly in a modern browser.

For a local development server (optional):

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`. No build or package installation is required.

---

## 2. Replace the profile photograph

1. Put your photograph in the `assets` folder.
2. Name it **`profile.jpg`** (replace the existing file).
3. The image is displayed with `object-fit: cover` and `object-position: center 30%` in `style.css`.
4. Adjust `object-position` if needed, for example `center 25%` to move the crop upward.

The page shows a designed initials fallback ("V.") if the image is missing. To use a different filename, update the `src` in the `.profile-photo` element in `index.html` and keep the `.portrait-fallback` markup.

---

## 3. Projects

The Projects section is a single unified section: two hand-authored featured stories followed by
auto-loaded GitHub repositories rendered as numbered editorial entries. There is no separate
"GitHub Archive" heading or grid.

### Featured stories

1. **001 Finaurial** — `.featured-story` magazine layout with a real preview image
   (`.project-media` + `.project-media-img`) and a designed CSS fallback
   (`.project-media-fallback` / `.project-visual-inner`) shown automatically if the image fails to
   load. The whole preview is wrapped in a `.project-media-link` anchor so the artwork itself is the
   "visit project" CTA (opens `https://finaurial.vercel.app/`). Fact-file box, live URL, and repo
   link. Description: "Finance management for aura farmers."
2. **002 Univxrse** — `.featured-story.featured-project-002` with the same structure: a real
   preview image (`.project-media` + `.project-media-img`), a CSS fallback
   (`.project-media-fallback`) shown automatically if the image fails, and the `.project-media-link`
   anchor wrapping the artwork so it opens `https://univxrse.vercel.app/`. Fact-file lists language,
   stack, live URL, and repository link.

Both featured previews open in a new tab (`target="_blank" rel="noopener noreferrer"`) and are
keyboard-focusable with a visible focus outline.

### Numbered auto-entries (003+)

The `#github-archive` container is populated dynamically by `initGitHubArchive()` in `script.js`:

| Setting | Value |
|---|---|
| Username | `vaanssxh` |
| Cache key | `gh_repos_vaanssxh` |
| Cache TTL | 30 minutes |
| Rate limit | 60 req/hr (unauthenticated) |
| Excluded | `portfolio`, `finaurial`, `univxrse` repos, and all forks |

Entries are sorted by stars descending, then last-updated descending, and rendered as numbered
`.archive-item` articles (starting at 003) with a live/repo status chip, language + topic stack,
last-updated date, and a repository link. A "View live" link is shown only when the repo
configures a homepage. The first two slots (Finaurial, Univxrse) stay fixed even when the GitHub
data changes.

To change the username or exclusions, edit `initGitHubArchive()` in `script.js`:

```js
const USERNAME = 'your-github-username';
const EXCLUDE = new Set(['portfolio', 'finaurial', 'univxrse']);
```

### Custom cursor

A delayed cursor integrates a small solid dot (near-instant), a larger lagging follower, and a
fixed-count motion trail. On hover the follower expands and shows a monospace label — `VIEW ↗`
(internal links), `OPEN ↗` (external links), `VIEW PROJECT ↗` (the featured project previews), or a
vermilion fill for buttons — with a subtle click compression.

The cursor is desktop-oriented: it activates when a fine pointer is detected, and a
mouse-movement-detection fallback activates it even when `(pointer: fine)` / `(hover: hover)` report
false (a known Windows/Brave quirk). It is hidden entirely on touch devices. Under
`prefers-reduced-motion` it still activates, but only the static dot tracks the pointer — the
follower and trail are disabled. In every active case the native cursor is hidden
(`cursor: none`) so the overlay is the only pointer; the `pointer: coarse` media block also hides
the overlay elements themselves as a safety net.

**Header and navigation links are an exception.** The wordmark, the five nav links, and the mobile
menu overlay all keep the native pointer and show no pill/label — the cursor overlay is reserved
for buttons, external/certificate/contact links, and the featured project previews ("VIEW PROJECT
↗"). This is enforced at the source in the cursor delegation in `script.js` (header links return
early) plus a `.site-header a { cursor: auto }` rule, so the native arrow never disappears over the
navigation.

---

## 4. Report section

The `#report` section contains two blocks:

- **Skills grid** (`.skills-grid`): five `.skill-col` columns (Frontend, Backend, Programming, AI, Cybersecurity) with skill items and level labels. No progress bars.
- **Education** (`.education-entry`): B.Tech CSE, expected 2029, no university name.

Edit the skill items in `index.html` under `.skills-grid`. Add or remove `.skill-col` divs to change the column count (the CSS grid auto-adapts at smaller widths).

---

## 5. Certificate clippings

The portfolio includes 8 Coursera certifications with verification links, displayed as typographic **clippings** (`.cert-clipping`), grouped by year under `.cert-year-group` headings.

To add a certificate, insert a new `<article class="cert-clipping reveal">` inside the appropriate `.cert-row` in `index.html`, then increment the count in `.cert-count`.

Example template:

```html
<article class="cert-clipping reveal">
  <span class="cert-institution">Institution</span>
  <h4>
    <a href="YOUR_VERIFICATION_URL"
       target="_blank"
       rel="noopener noreferrer">
      Certificate Title
    </a>
  </h4>
  <span class="cert-verify" aria-hidden="true">↗</span>
</article>
```

Do not fabricate certificates — only add genuine ones you hold.

---

## 6. Contact form behaviour

The contact form (`#contact-form`) is mailto-based. Submitting valid fields opens the visitor's configured email application with the recipient, subject, name, reply address, and message prefilled. The visitor must press Send in their email application. The website does **not** transmit or store form submissions.

If you later want server-side form handling, connect a form service (Netlify Forms, Formspree, etc.), update the form markup and submission logic in `script.js`, and configure spam protection and privacy information.

---

## 7. Social and contact links

Search `index.html` for the current details and update all matching instances:

- Email: `vanshgrowws@gmail.com` (also used as the mailto recipient in `script.js`)
- GitHub: `https://github.com/vaanssxh`
- LinkedIn: `https://www.linkedin.com/in/vansh-patel-ahd`

If you change the email, update the `mailto:` links in `index.html` and the recipient string in `script.js`. External profile links already open in a new tab with `rel="noopener noreferrer"`.

No Instagram or other social profiles are displayed.

---

## 8. Deploy

### Netlify

1. Sign in to [Netlify](https://www.netlify.com).
2. **Add new site** → **Deploy manually** (or import from GitHub).
3. Drag the complete `portfolio` folder or select the Git repository.
4. Set publish directory to the project root (`.`). No build command.
5. Deploy and confirm the profile image and links work.

### Vercel

1. Push the `portfolio` folder to a GitHub repository.
2. In [Vercel](https://vercel.com/), **Add New** → **Project** → import that repository.
3. Choose **Other** as framework preset. Leave build command empty; output directory `.`.
4. Deploy. Root `index.html` is served as a static site.

### GitHub Pages

1. Push the project files to a GitHub repository.
2. **Settings** → **Pages** → **Deploy from a branch** → select branch and `/ (root)`.
3. Keep all asset paths relative so the site works from the repository path.

---

## Design tokens

All colors, fonts, and spacing use CSS custom properties on `:root` in `style.css`. Change the palette there to re-theme the entire site.

| Token | Default | Purpose |
|---|---|---|
| `--bg` | `#F2EEE5` | Page background (paper) |
| `--bg-alt` | `#E9E3D8` | Alternate section background |
| `--surface` | `#FFFFFF` | Card/surface backgrounds |
| `--text` | `#191713` | Primary text (ink) |
| `--text-secondary` | `#81796F` | Secondary text (muted) |
| `--text-muted` | `#A09888` | Muted labels |
| `--accent` | `#C34424` | Accent color (vermilion — links, highlights, markers) |
| `--accent-soft` | `rgba(195, 68, 36, 0.12)` | Soft accent |
| `--accent-bg` | `rgba(195, 68, 36, 0.06)` | Accent background tint |
| `--border` | `#B9B0A2` | Border lines |
| `--border-soft` | `#D5CFC3` | Subtle borders |
| `--serif` | `'Bodoni Moda', Georgia` | Display headings |
| `--sans` | `'DM Sans', system-ui` | Body text |
| `--mono` | `'IBM Plex Mono', Consolas` | Labels, kickers, metadata |
| `--container` | `1180px` | Max content width |
| `--header-h` | `56px` | Fixed header height |

---

## Notes

- Google Fonts (Bodoni Moda, DM Sans, IBM Plex Mono) are loaded from `fonts.googleapis.com`; system fallbacks are defined in the font stacks.
- The wire ticker is a CSS-only marquee (45 s linear infinite `translateX`); no JS is required for it.
- All reveal animations use a single shared `IntersectionObserver` and are disabled when `prefers-reduced-motion: reduce` is active. Hidden initial states are gated behind an `html.js` class that only `script.js` adds, so with JavaScript disabled (or `IntersectionObserver` unavailable) every `.reveal`, `.reveal-img` and `.reveal-fact` element renders fully visible immediately — content is never stranded invisible.
- The GitHub archive feature requires an internet connection and makes unauthenticated API calls (60 requests/hour limit). Results are cached in `localStorage` for 30 minutes.
- No university name, project metrics, visitor counts, or professional experience have been invented. All certificate links are to genuine verification URLs.
