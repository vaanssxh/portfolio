# Vansh — Personal Portfolio

A responsive, editorial-style personal portfolio built with **HTML5, CSS3, and vanilla JavaScript**. It has no build step, framework, server, or runtime dependency.

## Features

- **Editorial design** — thin borders, monospace labels, serif accents, asymmetric layouts
- **GitHub integration** — auto-discovers and displays all public repositories via GitHub REST API v3
- **Responsive** — breakpoints at 1400px, 900px, 700px, and 390px
- **Accessible** — skip-link, ARIA attributes, focus states, reduced-motion support
- **Performance-conscious** — no external JS libraries, CSS custom properties, minimal reflows

---

## Project structure

```text
portfolio/
├── index.html       # Complete page markup; all sections live here
├── style.css        # CSS with design tokens (:root), responsive rules, animations
├── script.js        # Vanilla JS: DOM interactions, GitHub API integration, caching
├── README.md
└── assets/
    ├── profile.jpg  # Add your own photograph here
    └── favicon.png  # Included monogram favicon
```

---

## 1. Run locally

1. Download or clone this folder.
2. Add your profile image as described below.
3. Open `index.html` directly in a modern browser.

For a local development server (optional), open the folder and run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`. No build or package installation is required.

---

## 2. Replace the profile photograph

1. Put your photograph in the `assets` folder.
2. Name it **`profile.jpg`** (replace the existing path rather than adding another file).
3. The image is displayed with `object-fit: cover` and `object-position: center 36%` in `style.css`.
4. Adjust `object-position` if needed, for example `center 25%` to move the crop upward.

The page has a designed initials fallback if the image is missing. To use a different filename, update the image `src` in `index.html` and keep the fallback markup.

---

## 3. Projects & GitHub Archive

### Featured projects

The Projects section (`#projects`) shows two manually-curated featured cards:

1. **Finaurial** — a completed MERN-stack finance management app with live link
2. **In Progress** — a placeholder for work currently underway

These are hardcoded in `index.html` inside `.projects-grid`. Edit or remove them freely.

### GitHub Archive

Below the featured projects, an auto-populated **GitHub Archive** pulls publicly available repositories from [GitHub](https://github.com). Current configuration:

| Setting | Value |
|---|---|
| Username | `vaanssxh` |
| Cache key | `gh_repos_vaanssxh` |
| Cache TTL | 30 minutes |
| Rate limit | 60 req/hr (unauthenticated) |
| Excluded repos | `portfolio` (this site), forked repos |

The archive sorts repositories by star count (descending), then last-updated date. Each entry shows language badge, description, star/fork counts, and links to GitHub and live demos where applicable.

To change the username, edit `initGitHubArchive()` in `script.js`:

```js
const USERNAME = 'your-github-username';
```

---

## 4. Update social and contact links

Search `index.html` for the current details and update all matching instances:

- Email: `vanshgrowws@gmail.com` (also used as the form recipient in `script.js`).
- GitHub: `https://github.com/vaanssxh`.
- LinkedIn: `https://www.linkedin.com/in/vansh-patel-ahd`.

If you change the email address, update the `mailto:` links in `index.html` and the recipient in `script.js`. External profile links already open in a new tab safely.

---

## 5. Certifications

The portfolio includes 8 real Coursera certifications with verification links. Do not fabricate additional certificates — only add genuine ones you hold.

To add a certificate, insert an `<article class="cert-item reveal">` block before the closing `</div>` of `.cert-list` in `index.html`, then increment the credential count number.

Example template:

```html
<article class="cert-item reveal">
  <span class="cert-year">YEAR</span>
  <div>
    <h3>
      <a class="cert-link"
         href="YOUR_VERIFICATION_URL"
         target="_blank"
         rel="noopener noreferrer">
        Certificate Title
      </a>
    </h3>
    <p>Institution</p>
  </div>
  <a class="cert-symbol"
     href="YOUR_VERIFICATION_URL"
     target="_blank"
     rel="noopener noreferrer"
     aria-label="Verify certificate">↗</a>
</article>
```

---

## 6. Contact form behaviour

The contact form is mailto-based. Submitting valid fields opens the visitor's configured email application with the recipient, subject, name, reply address, and message prefilled. The visitor must press Send in their email application. The website does **not** transmit or store form submissions and does not claim to have a backend.

If you later want server-side form handling, connect a form service (for example Netlify Forms or Formspree), update the form markup and submission logic, and configure spam protection and privacy information.

---

## 7. Deploy

### Netlify

1. Sign in to [Netlify](https://www.netlify.com/).
2. Choose **Add new site** → **Deploy manually** (or import the repository from GitHub).
3. Drag the complete `portfolio` folder into the deploy area, or select the Git repository.
4. Set the publish directory to the project root (`.`) if prompted. There is no build command.
5. Deploy. Confirm the profile image and links work on the published URL.

### Vercel

1. Push the `portfolio` folder to a GitHub repository.
2. In [Vercel](https://vercel.com/), choose **Add New** → **Project** and import that repository.
3. Choose **Other** as the framework preset if asked.
4. Leave the build command empty and set the output directory to `.` (project root).
5. Deploy. The root `index.html` is served as a static site.

### GitHub Pages

1. Push the project files to a GitHub repository.
2. Open repository **Settings** → **Pages**.
3. Under Build and deployment, select **Deploy from a branch**.
4. Choose your deployment branch and `/ (root)` folder, then save.
5. Wait for the Pages URL to appear. Keep all asset paths relative so the site works from the repository path.

---

## Design tokens

All colors and spacing use CSS custom properties defined on `:root` in `style.css`. Change the palette there to re-theme the entire site.

| Token | Default | Purpose |
|---|---|---|
| `--bg` | `#171A19` | Page background |
| `--surface` | `#202421` | Card/surface backgrounds |
| `--surface-soft` | `#1c201e` | Section backgrounds |
| `--text` | `#F2F0E8` | Primary text |
| `--muted` | `#A9ADA5` | Secondary text |
| `--accent` | `#A6B397` | Accent color (links, highlights) |
| `--border` | `#353B36` | Border lines |
| `--border-soft` | `rgba(169,173,165,.17)` | Subtle borders |
| `--container` | `1160px` | Max content width |

---

## Notes

- All styling and interactions are local. Google Fonts are an optional external font request; system fallbacks are defined.
- The mobile menu, section navigation, scroll reveal, reduced-motion support, year display, back-to-top control, and mailto form are implemented in vanilla JavaScript.
- Education and certifications reflect the details supplied for this portfolio. No university name, project history, or certificate verification URLs have been invented beyond what was provided.
- The GitHub archive feature requires an internet connection and makes unauthenticated API calls (60 requests/hour limit). Results are cached in localStorage for 30 minutes to respect rate limits.
