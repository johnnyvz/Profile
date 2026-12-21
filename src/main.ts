/**
 * Johan van Zyl — personal profile site.
 *
 * Vanilla TypeScript, no runtime dependencies.
 * Compiled to `js/main.js` via `npm run build`.
 */

import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  LANGUAGE_ORDER,
  REPOS,
  type Repo,
  type RepoCategory,
  type RepoLanguage,
  type RepoShot,
} from './repos.js';
import { COURSES, type CourseStatus } from './training.js';

type Theme = 'dark' | 'light';

const THEME_KEY = 'theme';
const ROTATE_INTERVAL_MS = 2800;
const SCROLL_THRESHOLD = 12;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Small inline icons built from constant markup (never user or API input). */
const ICONS = {
  lock: '<svg class="icon" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
  star: '<svg class="icon icon--solid" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M12 3.2l2.6 5.4 6 .9-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6L3.4 9.5l6-.9Z"/></svg>',
  arrow: '<svg class="icon" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
  check: '<svg class="icon" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  globe: '<svg class="icon" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.6 2.4 14.4 0 17M12 3.5c-2.4 2.6-2.4 14.4 0 17"/></svg>',
  external: '<svg class="icon" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4 10.5 13.5"/><path d="M18 14.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3.5"/></svg>',
  camera: '<svg class="icon" viewBox="0 0 24 24" width="11" height="11" aria-hidden="true"><path d="M4 8.5h2.8L8.4 6h7.2l1.6 2.5H20a1.5 1.5 0 0 1 1.5 1.5v7.5A1.5 1.5 0 0 1 20 19H4a1.5 1.5 0 0 1-1.5-1.5V10A1.5 1.5 0 0 1 4 8.5Z"/><circle cx="12" cy="13.5" r="3.2"/></svg>',
  brush: '<svg class="icon" viewBox="0 0 24 24" width="11" height="11" aria-hidden="true"><path d="M4 20c2.5 0 3.3-1.3 3.7-2.8.4-1.6 1.3-2.2 2.8-2.2L19.5 6a2 2 0 0 0-2.8-2.8L7.6 12.3c0 1.5-.7 2.4-2.2 2.8C3.9 15.5 3 18 4 20Z"/></svg>',
  chevronLeft: '<svg class="icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg>',
  chevronRight: '<svg class="icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg>',
} as const;

const MONTHS: readonly string[] = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/* ------------------------------------------------------------------ utils */

function qs<T extends Element>(selector: string, root: ParentNode = document): T | null {
  return root.querySelector<T>(selector);
}

function qsa<T extends Element>(selector: string, root: ParentNode = document): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

function safeReadStore(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWriteStore(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* Storage disabled (private mode) — the theme still applies for this session. */
  }
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

function formatMonth(isoDate: string): string {
  const [year, month] = isoDate.split('-');
  const monthName = MONTHS[Number(month) - 1];
  return monthName ? `${monthName} ${year}` : isoDate;
}

function languageModifier(language: RepoLanguage): string {
  switch (language) {
    case 'C#':
      return 'csharp';
    case 'Python':
      return 'python';
    case 'HTML':
      return 'html';
  }
}

/* --------------------------------------------------------------- theming */

const rootEl = document.documentElement;
const themeToggle = qs<HTMLButtonElement>('#theme-toggle');
const themeColorMeta = qs<HTMLMetaElement>('meta[name="theme-color"]');
const systemLight = window.matchMedia('(prefers-color-scheme: light)');

function storedTheme(): Theme | null {
  const value = safeReadStore(THEME_KEY);
  return value === 'light' || value === 'dark' ? value : null;
}

function currentTheme(): Theme {
  return rootEl.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function syncMetaAndToggle(theme: Theme): void {
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', theme === 'light' ? '#f6f7fb' : '#0a0c11');
  }

  if (themeToggle) {
    const isLight = theme === 'light';
    themeToggle.setAttribute('aria-pressed', String(isLight));
    themeToggle.setAttribute(
      'aria-label',
      isLight ? 'Switch to dark theme' : 'Switch to light theme'
    );
  }
}

function applyTheme(theme: Theme, persist: boolean): void {
  rootEl.setAttribute('data-theme', theme);

  if (persist) {
    safeWriteStore(THEME_KEY, theme);
  }

  syncMetaAndToggle(theme);
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
  });
}

syncMetaAndToggle(currentTheme());

// Follow OS changes only while the visitor has not picked a theme explicitly.
systemLight.addEventListener('change', (event: MediaQueryListEvent) => {
  if (storedTheme()) {
    return;
  }
  applyTheme(event.matches ? 'light' : 'dark', false);
});

