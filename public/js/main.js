import { fetchPortfolio, fetchProjects, submitContactForm } from './api.js';

const THEME_STORAGE_KEY = 'portfolio_theme';
const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const state = {
  profile: null,
  skills: {},
  projects: [],
  activeSkillCategory: 'All',
  activeProjectCategory: 'all',
};

/**
 * Creates a DOM element with optional className and textContent (XSS-safe).
 */
function createEl(tag, className = '', text = '') {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== '') el.textContent = text;
  return el;
}

/**
 * Validates URLs before assigning to href attributes.
 */
function safeHref(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('mailto:')
  ) {
    return trimmed;
  }
  return '';
}

/* ==========================================================================
   Theme Management (localStorage)
   ========================================================================== */
function initTheme() {
  const toggleBtn = document.getElementById('theme-toggle');
  const root = document.documentElement;
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  const initialTheme = saved === 'light' || saved === 'dark' ? saved : 'dark';

  applyTheme(initialTheme);

  toggleBtn?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(THEME_STORAGE_KEY, next);
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-pressed', String(theme === 'light'));
  }
}

/* ==========================================================================
   Mobile Navigation & Active Section Highlighting
   ========================================================================== */
function initNavigation() {
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');
  const links = document.querySelectorAll('.nav__link');

  if (!toggle || !menu) return;

  const closeMenu = () => {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  links.forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
}

/* ==========================================================================
   Hydration Renderers
   ========================================================================== */
function renderProfile(profile) {
  const heroContent = document.getElementById('hero-content');
  const heroMeta = document.getElementById('hero-meta');
  const aboutBody = document.getElementById('about-body');
  const contactDetails = document.getElementById('contact-details');
  const navBrandText = document.querySelector('.nav__brand-text');
  const footerLinks = document.getElementById('footer-links');

  if (!profile) {
    if (heroContent) {
      heroContent.innerHTML = '';
      heroContent.appendChild(createEl('h1', 'hero__title', 'Welcome to My Portfolio'));
      heroContent.appendChild(
        createEl(
          'p',
          'hero__tagline',
          'Database is connected, but no profile data was found. Run `npm run seed` to populate sample data.'
        )
      );
    }
    if (aboutBody) {
      aboutBody.innerHTML = '';
      aboutBody.appendChild(createEl('p', '', 'No bio available yet.'));
    }
    return;
  }

  document.title = `${profile.name} | Portfolio`;
  if (navBrandText) navBrandText.textContent = profile.name;

  // Hero
  if (heroContent) {
    heroContent.innerHTML = '';

    const badge = createEl(
      'div',
      profile.availabilityStatus
        ? 'availability-badge'
        : 'availability-badge availability-badge--busy'
    );
    badge.appendChild(createEl('span', 'availability-dot'));
    badge.appendChild(
      createEl(
        'span',
        '',
        profile.availabilityStatus ? 'Available for new opportunities' : 'Currently booked'
      )
    );
    heroContent.appendChild(badge);

    heroContent.appendChild(createEl('h1', 'hero__title', `Hi, I'm ${profile.name}.`));
    heroContent.appendChild(createEl('p', 'hero__tagline', profile.tagline));

    const ctaWrap = createEl('div', 'hero__cta');
    const projectsBtn = createEl('a', 'btn btn--primary', 'View Projects');
    projectsBtn.href = '#projects';
    ctaWrap.appendChild(projectsBtn);

    const contactBtn = createEl('a', 'btn btn--secondary', 'Get in Touch');
    contactBtn.href = '#contact';
    ctaWrap.appendChild(contactBtn);

    const resumeHref = safeHref(profile.resumeUrl);
    if (resumeHref) {
      const resumeBtn = createEl('a', 'btn btn--secondary', 'Resume');
      resumeBtn.href = resumeHref;
      resumeBtn.target = '_blank';
      resumeBtn.rel = 'noopener noreferrer';
      ctaWrap.appendChild(resumeBtn);
    }
    heroContent.appendChild(ctaWrap);

    const socials = createEl('div', 'hero__socials');
    const githubHref = safeHref(profile.githubUrl);
    if (githubHref) {
      const gh = createEl('a', 'social-link', 'GitHub →');
      gh.href = githubHref;
      gh.target = '_blank';
      gh.rel = 'noopener noreferrer';
      socials.appendChild(gh);
    }

    const linkedinHref = safeHref(profile.linkedinUrl);
    if (linkedinHref) {
      const li = createEl('a', 'social-link', 'LinkedIn →');
      li.href = linkedinHref;
      li.target = '_blank';
      li.rel = 'noopener noreferrer';
      socials.appendChild(li);
    }

    if (profile.email) {
      const mail = createEl('a', 'social-link', `${profile.email} →`);
      mail.href = `mailto:${profile.email}`;
      socials.appendChild(mail);
    }
    heroContent.appendChild(socials);
  }

  // Hero card meta
  if (heroMeta) {
    heroMeta.innerHTML = '';
    heroMeta.appendChild(createEl('span', '', profile.location || 'Remote'));
    heroMeta.appendChild(createEl('span', '', 'Full-Stack'));
  }

  // About bio
  if (aboutBody) {
    aboutBody.innerHTML = '';
    const paragraphs = String(profile.bio || '').split(/\n{2,}/);
    paragraphs.forEach((p) => {
      if (p.trim()) {
        aboutBody.appendChild(createEl('p', '', p.trim()));
      }
    });
  }

  // Contact details list
  if (contactDetails) {
    contactDetails.innerHTML = '';
    if (profile.email) {
      const li = createEl('li', 'contact__detail-item');
      li.appendChild(createEl('span', 'contact__detail-label', 'Email'));
      const a = createEl('a', 'project-link', profile.email);
      a.href = `mailto:${profile.email}`;
      li.appendChild(a);
      contactDetails.appendChild(li);
    }
    if (profile.location) {
      const li = createEl('li', 'contact__detail-item');
      li.appendChild(createEl('span', 'contact__detail-label', 'Location'));
      li.appendChild(createEl('span', '', profile.location));
      contactDetails.appendChild(li);
    }
    if (safeHref(profile.githubUrl)) {
      const li = createEl('li', 'contact__detail-item');
      li.appendChild(createEl('span', 'contact__detail-label', 'GitHub'));
      const a = createEl('a', 'project-link', profile.githubUrl.replace(/^https?:\/\//, ''));
      a.href = safeHref(profile.githubUrl);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      li.appendChild(a);
      contactDetails.appendChild(li);
    }
  }

  // Footer links
  if (footerLinks) {
    footerLinks.innerHTML = '';
    if (safeHref(profile.githubUrl)) {
      const a = createEl('a', '', 'GitHub');
      a.href = safeHref(profile.githubUrl);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      footerLinks.appendChild(a);
    }
    if (safeHref(profile.linkedinUrl)) {
      const a = createEl('a', '', 'LinkedIn');
      a.href = safeHref(profile.linkedinUrl);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      footerLinks.appendChild(a);
    }
    if (profile.email) {
      const a = createEl('a', '', 'Email');
      a.href = `mailto:${profile.email}`;
      footerLinks.appendChild(a);
    }
  }
}

function renderSkills(skillsByCategory, selectedCategory = 'All') {
  const grid = document.getElementById('skills-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const categories = Object.keys(skillsByCategory).filter((cat) => {
    const items = skillsByCategory[cat] || [];
    if (items.length === 0) return false;
    return selectedCategory === 'All' || cat === selectedCategory;
  });

  if (categories.length === 0) {
    grid.appendChild(createEl('div', 'empty-state', 'No skills found for this category.'));
    return;
  }

  categories.forEach((category) => {
    const card = createEl('article', 'skill-group');
    const heading = createEl('h3', 'skill-group__title');
    heading.appendChild(createEl('span', '', category));
    heading.appendChild(
      createEl('span', 'skill-group__count', `${skillsByCategory[category].length}`)
    );
    card.appendChild(heading);

    const list = createEl('ul', 'skill-list');
    skillsByCategory[category].forEach((skill) => {
      const item = createEl('li', 'skill-item');
      const top = createEl('div', 'skill-item__top');
      top.appendChild(createEl('span', 'skill-item__name', skill.name));
      top.appendChild(createEl('span', 'skill-item__pct', `${skill.proficiency}%`));
      item.appendChild(top);

      const bar = createEl('div', 'skill-bar');
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-valuenow', String(skill.proficiency));
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', '100');
      bar.setAttribute('aria-label', `${skill.name} proficiency`);

      const fill = createEl('div', 'skill-bar__fill');
      fill.style.width = `${Math.max(1, Math.min(100, Number(skill.proficiency) || 0))}%`;
      bar.appendChild(fill);

      item.appendChild(bar);
      list.appendChild(item);
    });

    card.appendChild(list);
    grid.appendChild(card);
  });
}

function initSkillTabs() {
  const tabsContainer = document.getElementById('skills-tabs');
  if (!tabsContainer) return;

  tabsContainer.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-skill-category]');
    if (!btn) return;

    const category = btn.getAttribute('data-skill-category');
    state.activeSkillCategory = category;

    tabsContainer.querySelectorAll('[data-skill-category]').forEach((tab) => {
      const active = tab === btn;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    renderSkills(state.skills, category);
  });
}

function renderProjectFilters(projects) {
  const container = document.getElementById('projects-filters');
  if (!container) return;

  const categories = ['all', ...new Set(projects.map((p) => p.category).filter(Boolean))];
  container.innerHTML = '';

  categories.forEach((category) => {
    const label = category === 'all' ? 'All' : category;
    const btn = createEl('button', 'filter-btn', label);
    btn.type = 'button';
    btn.setAttribute('data-project-category', category);
    if (category.toLowerCase() === state.activeProjectCategory.toLowerCase()) {
      btn.classList.add('is-active');
    }
    container.appendChild(btn);
  });
}

function renderProjects(projects) {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;
  grid.innerHTML = '';

  if (!projects || projects.length === 0) {
    grid.appendChild(createEl('div', 'empty-state', 'No projects match this filter.'));
    return;
  }

  projects.forEach((project) => {
    const card = createEl('article', 'project-card');

    const top = createEl('div');
    const header = createEl('div', 'project-card__header');
    header.appendChild(createEl('span', 'project-card__category', project.category));
    if (project.featured) {
      header.appendChild(createEl('span', 'project-card__featured', 'Featured'));
    }
    top.appendChild(header);

    top.appendChild(createEl('h3', 'project-card__title', project.title));
    top.appendChild(createEl('p', 'project-card__summary', project.summary));
    top.appendChild(createEl('p', 'project-card__description', project.description));

    if (Array.isArray(project.techStack) && project.techStack.length > 0) {
      const tags = createEl('div', 'project-card__tags');
      project.techStack.forEach((tech) => {
        tags.appendChild(createEl('span', 'tech-badge', tech));
      });
      top.appendChild(tags);
    }

    card.appendChild(top);

    const links = createEl('div', 'project-card__links');
    const liveHref = safeHref(project.liveUrl);
    if (liveHref) {
      const liveLink = createEl('a', 'project-link', 'Live Demo ↗');
      liveLink.href = liveHref;
      liveLink.target = '_blank';
      liveLink.rel = 'noopener noreferrer';
      links.appendChild(liveLink);
    }

    const repoHref = safeHref(project.repoUrl);
    if (repoHref) {
      const repoLink = createEl('a', 'project-link', 'Source Code ↗');
      repoLink.href = repoHref;
      repoLink.target = '_blank';
      repoLink.rel = 'noopener noreferrer';
      links.appendChild(repoLink);
    }

    if (links.children.length > 0) {
      card.appendChild(links);
    }

    grid.appendChild(card);
  });
}

function initProjectFilters() {
  const container = document.getElementById('projects-filters');
  if (!container) return;

  container.addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-project-category]');
    if (!btn) return;

    const category = btn.getAttribute('data-project-category');
    state.activeProjectCategory = category;

    container.querySelectorAll('[data-project-category]').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
    });

    const grid = document.getElementById('projects-grid');
    if (grid) {
      grid.innerHTML =
        '<div class="skeleton-card skeleton-card--tall" aria-hidden="true"></div>'.repeat(3);
    }

    try {
      const filtered = await fetchProjects(category);
      renderProjects(filtered);
    } catch (error) {
      if (grid) {
        grid.innerHTML = '';
        grid.appendChild(
          createEl('div', 'empty-state', error.message || 'Unable to filter projects.')
        );
      }
    }
  });
}

