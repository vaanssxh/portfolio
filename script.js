'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.primary-nav');
  const navLinks = [...document.querySelectorAll('.nav-link')];
  const sections = [...document.querySelectorAll('main section[id]')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Show the designed fallback when the personal image has not been added yet.
  const profileImage = document.querySelector('.profile-photo');
  const portraitFrame = document.querySelector('.portrait-frame');
  if (profileImage && portraitFrame) {
    const showFallback = () => portraitFrame.classList.remove('has-image');
    profileImage.addEventListener('load', () => portraitFrame.classList.add('has-image'));
    profileImage.addEventListener('error', showFallback);
    if (profileImage.complete && profileImage.naturalWidth > 0) portraitFrame.classList.add('has-image');
    else if (profileImage.complete) showFallback();
  }

  // Mobile navigation: close after selection, Escape, or an outside click.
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

  // Reveal elements as they enter the viewport; keep content visible without observer support.
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealElements.forEach(element => revealObserver.observe(element));
  } else {
    revealElements.forEach(element => element.classList.add('is-visible'));
  }

  // Keep the navigation's active state aligned with the section in view.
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

  // The contact form intentionally uses the visitor's email application; no backend is implied.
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

  // Footer utilities.
  const year = document.querySelector('#current-year');
  if (year) year.textContent = new Date().getFullYear();
  const backToTop = document.querySelector('.back-top');
  if (backToTop) backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  // ─── GitHub Archive Integration ────────────────────
  initGitHubArchive();
});

/**
 * Fetches public repositories from the GitHub API for username "vaanssxh",
 * caches them in localStorage, and renders an editorial archive grid.
 * Excludes the portfolio repo itself and any forked repos.
 */
function initGitHubArchive() {
  const USERNAME = 'vaanssxh';
  const CACHE_KEY = `gh_repos_${USERNAME}`;
  const CACHE_TTL = 30 * 60 * 1000; // 30 minutes
  const EXCLUDE_REPO = 'portfolio'; // This portfolio website repo

  const archiveContainer = document.getElementById('github-archive');
  const errorEl = document.getElementById('github-error');

  async function fetchRepos(page = 1, results = []) {
    try {
      const res = await fetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&page=${page}&sort=updated&type=all`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        return results;
      }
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

  function getRepoPreview(repo) {
    const name = repo.name.replace(/-/g, ' ');
    return `<div class="archive-preview">
              <span>${repo.language || 'code'} · </span>
              <strong>${name.split(' ')[0]}</strong>
              <em>${name.split(' ').slice(1).join(' ') || 'project'}</em>
            </div>`;
  }

  function renderEntry(repo, index) {
    const desc = getDescription(repo);
    const primaryLang = repo.language || 'Code';
    const stars = repo.stargazers_count || 0;
    const forks = repo.forks_count || 0;
    const homepage = repo.homepage || null;
    const preview = getRepoPreview(repo);
    const num = String(index + 1).padStart(2, '0');

    let liveLink = '';
    if (homepage) {
      liveLink = `<a href="${homepage}" target="_blank" rel="noopener noreferrer">live ↗</a>`;
    }

    return `
      <article class="archive-entry reveal" aria-label="${repo.name} repository">
        <div class="archive-entry-art" aria-hidden="true">
          <span class="project-art-label">GH / ${num}</span>
          ${preview}
        </div>
        <div class="archive-entry-meta">
          <div class="archive-entry-lang">${primaryLang}</div>
          <h3 class="archive-entry-name">${repo.name}</h3>
          ${desc ? `<p class="archive-entry-desc">${desc}</p>` : ''}
          <div class="archive-entry-footer">
            <div class="archive-stats">
              <span title="Stars">★ ${stars}</span>
              <span title="Forks"> forks ${forks}</span>
              <span title="Updated">updated ${new Date(repo.updated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })}</span>
            </div>
            <div class="archive-entry-links">
              <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer">github ↗</a>
              ${liveLink}
            </div>
          </div>
        </div>
      </article>`;
  }

  function renderEntries(repos) {
    if (!archiveContainer) return;
    if (repos.length === 0) {
      archiveContainer.innerHTML = '<p class="archive-error" style="grid-column:1/-1;text-align:center;padding:40px 0;">No public repositories found beyond this portfolio.</p>';
      return;
    }
    archiveContainer.innerHTML = repos.map((r, i) => renderEntry(r, i)).join('');

    // Re-observe new reveal elements introduced by dynamic content
    if ('IntersectionObserver' in window && !reduceMotion) {
      const newReveals = archiveContainer.querySelectorAll('.reveal');
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
      newReveals.forEach(el => obs.observe(el));
    } else {
      archiveContainer.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
    }
  }

  async function bootstrap() {
    if (!archiveContainer) return;

    const cached = getCached();
    if (cached) {
      renderEntries(cached);
      return;
    }

    try {
      const allRepos = await fetchRepos(1, []);
      // Filter out excluded repos and forks
      const filtered = allRepos.filter(r => {
        if (r.name === EXCLUDE_REPO || r.parent?.full_name) return false;
        return true;
      }).sort((a, b) => {
        // Sort: stars desc, then updated desc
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