/* ------------------------------------------------------------ navigation */

const nav = qs<HTMLElement>('#nav');
const burger = qs<HTMLButtonElement>('#burger');
const navPanel = qs<HTMLElement>('#nav-links');
const mobileNavQuery = window.matchMedia('(max-width: 960px)');

function isNavOpen(): boolean {
  return burger?.getAttribute('aria-expanded') === 'true';
}

function setNavOpen(open: boolean): void {
  if (!burger || !navPanel) {
    return;
  }

  burger.setAttribute('aria-expanded', String(open));
  navPanel.classList.toggle('is-open', open);
}

if (burger && navPanel) {
  burger.addEventListener('click', () => {
    setNavOpen(!isNavOpen());
  });

  // Tapping a destination always closes the mobile panel.
  qsa<HTMLAnchorElement>('.nav__link', navPanel).forEach((link) => {
    link.addEventListener('click', () => setNavOpen(false));
  });

  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Escape' && isNavOpen()) {
      setNavOpen(false);
      burger.focus();
    }
  });

  document.addEventListener('pointerdown', (event: PointerEvent) => {
    if (!isNavOpen()) {
      return;
    }

    const target = event.target;
    if (target instanceof Node && !navPanel.contains(target) && !burger.contains(target)) {
      setNavOpen(false);
    }
  });

  const handleBreakpointChange = (event: MediaQueryListEvent): void => {
    if (!event.matches) {
      setNavOpen(false);
    }
  };

  mobileNavQuery.addEventListener('change', handleBreakpointChange);
}

const scrollProgress = qs<HTMLElement>('#scroll-progress');
const navLinks = qsa<HTMLAnchorElement>('.nav__link');

function setActiveNav(id: string): void {
  navLinks.forEach((link) => {
    link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
  });
}

function handleScroll(): void {
  if (nav) {
    nav.classList.toggle('is-scrolled', window.scrollY > SCROLL_THRESHOLD);
  }

  if (scrollProgress) {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  if (window.scrollY < 120) {
    setActiveNav('hero');
  }
}

handleScroll();
window.addEventListener('scroll', handleScroll, { passive: true });

// Scroll-spy: highlight the nav link for whichever section is crossing the
// middle of the viewport.
const spiedSections = navLinks
  .map((link) => {
    const href = link.getAttribute('href') ?? '';
    return href.startsWith('#') ? qs<HTMLElement>(href) : null;
  })
  .filter((section): section is HTMLElement => section !== null);

if (spiedSections.length && typeof IntersectionObserver !== 'undefined') {
  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveNav(entry.target.id);
        }
      });
    },
    { rootMargin: '-42% 0px -52% 0px', threshold: 0 }
  );

  spiedSections.forEach((section) => spyObserver.observe(section));
}

/* ------------------------------------------------------ count-up stats */

function initCountUp(): void {
  const nums = qsa<HTMLElement>('.stats__num[data-count-to]');
  if (!nums.length || prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
    return;
  }

  const animate = (node: HTMLElement): void => {
    const target = Number(node.dataset.countTo);
    if (!Number.isFinite(target)) {
      return;
    }
    const suffix = node.dataset.countSuffix ?? '';
    const duration = 1400;
    const startTime = performance.now();

    const step = (now: number): void => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      node.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }
        observer.unobserve(entry.target);
        const node = entry.target as HTMLElement;
        node.textContent = `0${node.dataset.countSuffix ?? ''}`;
        animate(node);
      });
    },
    { threshold: 0.4 }
  );

  nums.forEach((node) => observer.observe(node));
}

/* ---------------------------------------------------- repository showcase */

const REPO_TOTAL = REPOS.length;
const sortedRepos: readonly Repo[] = [...REPOS].sort((a, b) => {
  if (a.featured !== b.featured) {
    return a.featured ? -1 : 1;
  }
  return b.updated.localeCompare(a.updated);
});
const repoById = new Map<string, Repo>(sortedRepos.map((repo) => [repo.id, repo]));
const repoSearchIndex = new Map<string, string>(
  sortedRepos.map((repo) => [
    repo.id,
    [
      repo.id,
      repo.title,
      repo.language,
      CATEGORY_LABELS[repo.category],
      repo.featured ? 'featured' : '',
      repo.blurb,
      repo.overview,
      repo.stack.join(' '),
      repo.highlights.join(' '),
    ]
      .join(' ')
      .toLowerCase(),
  ])
);

interface RepoFilters {
  query: string;
  language: 'all' | RepoLanguage;
  category: 'all' | RepoCategory;
}

