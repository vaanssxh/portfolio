'use strict';

// Mark that JS is active so the CSS can hold .reveal elements in their
// pre-reveal (hidden) state. Without JS the <html> never gains .js, so the
// page renders fully visible and no content is left stranded invisible.
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ─── Page Entrance ─────────────────────────────────
  if (!reduceMotion) {
    requestAnimationFrame(() => {
      document.body.classList.add('is-loaded');
    });
  } else {
    document.body.classList.add('is-loaded');
  }

  // ─── Scroll Progress Bar ───────────────────────────
  const progressBar = document.querySelector('.progress-bar');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        // The header "scrolled" state is a static color/border change, so it is
        // applied even under reduced motion; the progress bar stays gated.
        document.body.classList.toggle('scrolled', window.scrollY > 50);
        if (progressBar && !reduceMotion) {
          const max = document.documentElement.scrollHeight - window.innerHeight;
          const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
          progressBar.style.width = pct + '%';
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // ─── Custom Cursor (dot + lagged follower + motion trail) ──
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorFollower = document.querySelector('.cursor-follower');
  const followerLabel = document.querySelector('.cursor-follower-label');
  const trailDots = Array.from(document.querySelectorAll('.cursor-trail-dot'));
  // A real custom cursor needs a device that reports precise coordinates AND can
  // hover. Do NOT gate on viewport width — that would wrongly disable the cursor
  // in a narrow desktop window. Touch / unsupported devices keep the native cursor.
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const canHover = window.matchMedia('(hover: hover)').matches;

  // On some platforms (Windows/Brave), these media queries may incorrectly return
  // false even when a real mouse is in use. We detect mouse capability by observing
  // actual pointer movement: after the first real mouse move, if coordinates have
  // changed by >5px from the viewport center, we treat it as a fine-pointer device.
  let hasDetectedMouse = false;
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2;

  // Check if we can activate immediately based on media queries
  // OR if we have cursor elements (which means we're on a capable browser)
  if (cursorDot && cursorFollower) {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    let mx = cx, my = cy;
    let fx = cx, fy = cy;
    let firstMove = true;
    let clickScale = 1, targetScale = 1;
    let rafId = null;
    const trail = trailDots.map(() => ({ x: cx, y: cy }));
    cursorDot.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    cursorFollower.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    const TRAIL_LERP = [0.42, 0.34, 0.27, 0.21, 0.16, 0.12];
    const TRAIL_ALPHA = [0.5, 0.4, 0.32, 0.24, 0.16, 0.09];

    const startLoop = () => { if (rafId == null) rafId = requestAnimationFrame(tick); };

    // Fixed trail count; the loop only runs while something is still moving.
    function tick() {
      rafId = null;
      fx += (mx - fx) * 0.16;
      fy += (my - fy) * 0.16;
      clickScale += (targetScale - clickScale) * 0.25;
      if (Math.abs(targetScale - clickScale) < 0.01) clickScale = targetScale;

      cursorFollower.style.transform =
        `translate(${fx}px, ${fy}px) translate(-50%, -50%) scale(${clickScale.toFixed(3)})`;

      let px = mx, py = my, stillMoving = false;
      for (let i = 0; i < trail.length; i++) {
        const t = trail[i];
        t.x += (px - t.x) * TRAIL_LERP[i];
        t.y += (py - t.y) * TRAIL_LERP[i];
        const dist = Math.abs(px - t.x) + Math.abs(py - t.y);
        if (dist > 0.5) stillMoving = true;
        trailDots[i].style.transform = `translate(${t.x}px, ${t.y}px) translate(-50%, -50%)`;
        trailDots[i].style.opacity = Math.min(1, dist / 16) * TRAIL_ALPHA[i];
        px = t.x;
        py = t.y;
      }

      const settled = Math.abs(mx - fx) < 0.3 && Math.abs(my - fy) < 0.3;
      if (!settled || stillMoving || Math.abs(targetScale - clickScale) > 0.01) {
        rafId = requestAnimationFrame(tick);
      }
    }

    // The dot tracks the pointer near-instantly (no lag).
    const handleMouseMove = (e) => {
      mx = e.clientX;
      my = e.clientY;

      // Detect if this is a real mouse (movement > 5px from center)
      if (firstMove) {
        const dx = Math.abs(e.clientX - centerX);
        const dy = Math.abs(e.clientY - centerY);
        if (dx > 5 || dy > 5) {
          hasDetectedMouse = true;
        }
        firstMove = false;
      }

      cursorDot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;

      // Activate if we have media query approval or detected actual mouse movement
      if (finePointer || canHover || hasDetectedMouse) {
        const shouldActivate = !document.body.classList.contains('has-cursor');

        if (reduceMotion) {
          // Reduced motion: minimal static cursor — the dot tracks directly,
          // the follower and trail are disabled entirely.
          if (shouldActivate) {
            document.body.classList.add('has-cursor');
            document.body.classList.add('cursor-hidden-native');
            cursorFollower.style.display = 'none';
            trailDots.forEach(dot => dot.style.display = 'none');
          }
        } else {
          // Full desktop cursor: strip the native cursor so the overlay is the only pointer.
          if (shouldActivate) {
            document.body.classList.add('has-cursor');
            document.body.classList.add('cursor-hidden-native');
          }
          // Start the animation loop
          startLoop();
        }
      }
    };

    if (finePointer || canHover) {
      // Media queries indicate fine pointer capability
      document.body.classList.add('has-cursor');
      // In reduced-motion mode, hide native cursor and use just the dot
      document.body.classList.add('cursor-hidden-native');
      if (reduceMotion) {
        cursorFollower.style.display = 'none';
        trailDots.forEach(dot => dot.style.display = 'none');
      }
      document.addEventListener('mousemove', handleMouseMove, { passive: true });
    } else {
      // Media queries return false - use mouse movement detection as fallback.
      // This handles Windows/Brave reporting false positives.
      // We still want to support the cursor on actual mouse devices.
      document.addEventListener('mousemove', (e) => {
        // Do initial detection without setting up the animation yet
        if (!hasDetectedMouse) {
          const dx = Math.abs(e.clientX - centerX);
          const dy = Math.abs(e.clientY - centerY);
          if (dx > 5 || dy > 5) {
            hasDetectedMouse = true;
            // Activate the cursor: hide native cursor (the dot shows position)
            document.body.classList.add('has-cursor');
            document.body.classList.add('cursor-hidden-native');
            if (reduceMotion) {
              cursorFollower.style.display = 'none';
              trailDots.forEach(dot => dot.style.display = 'none');
            }
            // Attach the full mouse handler (including animation loop)
            document.addEventListener('mousemove', handleMouseMove, { passive: true, once: false });
          }
        }
      }, { passive: true, once: true });
    }

    // Hover states — delegated, so auto-loaded project entries work too.
    let hovered = null;
    const STATE_CLASSES = ['cursor-active', 'cursor-btn', 'cursor-view', 'cursor-open', 'cursor-media'];
    const setCursorState = (el) => {
      STATE_CLASSES.forEach(c => document.body.classList.remove(c));
      if (followerLabel) followerLabel.textContent = '';
      if (!el) return;
      // Header links keep the native pointer (no pill, no label); the
      // .menu-toggle button below still gets cursor-btn.
      if (el.closest && el.closest('.site-header') && el.tagName === 'A') return;
      if (el.matches('button, .menu-toggle, .back-top, .form-submit')) {
        document.body.classList.add('cursor-btn');
      } else if ((el.classList && el.classList.contains('project-media'))
        || (el.tagName === 'A' && el.querySelector('.project-media'))) {
        document.body.classList.add('cursor-media');
        if (followerLabel) followerLabel.textContent = 'VIEW PROJECT ↗';
      } else if (el.tagName === 'A') {
        let external = false;
        try {
          external = el.target === '_blank'
            || el.protocol === 'mailto:'
            || ((el.protocol === 'http:' || el.protocol === 'https:') && el.origin !== location.origin);
        } catch (_) { external = false; }
        document.body.classList.add(external ? 'cursor-open' : 'cursor-view');
        if (followerLabel) followerLabel.textContent = external ? 'OPEN ↗' : 'VIEW ↗';
      } else {
        document.body.classList.add('cursor-active');
      }
    };
    document.addEventListener('mouseover', (e) => {
      // Rest the follower + trail over the sticky header so they can't drift
      // across the small uppercase nav labels. Header links keep the native
      // pointer (see setCursorState), so the quiet dot is all that shows.
      document.body.classList.toggle(
        'cursor-header',
        !!(e.target.closest && e.target.closest('.site-header'))
      );
      const el = e.target.closest
        ? e.target.closest('a, button, .menu-toggle, .back-top, input, textarea, .project-media')
        : null;
      if (el === hovered) return;
      hovered = el;
      setCursorState(el);
    }, { passive: true });

    // Click feedback: subtle compression of the follower, smooth return.
    window.addEventListener('mousedown', () => { targetScale = 0.88; startLoop(); }, { passive: true });
    window.addEventListener('mouseup', () => { targetScale = 1; startLoop(); }, { passive: true });

    // Hide the cursor and pause the loop when the pointer leaves the
    // window, the tab loses focus, or the page is hidden.
    const hideCursor = () => {
      document.body.classList.remove('has-cursor');
      trailDots.forEach(dot => { dot.style.opacity = 0; });
      if (rafId != null) { cancelAnimationFrame(rafId); rafId = null; }
    };
    const showCursor = () => document.body.classList.add('has-cursor');
    document.addEventListener('mouseleave', hideCursor);
    document.addEventListener('mouseenter', showCursor);
    window.addEventListener('blur', hideCursor);
    window.addEventListener('focus', showCursor);
    document.addEventListener('visibilitychange', () => { if (document.hidden) hideCursor(); });
  }

  // ─── Mobile Navigation ─────────────────────────────
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.primary-nav');
  const navLinks = [...document.querySelectorAll('.nav-link')];
  const sections = [...document.querySelectorAll('main section[id]')];

  const closeMenu = () => {
    if (!menuButton || !navigation) return;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    navigation.classList.remove('is-open');
  };
  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
      navigation.classList.toggle('is-open', !isOpen);
    });
    navLinks.forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
    document.addEventListener('click', event => {
      if (!navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
    window.addEventListener('resize', () => { if (window.innerWidth > 700) closeMenu(); });
  }

  // ─── Profile Image Fallback ─────────────────────────
  const profileImage = document.querySelector('.profile-photo');
  const portraitFrame = document.querySelector('.portrait-frame');
  if (profileImage && portraitFrame) {
    const showFallback = () => portraitFrame.classList.remove('has-image');
    profileImage.addEventListener('load', () => portraitFrame.classList.add('has-image'));
    profileImage.addEventListener('error', showFallback);
    if (profileImage.complete && profileImage.naturalWidth > 0) portraitFrame.classList.add('has-image');
    else if (profileImage.complete) showFallback();
  }

  // ─── Project Image Fallback (Univxrse) ──────────────
  // If the Univxrse preview image fails to load or has no dimensions, show the
  // designed CSS fallback instead of a broken <img>.
  document.querySelectorAll('.project-media').forEach(media => {
    const img = media.querySelector('.project-media-img');
    if (!img) return;
    const fail = () => media.classList.add('img-failed');
    const ok = () => media.classList.remove('img-failed');
    img.addEventListener('error', fail);
    img.addEventListener('load', ok);
    if (img.complete) { img.naturalWidth > 0 ? ok() : fail(); }
  });

  // ─── Scroll Reveal ──────────────────────────────────
  revealElements(document.querySelectorAll('.reveal'));

  // ─── Active Nav Tracking ────────────────────────────
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const currentId = entry.target.id;
        navLinks.forEach(link => {
          const active = link.getAttribute('href') === `#${currentId}`;
          link.classList.toggle('active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // ─── Contact Form (mailto) ──────────────────────────
  const contactForm = document.querySelector('#contact-form');
  const feedback = document.querySelector('#form-feedback');
  if (contactForm) {
    contactForm.addEventListener('submit', event => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;
      const formData = new FormData(contactForm);
      const name = String(formData.get('name')).trim();
      const email = String(formData.get('email')).trim();
      const message = String(formData.get('message')).trim();
      const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      const mailto = `mailto:vanshgrowws@gmail.com?subject=${subject}&body=${body}`;
      if (feedback) feedback.textContent = 'Opening your email application with the message prepared. Send it there to complete delivery.';
      window.location.href = mailto;
    });
  }

  // ─── Footer Utilities ───────────────────────────────
  const year = document.querySelector('#current-year');
  if (year) year.textContent = new Date().getFullYear();
  const backToTop = document.querySelector('.back-top');
  if (backToTop) backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  // ─── Anchor Scroll Offset for Fixed Header ─────────────
  const headerHeight = 56;
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href').slice(1);
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        const topPosition = targetEl.offsetTop;
        e.preventDefault();
        window.scrollTo({
          top: topPosition - headerHeight,
          behavior: reduceMotion ? 'auto' : 'smooth'
        });
      }
    });
  });

  // ─── GitHub Archive Integration ────────────────────
  initGitHubArchive();
});