/* ==========================================================================
   Contact Form Validation & Submission
   ========================================================================== */
function setFieldError(fieldName, message) {
  const input = document.getElementById(`contact-${fieldName}`);
  const errorEl = document.getElementById(`error-${fieldName}`);
  if (input) {
    input.classList.toggle('is-invalid', Boolean(message));
    input.setAttribute('aria-invalid', String(Boolean(message)));
  }
  if (errorEl) {
    errorEl.textContent = message || '';
  }
}

function showToast(type, message) {
  const toast = document.getElementById('contact-toast');
  if (!toast) return;
  toast.className = `toast ${type === 'success' ? 'toast--success' : 'toast--error'}`;
  toast.textContent = message;
  toast.hidden = false;
}

function hideToast() {
  const toast = document.getElementById('contact-toast');
  if (!toast) return;
  toast.hidden = true;
  toast.textContent = '';
}

function validateFormValues(values) {
  const errors = {};

  if (!values.name || values.name.length < 2 || values.name.length > 100) {
    errors.name = 'Name must be between 2 and 100 characters.';
  }
  if (!values.email || !EMAIL_REGEX.test(values.email) || values.email.length > 150) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!values.subject || values.subject.length < 3 || values.subject.length > 150) {
    errors.subject = 'Subject must be between 3 and 150 characters.';
  }
  if (!values.message || values.message.length < 10 || values.message.length > 3000) {
    errors.message = 'Message must be between 10 and 3000 characters.';
  }

  return errors;
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit');
  if (!form || !submitBtn) return;

  const fields = ['name', 'email', 'subject', 'message'];

  fields.forEach((field) => {
    const input = document.getElementById(`contact-${field}`);
    input?.addEventListener('input', () => {
      setFieldError(field, '');
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideToast();

    const values = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      subject: form.subject.value.trim(),
      message: form.message.value.trim(),
    };

    const clientErrors = validateFormValues(values);
    fields.forEach((f) => setFieldError(f, clientErrors[f] || ''));

    if (Object.keys(clientErrors).length > 0) {
      const firstInvalid = fields.find((f) => clientErrors[f]);
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      showToast('error', 'Please fix the highlighted fields before submitting.');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add('is-loading');
    const btnText = submitBtn.querySelector('.btn__text');
    if (btnText) btnText.textContent = 'Sending...';

    try {
      const res = await submitContactForm(values);
      form.reset();
      showToast('success', res.message || 'Message sent successfully!');
    } catch (error) {
      if (Array.isArray(error.errors)) {
        error.errors.forEach((err) => {
          if (err.field) setFieldError(err.field, err.message);
        });
      }
      showToast('error', error.message || 'Unable to send message. Please try again.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.classList.remove('is-loading');
      if (btnText) btnText.textContent = 'Send Message';
    }
  });
}

/* ==========================================================================
   Bootstrap Application
   ========================================================================== */
async function initPortfolio() {
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  initTheme();
  initNavigation();
  initSkillTabs();
  initProjectFilters();
  initContactForm();

  try {
    const data = await fetchPortfolio();
    state.profile = data.profile;
    state.skills = data.skills || {};
    state.projects = data.projects || [];

    renderProfile(state.profile);
    renderSkills(state.skills, state.activeSkillCategory);
    renderProjectFilters(state.projects);
    renderProjects(state.projects);
  } catch (error) {
    const alertEl = document.getElementById('global-alert');
    if (alertEl) {
      alertEl.textContent = `Unable to load portfolio data: ${error.message}`;
      alertEl.hidden = false;
    }
  }
}

document.addEventListener('DOMContentLoaded', initPortfolio);