interface FilterOption<T extends string> {
  value: T;
  label: string;
  count: number;
}

const repoFilters: RepoFilters = { query: '', language: 'all', category: 'all' };

const repoGrid = qs<HTMLElement>('#repo-grid');
const repoSearchInput = qs<HTMLInputElement>('#repo-search');
const repoLangFilters = qs<HTMLElement>('#repo-lang-filters');
const repoCatFilters = qs<HTMLElement>('#repo-cat-filters');
const repoCountEl = qs<HTMLElement>('#repo-count');
const repoEmptyEl = qs<HTMLElement>('#repo-empty');
const repoResetBtn = qs<HTMLButtonElement>('#repo-reset');
const repoClearBtn = qs<HTMLButtonElement>('#repo-clear');
const repoStatsEl = qs<HTMLElement>('#repo-stats');

const statRepos = qs<HTMLElement>('#stat-repos');
if (statRepos) {
  statRepos.dataset.countTo = String(REPO_TOTAL);
  statRepos.textContent = String(REPO_TOTAL);
}
qsa<HTMLElement>('#github-repo-count').forEach((node) => {
  node.textContent = String(REPO_TOTAL);
});

function createFilterButton<T extends string>(
  option: FilterOption<T>,
  active: boolean,
  onPick: (value: T) => void
): HTMLButtonElement {
  const button = el('button', `filter${active ? ' is-active' : ''}`);
  button.type = 'button';
  button.dataset.value = option.value;
  button.setAttribute('aria-pressed', String(active));
  button.append(document.createTextNode(option.label), el('span', 'filter__count', String(option.count)));
  button.addEventListener('click', () => onPick(option.value));
  return button;
}

function renderRepoFilters(): void {
  if (repoLangFilters) {
    repoLangFilters.textContent = '';
    const options: FilterOption<'all' | RepoLanguage>[] = [
      { value: 'all', label: 'All languages', count: REPO_TOTAL },
      ...LANGUAGE_ORDER.filter((language) => REPOS.some((repo) => repo.language === language)).map(
        (language) => ({
          value: language,
          label: language,
          count: REPOS.filter((repo) => repo.language === language).length,
        })
      ),
    ];
    options.forEach((option) => {
      repoLangFilters.appendChild(
        createFilterButton<'all' | RepoLanguage>(option, repoFilters.language === option.value, (value) => {
          repoFilters.language = value;
          renderRepoFilters();
          applyRepoFilters();
        })
      );
    });
  }

  if (repoCatFilters) {
    repoCatFilters.textContent = '';
    const options: FilterOption<'all' | RepoCategory>[] = [
      { value: 'all', label: 'All categories', count: REPO_TOTAL },
      ...CATEGORY_ORDER.map((category) => ({
        value: category,
        label: CATEGORY_LABELS[category],
        count: REPOS.filter((repo) => repo.category === category).length,
      })),
    ];
    options.forEach((option) => {
      repoCatFilters.appendChild(
        createFilterButton<'all' | RepoCategory>(option, repoFilters.category === option.value, (value) => {
          repoFilters.category = value;
          renderRepoFilters();
          applyRepoFilters();
        })
      );
    });
  }
}

function matchesRepoFilters(repo: Repo): boolean {
  if (repoFilters.language !== 'all' && repo.language !== repoFilters.language) {
    return false;
  }
  if (repoFilters.category !== 'all' && repo.category !== repoFilters.category) {
    return false;
  }

  const tokens = repoFilters.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) {
    return true;
  }

  const haystack = repoSearchIndex.get(repo.id) ?? '';
  return tokens.every((token) => haystack.includes(token));
}

function applyRepoFilters(): void {
  if (!repoGrid) {
    return;
  }

  let shown = 0;
  qsa<HTMLElement>('.repo-card', repoGrid).forEach((card) => {
    const repo = repoById.get(card.dataset.repoId ?? '');
    const visible = repo ? matchesRepoFilters(repo) : false;
    card.hidden = !visible;
    if (visible) {
      shown += 1;
    }
  });

  repoGrid.hidden = shown === 0;

  const filtersActive =
    repoFilters.query.trim() !== '' ||
    repoFilters.language !== 'all' ||
    repoFilters.category !== 'all';
  if (repoClearBtn) {
    repoClearBtn.hidden = !filtersActive;
  }

  if (repoCountEl) {
    repoCountEl.textContent =
      shown === REPO_TOTAL
        ? `Showing all ${REPO_TOTAL} repositories`
        : `Showing ${shown} of ${REPO_TOTAL} repositories`;
  }

  if (repoEmptyEl) {
    repoEmptyEl.hidden = shown !== 0;
  }
}