// ─── Shared Scroll-Reveal Observer ──────────────────
// Observes any .reveal / .reveal-* elements once, revealing them as they enter
// the viewport. Under reduced motion (or when IntersectionObserver is missing)
// the elements are shown immediately instead. A single shared observer instance
// is reused so the page body and the GitHub archive renderer never stack
// duplicate observers.
const revealObserverOptions = { threshold: 0.12, rootMargin: '0px 0px -35px 0px' };
let revealObserver = null;
function revealElements(elements) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduced) {
    elements.forEach(el => el.classList.add('is-visible'));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, revealObserverOptions);
  }
  elements.forEach(el => revealObserver.observe(el));
}

/**
 * Fetches public repositories from the GitHub API for username "vaansh",
 * caches them in localStorage, and renders an editorial archive grid.
 * Excludes the portfolio repo itself and any forked repos.
 */
function initGitHubArchive() {
  const USERNAME = 'vaanssxh';
  const CACHE_KEY = `gh_repos_${USERNAME}`;
  const CACHE_TTL = 30 * 60 * 1000;
  // Excluded: this portfolio (never shown) plus Finaurial/Univxrse, which are
  // already presented as the 001 / 002 featured projects.
  const EXCLUDE = new Set(['portfolio', 'finaurial', 'univxrse']);

  const archiveContainer = document.getElementById('github-archive');
  const errorEl = document.getElementById('github-error');

  async function fetchRepos(page = 1, results = []) {
    try {
      const res = await fetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&page=${page}&sort=updated&type=all`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) return results;
      return fetchRepos(page + 1, [...results, ...data]);
    } catch (err) {
      console.error('GitHub fetch error:', err);
      throw err;
    }
  }

  function getCached() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const { timestamp, data } = JSON.parse(raw);
      if (Date.now() - timestamp > CACHE_TTL) {
        localStorage.removeItem(CACHE_KEY);
        return null;
      }
      return data;
    } catch (_) {
      return null;
    }
  }

  function setCached(data) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data }));
    } catch (_) {}
  }

  function getDescription(repo) {
    return repo.description || repo.readme_content?.split('\n').filter(l => l.trim()).slice(0, 3).join(' ') || '';
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;')
                       .replace(/</g, '&lt;')
                       .replace(/>/g, '&gt;')
                       .replace(/"/g, '&quot;')
                       .replace(/'/g, '&#039;');
  }

  // Auto-projects begin at 003 (001 Finaurial and 002 Univxrse are featured above).
  const FIRST_NUM = 3;

  function renderEntry(repo, index) {
    const desc = getDescription(repo);
    const primaryLang = repo.language || 'Code';
    const homepage = repo.homepage || null;
    const updated = new Date(repo.updated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    const num = String(FIRST_NUM + index).padStart(3, '0');
    const stack = [primaryLang].concat((repo.topics || []).slice(0, 3)).join(' · ');

    let liveLink = '';
    if (homepage) {
      liveLink = `<a href="${escapeHtml(homepage)}" target="_blank" rel="noopener noreferrer">View live ↗</a>`;
    }

    return `
      <article class="archive-item reveal" aria-label="${escapeHtml(repo.name)} repository">
        <div class="archive-item-header">
          <span class="archive-index">${num}</span>
          <div class="archive-item-meta">
            <h3>${escapeHtml(repo.name)}</h3>
            <span class="archive-tag">${escapeHtml(primaryLang)}</span>
          </div>
          ${homepage ? '<span class="archive-status archive-status-live">LIVE</span>' : '<span class="archive-status">REPO</span>'}
        </div>
        ${desc ? `<p class="archive-item-desc">${escapeHtml(desc)}</p>` : ''}
        <div class="archive-item-footer">
          <span class="archive-stack">${escapeHtml(stack)} · ${escapeHtml(updated)}</span>
          <span class="archive-item-links">
            <a href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer">Repository ↗</a>
            ${liveLink}
          </span>
        </div>
      </article>`;
  }

  function renderEntries(repos) {
    if (!archiveContainer) return;
    if (repos.length === 0) {
      archiveContainer.innerHTML = '<p class="archive-error" style="text-align:center;padding:40px 0;">No further public repositories to display.</p>';
      return;
    }
    archiveContainer.innerHTML = repos.map((r, i) => renderEntry(r, i)).join('');

    revealElements(archiveContainer.querySelectorAll('.reveal'));
  }

  async function bootstrap() {
    if (!archiveContainer) return;

    const cached = getCached();
    if (cached) {
      // Re-filter cached data in case an older cache still lists a repo that is
      // now featured (Finaurial / Univxrse) — keeps the first two slots stable.
      renderEntries(cached.filter(r => !EXCLUDE.has(String(r.name).toLowerCase())));
      return;
    }

    try {
      const allRepos = await fetchRepos(1, []);
      const filtered = allRepos.filter(r => {
        if (EXCLUDE.has(String(r.name).toLowerCase()) || r.parent?.full_name) return false;
        return true;
      }).sort((a, b) => {
        if (b.stargazers_count !== a.stargazers_count) return b.stargazers_count - a.stargazers_count;
        return new Date(b.updated_at) - new Date(a.updated_at);
      });

      setCached(filtered);
      renderEntries(filtered);
    } catch (err) {
      console.warn('Failed to load GitHub archive:', err);
      if (archiveContainer) archiveContainer.style.display = 'none';
      if (errorEl) errorEl.style.display = 'block';
    }
  }

  bootstrap();
}