function resetRepoFilters(): void {
  repoFilters.query = '';
  repoFilters.language = 'all';
  repoFilters.category = 'all';
  if (repoSearchInput) {
    repoSearchInput.value = '';
  }
  renderRepoFilters();
  applyRepoFilters();
}

function renderRepoStats(): void {
  if (!repoStatsEl) {
    return;
  }

  repoStatsEl.textContent = '';

  const commits = REPOS.reduce((total, repo) => total + repo.commits, 0);
  const featured = REPOS.filter((repo) => repo.featured).length;
  const languages = LANGUAGE_ORDER.filter((language) =>
    REPOS.some((repo) => repo.language === language)
  );
  const langCounts = new Map<RepoLanguage, number>(
    languages.map((language) => [language, REPOS.filter((repo) => repo.language === language).length])
  );

  const tiles = el('div', 'repo-stats__tiles');
  const addStat = (value: string, label: string): void => {
    const item = el('div', 'repo-stat');
    item.append(el('span', 'repo-stat__value', value), el('span', 'repo-stat__label', label));
    tiles.appendChild(item);
  };

  addStat(String(REPO_TOTAL), 'Repositories');
  addStat(String(commits), 'Commits');
  addStat(String(featured), 'Featured builds');
  addStat(String(languages.length), 'Languages');

  const langsWrap = el('div', 'repo-stats__langs');
  const bar = el('div', 'lang-bar');
  bar.setAttribute('role', 'img');
  bar.setAttribute(
    'aria-label',
    `Language mix: ${languages
      .map((language) => `${langCounts.get(language) ?? 0} ${language}`)
      .join(', ')} repositories`
  );
  const legend = el('div', 'lang-legend');

  languages.forEach((language) => {
    const count = langCounts.get(language) ?? 0;
    const modifier = languageModifier(language);

    const segment = el('span', `lang-bar__seg lang-bar__seg--${modifier}`);
    segment.style.width = `${((count / REPO_TOTAL) * 100).toFixed(2)}%`;
    bar.appendChild(segment);

    const legendItem = el('span', 'lang-legend__item');
    legendItem.append(
      el('i', `lang-dot lang-dot--${modifier}`),
      document.createTextNode(`${language} · ${count} ${count === 1 ? 'repository' : 'repositories'}`)
    );
    legend.appendChild(legendItem);
  });

  langsWrap.append(bar, legend);
  repoStatsEl.append(tiles, langsWrap);
}

function cardImageFor(repo: Repo): { src: string; alt: string; isArt: boolean } {
  if (repo.preview) {
    return { ...repo.preview, isArt: false };
  }
  const first = repo.screens?.[0];
  if (first) {
    return { src: first.src, alt: first.alt, isArt: false };
  }
  return { src: repo.art, alt: repo.artAlt, isArt: true };
}

function mediaBadgeFor(repo: Repo): string | null {
  const screens = repo.screens ?? [];
  if (!screens.length) {
    return null;
  }
  const illustrative = screens.every((shot) => shot.kind === 'illustration');
  if (illustrative) {
    return `${ICONS.brush}<span>Design preview</span>`;
  }
  const count = screens.length;
  return `${ICONS.camera}<span>${count} ${count === 1 ? 'screenshot' : 'screenshots'}</span>`;
}

function createRepoCard(repo: Repo, index: number): HTMLElement {
  const card = el('article', `repo-card card${repo.featured ? ' repo-card--featured' : ''}`);
  card.dataset.repoId = repo.id;
  card.dataset.reveal = '';
  card.dataset.glow = '';
  card.style.setProperty('--reveal-delay', `${Math.min(index, 8) * 55}ms`);

  const artButton = el('button', 'repo-card__art');
  artButton.type = 'button';
  artButton.dataset.repoOpen = repo.id;
  artButton.setAttribute('aria-label', `View details for ${repo.title}`);

  const image = cardImageFor(repo);
  const img = document.createElement('img');
  img.src = image.src;
  img.alt = image.alt;
  img.width = 1600;
  img.height = 900;
  img.loading = 'lazy';
  img.decoding = 'async';
  artButton.appendChild(img);

  const badges = el('span', 'repo-card__badges');
  const visibilityBadge = el('span', `pill ${repo.isPublic ? 'pill--public' : 'pill--private'}`);
  visibilityBadge.innerHTML = repo.isPublic
    ? `${ICONS.globe}<span>Public</span>`
    : `${ICONS.lock}<span>Private</span>`;
  badges.appendChild(visibilityBadge);
  if (repo.featured) {
    const featuredBadge = el('span', 'pill pill--featured');
    featuredBadge.innerHTML = `${ICONS.star}<span>Featured</span>`;
    badges.appendChild(featuredBadge);
  }
  artButton.appendChild(badges);

  const mediaBadge = mediaBadgeFor(repo);
  if (mediaBadge) {
    const kindBadge = el('span', 'repo-card__kind');
    kindBadge.innerHTML = mediaBadge;
    artButton.appendChild(kindBadge);
  }

  const preview = el('span', 'repo-card__preview', 'Quick look');
  preview.setAttribute('aria-hidden', 'true');
  artButton.appendChild(preview);

  const body = el('div', 'repo-card__body');

  const meta = el('div', 'repo-card__meta');
  const lang = el('span', 'repo-card__lang');
  lang.append(
    el('i', `lang-dot lang-dot--${languageModifier(repo.language)}`),
    document.createTextNode(`${repo.language} · ${CATEGORY_LABELS[repo.category]}`)
  );
  meta.append(lang, el('span', 'repo-card__id', repo.id));

  const title = el('h3', 'repo-card__title', repo.title);
  const blurb = el('p', 'repo-card__blurb', repo.blurb);

  const chips = el('ul', 'chips repo-card__stack');
  chips.setAttribute('aria-label', 'Tech stack');
  repo.stack.slice(0, 4).forEach((item) => chips.appendChild(el('li', 'chip', item)));
  if (repo.stack.length > 4) {
    chips.appendChild(el('li', 'chip chip--more', `+${repo.stack.length - 4}`));
  }

  const foot = el('div', 'repo-card__foot');
  foot.append(
    el('span', 'repo-card__stat', `${repo.commits} ${repo.commits === 1 ? 'commit' : 'commits'}`),
    el('span', 'repo-card__sep', '·'),
    el('span', 'repo-card__stat', `Updated ${formatMonth(repo.updated)}`)
  );

  const openButton = el('button', 'repo-card__open');
  openButton.type = 'button';
  openButton.dataset.repoOpen = repo.id;
  openButton.innerHTML = `Details ${ICONS.arrow}`;
  foot.appendChild(openButton);

  body.append(meta, title, blurb, chips, foot);
  card.append(artButton, body);
  return card;
}

function renderRepoGrid(): void {
  if (!repoGrid) {
    return;
  }

  repoGrid.textContent = '';
  sortedRepos.forEach((repo, index) => {
    repoGrid.appendChild(createRepoCard(repo, index));
  });
}

/* ------------------------------------------------------ repository dialog */

const repoModal = qs<HTMLDialogElement>('#repo-modal');
const repoModalClose = qs<HTMLButtonElement>('#repo-modal-close');
const repoModalDismiss = qs<HTMLButtonElement>('#repo-modal-dismiss');
const repoModalContact = qs<HTMLAnchorElement>('#repo-modal-contact');
const repoModalArtWrap = qs<HTMLElement>('#repo-modal-art-wrap');
const repoModalArt = qs<HTMLImageElement>('#repo-modal-art');
const repoGallery = qs<HTMLElement>('#repo-modal-gallery');
const galleryStage = qs<HTMLElement>('#gallery-stage');
const galleryCaption = qs<HTMLElement>('#gallery-caption');
const galleryCounter = qs<HTMLElement>('#gallery-counter');
const galleryThumbs = qs<HTMLElement>('#gallery-thumbs');
const galleryPrev = qs<HTMLButtonElement>('#gallery-prev');
const galleryNext = qs<HTMLButtonElement>('#gallery-next');
let lastModalTrigger: HTMLElement | null = null;

/* Screenshot gallery shown at the top of the repository dialog. */
let galleryShots: readonly RepoShot[] = [];
let galleryIndex = 0;

function showGallerySlide(index: number): void {
  if (!galleryStage || !galleryShots.length) {
    return;
  }

  galleryIndex = (index + galleryShots.length) % galleryShots.length;
  const shot = galleryShots[galleryIndex];
  const kind = shot.kind ?? 'wide';

  galleryStage.className = `gallery__stage gallery__stage--${kind}`;
  galleryStage.textContent = '';

  const image = document.createElement('img');
  image.className = 'gallery__img';
  image.src = shot.src;
  image.alt = shot.alt;
  image.decoding = 'async';
  galleryStage.appendChild(image);

  if (kind === 'illustration') {
    const ribbon = el('span', 'gallery__ribbon');
    ribbon.innerHTML = `${ICONS.brush}<span>Illustrative preview</span>`;
    galleryStage.appendChild(ribbon);
  }

  if (galleryCaption) {
    galleryCaption.textContent = shot.caption;
  }
  if (galleryCounter) {
    galleryCounter.textContent = galleryShots.length > 1 ? `${galleryIndex + 1} / ${galleryShots.length}` : '';
  }

  qsa<HTMLButtonElement>('.gallery__thumb', galleryThumbs ?? galleryStage).forEach((thumb, thumbIndex) => {
    const active = thumbIndex === galleryIndex;
    thumb.classList.toggle('is-active', active);
    thumb.setAttribute('aria-current', active ? 'true' : 'false');
  });
}

function stepGallery(delta: number): void {
  if (galleryShots.length > 1) {
    showGallerySlide(galleryIndex + delta);
  }
}

function fillRepoGallery(repo: Repo): void {
  galleryShots = repo.screens ?? [];
  galleryIndex = 0;

  const hasGallery = galleryShots.length > 0 && !!galleryStage && !!repoGallery;
  if (repoModalArtWrap) {
    repoModalArtWrap.hidden = hasGallery;
  }
  if (repoModalArt) {
    if (hasGallery) {
      repoModalArt.removeAttribute('src');
      repoModalArt.alt = '';
    } else {
      repoModalArt.src = repo.art;
      repoModalArt.alt = repo.artAlt;
    }
  }
  if (!repoGallery) {
    return;
  }

  repoGallery.hidden = !hasGallery;
  if (!hasGallery) {
    return;
  }

  const multiple = galleryShots.length > 1;
  if (galleryPrev) {
    galleryPrev.hidden = !multiple;
  }
  if (galleryNext) {
    galleryNext.hidden = !multiple;
  }

  if (galleryThumbs) {
    galleryThumbs.textContent = '';
    galleryThumbs.hidden = !multiple;
    galleryShots.forEach((shot, index) => {
      const thumb = el('button', `gallery__thumb${shot.kind === 'phone' ? ' gallery__thumb--phone' : ''}`);
      thumb.type = 'button';
      thumb.title = shot.caption;
      thumb.setAttribute('aria-label', `Show ${shot.kind === 'phone' || shot.kind === 'wide' ? 'screenshot' : 'preview'} ${index + 1}: ${shot.caption}`);

      const thumbImage = document.createElement('img');
      thumbImage.src = shot.src;
      thumbImage.alt = '';
      thumbImage.loading = 'lazy';
      thumbImage.decoding = 'async';
      thumb.appendChild(thumbImage);

      thumb.addEventListener('click', () => showGallerySlide(index));
      galleryThumbs.appendChild(thumb);
    });
  }

  showGallerySlide(0);
}

function fillRepoModal(repo: Repo): void {
  fillRepoGallery(repo);

  const badges = qs<HTMLElement>('#repo-modal-badges');
  if (badges) {
    badges.textContent = '';
    const languageBadge = el('span', 'pill pill--accent', repo.language);
    const categoryBadge = el('span', 'pill', CATEGORY_LABELS[repo.category]);
    const visibilityBadge = el('span', `pill ${repo.isPublic ? 'pill--public' : 'pill--private'}`);
    visibilityBadge.innerHTML = repo.isPublic
      ? `${ICONS.globe}<span>Public</span>`
      : `${ICONS.lock}<span>Private</span>`;
    badges.append(languageBadge, categoryBadge, visibilityBadge);
    if (repo.featured) {
      const featuredBadge = el('span', 'pill pill--featured');
      featuredBadge.innerHTML = `${ICONS.star}<span>Featured</span>`;
      badges.appendChild(featuredBadge);
    }
  }

  const title = qs<HTMLElement>('#repo-modal-title');
  if (title) {
    title.textContent = repo.title;
  }

  const meta = qs<HTMLElement>('#repo-modal-meta');
  if (meta) {
    meta.textContent = `Repository: ${repo.id}`;
  }

  const overview = qs<HTMLElement>('#repo-modal-overview');
  if (overview) {
    overview.textContent = repo.overview;
  }

  const highlights = qs<HTMLElement>('#repo-modal-highlights');
  if (highlights) {
    highlights.textContent = '';
    repo.highlights.forEach((highlight) => highlights.appendChild(el('li', '', highlight)));
  }

  const stack = qs<HTMLElement>('#repo-modal-stack');
  if (stack) {
    stack.textContent = '';
    repo.stack.forEach((item) => stack.appendChild(el('li', 'chip', item)));
  }

  const facts = qs<HTMLElement>('#repo-modal-facts');
  if (facts) {
    facts.textContent = '';
    const rows: readonly [string, string][] = [
      ['Language', repo.language],
      ['Category', CATEGORY_LABELS[repo.category]],
      ['Commits', `${repo.commits} on the default branch`],
      ['Last updated', formatMonth(repo.updated)],
      [
        'Visibility',
        repo.isPublic ? 'Public — source on GitHub' : 'Private — source not public',
      ],
    ];
    rows.forEach(([label, value]) => {
      const row = el('div', 'repo-modal__fact');
      row.append(el('dt', '', label), el('dd', '', value));
      facts.appendChild(row);
    });
  }

  const note = qs<HTMLElement>('#repo-modal-note');
  if (note) {
    note.textContent = repo.isPublic
      ? `The full source of ${repo.title} is public on GitHub — browse the code, open an issue, or fork it as a starting point for your own profile.`
      : `This repository is private, so its source and commits are not linked publicly. Curious how ${repo.title} works? Get in touch and I'll happily walk you through it.`;
  }

  const links = qs<HTMLElement>('#repo-modal-links');
  if (links) {
    links.textContent = '';

    const addExternalLink = (label: string, href: string, primary: boolean): void => {
      const link = el('a', `btn ${primary ? 'btn--primary' : 'btn--ghost'}`);
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.innerHTML = `${label} ${ICONS.external}`;
      links.appendChild(link);
    };

    if (repo.isPublic && repo.repoUrl) {
      addExternalLink('View source on GitHub', repo.repoUrl, true);
    }
    if (repo.isPublic && repo.liveUrl) {
      addExternalLink('Visit the live site', repo.liveUrl, false);
    }
  }

  if (repoModalContact) {
    repoModalContact.className = `btn ${repo.isPublic ? 'btn--ghost' : 'btn--primary'}`;
  }
}

function isRepoModalOpen(): boolean {
  return repoModal ? repoModal.hasAttribute('open') : false;
}

function closeRepoModal(): void {
  if (!repoModal || !isRepoModalOpen()) {
    return;
  }
  if (typeof repoModal.close === 'function') {
    repoModal.close();
  } else {
    repoModal.removeAttribute('open');
    document.body.classList.remove('modal-open');
    lastModalTrigger?.focus();
  }
}

function openRepoModal(id: string, trigger: HTMLElement | null): void {
  const repo = repoById.get(id);
  if (!repo || !repoModal) {
    return;
  }

  lastModalTrigger = trigger;
  fillRepoModal(repo);

  const scroller = qs<HTMLElement>('#repo-modal-scroll');
  if (scroller) {
    scroller.scrollTop = 0;
  }

  if (typeof repoModal.showModal === 'function') {
    if (!repoModal.open) {
      repoModal.showModal();
    }
  } else {
    repoModal.setAttribute('open', '');
  }

  document.body.classList.add('modal-open');
  repoModalClose?.focus();
}

if (repoModal) {
  repoModal.addEventListener('click', (event: MouseEvent) => {
    // A click on the dialog element itself (not the panel inside) is a backdrop click.
    if (event.target === repoModal) {
      closeRepoModal();
    }
  });

  repoModal.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    lastModalTrigger?.focus();
  });

  repoModalClose?.addEventListener('click', closeRepoModal);
  repoModalDismiss?.addEventListener('click', closeRepoModal);
  galleryPrev?.addEventListener('click', () => stepGallery(-1));
  galleryNext?.addEventListener('click', () => stepGallery(1));

  // Close on Escape explicitly so the behaviour is identical across browsers
  // (and doesn't depend on the dialog's native cancel handling). Left/right
  // arrows step through the screenshot gallery while it is open.
  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (!isRepoModalOpen()) {
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      closeRepoModal();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepGallery(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepGallery(1);
    }
  });

  repoModalContact?.addEventListener('click', () => {
    closeRepoModal();
  });

  if (repoGrid) {
    repoGrid.addEventListener('click', (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-repo-open]') : null;
      if (target) {
        openRepoModal(target.dataset.repoOpen ?? '', target);
      }
    });
  }
}

if (repoSearchInput) {
  repoSearchInput.addEventListener('input', () => {
    repoFilters.query = repoSearchInput.value;
    applyRepoFilters();
  });
}

if (repoResetBtn) {
  repoResetBtn.addEventListener('click', resetRepoFilters);
}

if (repoClearBtn) {
  repoClearBtn.addEventListener('click', resetRepoFilters);
}

/* ------------------------------------------------- courses & training */

function renderCourses(): void {
  const list = qs<HTMLUListElement>('#course-cloud');
  if (!list) {
    return;
  }

  list.textContent = '';
  const counts: Record<CourseStatus, number> = { completed: 0, training: 0 };

  COURSES.forEach((course, index) => {
    counts[course.status] += 1;

    const item = el('li', `course course--${course.status}`);
    item.style.setProperty('--i', String(index));
    item.style.setProperty('--tilt', `${(((index % 5) - 2) * 0.9).toFixed(1)}deg`);

    const name = el('span', 'course__name', course.name);
    const status = el('span', 'course__status');
    if (course.status === 'completed') {
      status.innerHTML = `${ICONS.check}<span>Completed</span>`;
    } else {
      status.innerHTML = '<i class="course__pulse" aria-hidden="true"></i><span>Training</span>';
    }

    item.append(name, status);
    list.appendChild(item);
  });

  const more = el('li', 'course course--more');
  more.style.setProperty('--i', String(COURSES.length));
  more.style.setProperty('--tilt', '0deg');
  more.textContent = '…and many more';
  list.appendChild(more);

  const legend = qs<HTMLElement>('#course-legend');
  if (legend) {
    legend.textContent = '';

    const completed = el('span', 'edu-legend__item edu-legend__item--completed');
    completed.innerHTML = `${ICONS.check}<span><strong>${counts.completed}</strong> completed</span>`;

    const training = el('span', 'edu-legend__item edu-legend__item--training');
    training.innerHTML = `<i class="course__pulse" aria-hidden="true"></i><span><strong>${counts.training}</strong> training</span>`;

    legend.append(completed, training);
  }
}

function initCourseReveal(): void {
  const list = qs<HTMLElement>('#course-cloud');
  if (!list) {
    return;
  }

  if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
    list.classList.add('is-lit');
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }
        list.classList.add('is-lit');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.2 }
  );

  observer.observe(list);
}

/* --------------------------------------------- boot the dynamic content */

renderRepoStats();
renderRepoGrid();
renderRepoFilters();
applyRepoFilters();
renderCourses();
initCourseReveal();
initCountUp();

/* ------------------------------------------------------------ reveal in */

const revealTargets = qsa<HTMLElement>('[data-reveal]');

function settle(element: HTMLElement): void {
  // Once the reveal has finished, drop the animated state entirely. This keeps
  // gradient text (`background-clip: text`) from lingering in a composited
  // layer, where some browsers leave stale pixels behind.
  element.removeAttribute('data-reveal');
  element.style.removeProperty('--reveal-delay');
}

function reveal(element: HTMLElement): void {
  element.classList.add('is-visible');
  element.addEventListener('transitionend', () => settle(element), { once: true });
}

if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
  revealTargets.forEach((element) => {
    element.classList.add('is-visible');
    settle(element);
  });
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }
        reveal(entry.target as HTMLElement);
        revealObserver.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
  );

  revealTargets.forEach((element) => revealObserver.observe(element));
}

/* -------------------------------------------------------------- footer */

const yearEl = qs<HTMLElement>('#year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

/* -------------------------------------------------------- contact address */

/**
 * The address lives split across `data-email-user` / `data-email-domain` on
 * `<body>` and is only joined here, so no page source ever contains a usable
 * address for scrapers to harvest. It serves exactly one purpose: filling the
 * `mailto:` target of the "Email me" links, which hands the address to the
 * visitor's own mail client. It is never rendered as text on the page and never
 * written to the clipboard.
 */
const emailUser = document.body.dataset.emailUser ?? '';
const emailDomain = document.body.dataset.emailDomain ?? '';
const contactEmail = emailUser && emailDomain ? `${emailUser}@${emailDomain}` : '';

if (contactEmail) {
  qsa<HTMLAnchorElement>('[data-mailto]').forEach((link) => {
    link.setAttribute('href', `mailto:${contactEmail}`);
  });
}

/* ------------------------------------------------------- tagline rotator */

const rotator = qs<HTMLElement>('#rotator');
const phrases: readonly string[] = [
  'modern replacements for creaky old systems',
  'APIs other teams actually enjoy using',
  'automation that quietly deletes busywork',
  'software that still makes sense in ten years',
];

if (rotator && phrases.length > 1) {
  let index = 0;

  window.setInterval(() => {
    index = (index + 1) % phrases.length;

    // Restart the entrance animation on every swap.
    rotator.classList.remove('is-swapping');
    void rotator.offsetWidth;

    rotator.textContent = phrases[index];
    rotator.classList.add('is-swapping');
  }, ROTATE_INTERVAL_MS);
}

/* ----------------------------------------------------- pointer-tracking */

const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (canHover && !prefersReducedMotion) {
  qsa<HTMLElement>('[data-glow]').forEach((card) => {
    card.addEventListener('pointermove', (event: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });

    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--mx');
      card.style.removeProperty('--my');
    });
  });
}
