/**
 * Repository showcase for the profile site.
 *
 * Snapshot of the GitHub repositories selected for the public profile. Most of
 * them are private, so nothing here links to or exposes source code — only the
 * overviews, stats, screenshots and cover art (assets/repos/).
 *
 * Each repository card shows, in order of preference:
 *   1. `preview`  — an explicit card image (for example a composed phone banner)
 *   2. `screens[0]` — the first entry of the screenshot gallery
 *   3. `art`      — the generated SVG cover (tools/generate-repo-art.py)
 *
 * `screens` also drives the gallery in the repository detail dialog. Entries
 * can be still images or animated GIF/WebP files.
 *
 * To add, hide or edit a repository, change this list and run `npm run build`.
 * Excluded on purpose: OM (Grain Grading), BinVolumes, craft-fonts, MaroelaReader.
 */

export type RepoLanguage = 'C#' | 'Python' | 'HTML';

export type RepoCategory = 'desktop' | 'mobile' | 'web' | 'library' | 'utility';

export interface Repo {
  /** GitHub repository name. */
  id: string;
  /** Friendly title shown on the card and in the detail dialog. */
  title: string;
  language: RepoLanguage;
  category: RepoCategory;
  /** Commits on the default branch at the time of the snapshot. */
  commits: number;
  /** Last push date (YYYY-MM-DD). */
  updated: string;
  /** Pinned to the front of the grid. */
  featured: boolean;
  /** Public repositories may link out; private ones never do. */
  isPublic?: boolean;
  /** GitHub repository URL (public repositories only). */
  repoUrl?: string;
  /** Live site URL, when there is one (public repositories only). */
  liveUrl?: string;
  /** Generated SVG cover used when there is no screenshot. */
  art: string;
  artAlt: string;
  /** Optional card image that overrides the first screenshot / cover. */
  preview?: RepoPreview;
  /** Screenshot gallery shown in the detail dialog. */
  screens?: readonly RepoShot[];
  /** One or two sentences for the card. */
  blurb: string;
  /** Fuller description for the detail dialog. */
  overview: string;
  /** Short highlights for the detail dialog. */
  highlights: readonly string[];
  /** Technology chips. */
  stack: readonly string[];
}

/** Display order for the language breakdown and language filter pills. */
export const LANGUAGE_ORDER: readonly RepoLanguage[] = ['C#', 'Python', 'HTML'];

/** How a screenshot should be presented in the gallery. */
export type ShotKind = 'wide' | 'phone' | 'illustration';

export interface RepoShot {
  /** Image path, normally under assets/repos/shots/ (webp, png, gif or svg). */
  src: string;
  alt: string;
  caption: string;
  /** 'wide' (default) fills the stage, 'phone' is framed upright, 'illustration' is labelled as artwork. */
  kind?: ShotKind;
}

export interface RepoPreview {
  src: string;
  alt: string;
}

export const CATEGORY_LABELS: Record<RepoCategory, string> = {
  desktop: 'Desktop',
  mobile: 'Mobile',
  web: 'Web',
  library: 'Library',
  utility: 'Utility',
};

export const CATEGORY_ORDER: readonly RepoCategory[] = [
  'desktop',
  'mobile',
  'web',
  'library',
  'utility',
];

export const REPOS: readonly Repo[] = [
  {
    id: 'Utils',
    title: 'Notes Keeper',
    language: 'C#',
    category: 'desktop',
    commits: 76,
    updated: '2026-12-21',
    featured: true,
    art: 'assets/repos/utils.svg',
    artAlt: 'Cover art showing a notebook with a bookmark and a small note card.',
    blurb:
      'Two independent Windows programs in one repository: Notes, a notebook manager that keeps folders and notes in a single file, and Clips, a clipboard viewer, picture editor and screen-capture studio.',
    overview:
      'Notes Keeper is really two self-contained WPF applications that share only build settings. Notes organises a tree of folders and notes, with a word-processor page for every note and one .mnk file keeping everything together. Clips is a clipboard studio: it keeps every clip in a library, edits pictures and captures the screen, scrolling captures included.',
    highlights: [
      'Notes: folder tree, rich-text pages and one portable .mnk file.',
      'Clips: clipboard history, picture editor and scroll capture built in.',
      'Each program owns its solution, tests, MSI installer, docs and scripts.',
      'Offline 30-day trial with serial activation; unit and UI test suites.',
    ],
    stack: ['C#', 'WPF', '.NET', 'MSI installers', 'Unit & UI tests'],
  },
  {
    id: 'FluentWpfToolkit',
    title: 'FluentWpfToolkit',
    language: 'C#',
    category: 'library',
    commits: 29,
    updated: '2026-12-04',
    featured: true,
    art: 'assets/repos/fluentwpftoolkit.svg',
    artAlt: 'Cover art showing four UI control tiles: a toggle, a slider, a bar chart and a button.',
    screens: [
      {
        src: 'assets/repos/shots/fluentwpftoolkit-showcase-dark.webp',
        alt: 'The FluentWpfToolkit Showcase in its dark theme, with the ribbon, sample navigation tree and the Control Atlas home page.',
        caption: 'The Showcase shell in the dark theme',
        kind: 'wide',
      },
      {
        src: 'assets/repos/shots/fluentwpftoolkit-showcase-light.webp',
        alt: 'The same FluentWpfToolkit Showcase window switched to the light theme.',
        caption: 'The same shell in the light theme',
        kind: 'wide',
      },
      {
        src: 'assets/repos/shots/fluentwpftoolkit-ribbon-office-dark.webp',
        alt: 'A RibbonWindow styled like Microsoft Office, dark theme, with the ribbon tabs and window caption buttons.',
        caption: 'RibbonWindow with an Office-style ribbon (dark)',
        kind: 'wide',
      },
      {
        src: 'assets/repos/shots/fluentwpftoolkit-ribbon-office-light.webp',
        alt: 'The Office-style RibbonWindow in the light theme.',
        caption: 'RibbonWindow with an Office-style ribbon (light)',
        kind: 'wide',
      },
      {
        src: 'assets/repos/shots/fluentwpftoolkit-ribbon-backstage-dark.webp',
        alt: 'A RibbonWindow with the backstage menu open, dark theme.',
        caption: 'RibbonWindow backstage menu (dark)',
        kind: 'wide',
      },
      {
        src: 'assets/repos/shots/fluentwpftoolkit-ribbon-backstage-light.webp',
        alt: 'The RibbonWindow backstage menu in the light theme.',
        caption: 'RibbonWindow backstage menu (light)',
        kind: 'wide',
      },
    ],
    blurb:
      'A comprehensive WPF control library for modern .NET: eight control families in one assembly, with data grids, docking, ribbons, reporting and a fluent theming system.',
    overview:
      'FluentWpfToolkit packs eight control families — core inputs and navigation, calendar and scheduling, DataGrid, ListBox, Ribbon, reporting, WindowDock and WinUI-style controls — into a single assembly for .NET 10 and Windows 11. A FluentDesign theme layer ships with 48 accent colours plus Light, Dark, Blue and System modes, and an interactive showcase demonstrates every control.',
    highlights: [
      'Eight control families in one independent assembly for .NET 10 / Windows 11.',
      'FluentDesign theming: 48 accents plus Light, Dark, Blue and System modes.',
      'Reporting viewer, designer and engine, docking panels and a ribbon included.',
      'Regression suite checks 340 visual types; the showcase indexes 409 components.',
    ],
    stack: ['C#', 'WPF', '.NET 10', 'Fluent Design', 'Custom controls'],
  },
  {
    id: 'TimeSheet',
    title: 'TimeSheet',
    language: 'C#',
    category: 'mobile',
    commits: 83,
    updated: '2026-11-30',
    featured: true,
    art: 'assets/repos/timesheet.svg',
    artAlt: 'Cover art showing a clock face beside a small timesheet card.',
    preview: {
      src: 'assets/repos/shots/timesheet-banner.webp',
      alt: 'Three TimeSheet phone screens on Android: weekly records, the live home timer and the hours bar chart.',
    },
    screens: [
      {
        src: 'assets/repos/shots/timesheet-home-timer.webp',
        alt: 'TimeSheet home screen on Android while a work timer is running, showing today’s hours, recent entries and earnings.',
        caption: 'Home screen with the live timer running',
        kind: 'phone',
      },
      {
        src: 'assets/repos/shots/timesheet-records.webp',
        alt: 'TimeSheet records view grouping worked days into week 48 with hours and rand totals.',
        caption: 'Records grouped by week with hours and totals',
        kind: 'phone',
      },
      {
        src: 'assets/repos/shots/timesheet-bar-chart.webp',
        alt: 'TimeSheet statistics screen showing a bar chart of hours worked per day for November.',
        caption: 'Statistics: hours per day as a bar chart',
        kind: 'phone',
      },
      {
        src: 'assets/repos/shots/timesheet-statistics-hub.webp',
        alt: 'TimeSheet statistics hub listing the available charts and reports.',
        caption: 'The statistics hub',
        kind: 'phone',
      },
      {
        src: 'assets/repos/shots/timesheet-calendar.webp',
        alt: 'TimeSheet month calendar with worked hours, holidays and week totals.',
        caption: 'Month calendar with hours, holidays and week totals',
        kind: 'phone',
      },
    ],
    blurb:
      'A personal work-timesheet app for Android and Windows: log hours with a live timer, track leave, expenses and travel, and turn it all into invoices and reports.',
    overview:
      'TimeSheet is a cross-platform personal timesheet built with .NET MAUI Blazor Hybrid and a framework-free Core that holds every business rule. It records time entries and live timers with breaks, tags and locations, resolves pay rates through client and project overrides, tracks leave ledgers and expenses, and produces chart-driven statistics, twelve report templates and invoices.',
    highlights: [
      'One codebase for Android 7+ and Windows 10/11, with a home-screen timer widget.',
      'Pay rules resolve rate, overtime and frozen historical amounts automatically.',
      'Leave ledger, expenses, travel, statistics charts and twelve report templates.',
      '289 automated tests across Core, Data and Reporting; SQLite with Dapper.',
    ],
    stack: ['C#', '.NET 10', 'MAUI Blazor Hybrid', 'SQLite', 'Dapper', 'MSTest'],
  },
  {
    id: 'HairProductGallery',
    title: 'HairProductGallery',
    language: 'C#',
    category: 'web',
    commits: 511,
    updated: '2026-08-30',
    featured: true,
    art: 'assets/repos/hairproductgallery.svg',
    artAlt: 'Cover art showing a browser window filled with product cards.',
    blurb:
      'A Blazor WebAssembly hair-product gallery with rich filtering, product pages, a cart, delivery options and order requests — backed by CI tests and Azure Static Web Apps deployment.',
    overview:
      'HairProductGallery is a client-side Blazor WebAssembly storefront for browsing hair products. Visitors filter the gallery, open product pages, build a cart and submit a request with home, work or locker delivery details. The repo includes bUnit component tests, Playwright UI tests, benchmarks and an Azure Static Web Apps deployment pipeline.',
    highlights: [
      'Gallery with advanced filtering, product cards and detail pages.',
      'Cart, request panel and shipping options: home, work and locker delivery.',
      '511 commits with component tests, Playwright UI tests and benchmarks.',
      'Automated CI plus an Azure Static Web Apps hosting pipeline.',
    ],
    stack: ['C#', 'Blazor WebAssembly', '.NET', 'bUnit', 'Playwright', 'Azure Static Web Apps'],
  },
  {
    id: 'MusicOrganizer',
    title: 'MusicOrganizer',
    language: 'C#',
    category: 'desktop',
    commits: 14,
    updated: '2026-09-22',
    featured: true,
    art: 'assets/repos/musicorganizer.svg',
    artAlt: 'Cover art showing a vinyl record with a pair of music notes.',
    screens: [
      {
        src: 'assets/repos/shots/musicorganizer-main.webp',
        alt: 'MusicOrganizer main window in the dark theme with the library navigation and track identification workspace.',
        caption: 'The library and track identification workspace',
        kind: 'wide',
      },
    ],
    blurb:
      'A .NET 10 WPF desktop app for a local MP3 library: scan, identify tracks by audio fingerprint, fetch MusicBrainz metadata and cover art, find duplicates and play it all.',
    overview:
      'MusicOrganizer manages a local MP3 collection in a single WPF executable organised by vertical slices. It scans folders into SQLite, generates Chromaprint fingerprints to identify tracks through AcoustID, enriches them with MusicBrainz metadata and cover art, finds and safely moves duplicates with undo, and includes a built-in player with history and random playback.',
    highlights: [
      'Library scanning, tag editing and batch file management.',
      'AcoustID fingerprints plus MusicBrainz metadata and cover-art lookup.',
      'Duplicate detection with safe move and undo.',
      'Built-in playback, preview, random play and history backed by SQLite.',
    ],
    stack: ['C#', 'WPF', '.NET 10', 'SQLite', 'Chromaprint / AcoustID', 'MusicBrainz'],
  },
  {
    id: 'ApiWorkbench',
    title: 'ApiWorkbench',
    language: 'C#',
    category: 'desktop',
    commits: 20,
    updated: '2026-10-16',
    featured: true,
    art: 'assets/repos/apiworkbench.svg',
    artAlt: 'Cover art showing curly braces around a play button.',
    screens: [
      {
        src: 'assets/repos/shots/apiworkbench-main.webp',
        alt: 'ApiWorkbench main window in the dark theme: ribbon toolbar, collections tree, variables grid with highlighted values and a status bar.',
        caption: 'The main window: collections, variables and the ribbon',
        kind: 'wide',
      },
    ],
    blurb:
      'A desktop API workbench in WPF: organise requests into collections, switch environments, manage variables and secrets, inspect responses and replay history.',
    overview:
      'ApiWorkbench is a WPF desktop client for exploring and testing APIs. Requests live in a collection tree with tabbed editors, environments and variables with highlighting, a console, response viewer and history. It imports cURL commands, runs scripts against requests and stores per-workspace settings in local services.',
    highlights: [
      'Collection tree with tabbed request editors and a response viewer.',
      'Environments, highlighted variables, console and request history.',
      'Import from cURL and run scripts against requests.',
      'Per-workspace settings, a local secrets store and Windows-aware theming.',
    ],
    stack: ['C#', 'WPF', '.NET', 'MVVM', 'REST / HTTP'],
  },
  {
    id: 'ScheduledNotifications',
    title: 'ScheduledNotifications',
    language: 'C#',
    category: 'mobile',
    commits: 24,
    updated: '2026-11-04',
    featured: false,
    art: 'assets/repos/schedulednotifications.svg',
    artAlt: 'Cover art showing a ringing bell with sound waves on both sides.',
    screens: [
      {
        src: 'assets/repos/shots/schedulednotifications-upcoming.webp',
        alt: 'Illustrative preview of the ScheduledNotifications Upcoming overview: summary card, agenda chips and reminder cards with coloured category stripes.',
        caption: 'Design preview of the Upcoming overview (illustrative — sample reminders)',
        kind: 'illustration',
      },
    ],
    blurb:
      'A .NET MAUI reminder app for recurring schedules: rich recurrence rules, reminder offsets, snooze, custom sounds, vibration patterns and local SQLite backup.',
    overview:
      "ScheduledNotifications is a cross-platform .NET MAUI app built around scheduled reminders. Recurrence rules calculate the next occurrence, reminder offsets fire pre-alarms, and Android's AlarmManager delivers exact alarms with snooze, selectable system sounds and vibration patterns. Schedules are stored in SQLite and can be backed up and restored as JSON.",
    highlights: [
      'Recurring schedules with next-occurrence calculation and reminder offsets.',
      'Exact Android alarms with boot, snooze and pre-alarm receivers.',
      'Configurable sounds, vibration patterns and per-category accent colours.',
      'SQLite storage with JSON backup and restore; targets Android, iOS, Windows and Mac.',
    ],
    stack: ['C#', '.NET MAUI', 'SQLite', 'AlarmManager', 'MVVM'],
  },
  {
    id: 'ScriptExecutionManager',
    title: 'ScriptExecutionManager',
    language: 'C#',
    category: 'desktop',
    commits: 9,
    updated: '2026-10-15',
    featured: false,
    art: 'assets/repos/scriptexecutionmanager.svg',
    artAlt: 'Cover art showing a database cylinder with a play button on the front.',
    screens: [
      {
        src: 'assets/repos/shots/scriptexecutionmanager-main.webp',
        alt: 'ScriptExecutionManager main window in the dark theme: toolbar with Open .sql, Validate, Preview and Execute, connection sidebar, SQL editor and results pane.',
        caption: 'The main window: connection sidebar, SQL editor and results pane',
        kind: 'wide',
      },
    ],
    blurb:
      'A WPF tool for running SQL scripts safely against a database: syntax highlighting and autocomplete, SQLCMD preprocessing, validation, formatted output and a dry-run preview.',
    overview:
      'ScriptExecutionManager turns a folder of SQL scripts into a guided workflow. It loads and classifies batches, understands SQLCMD directives, validates scripts, previews result sets before committing, injects output clauses for safe previews, and offers formatting, autocomplete and syntax highlighting. Connection profiles are stored per user.',
    highlights: [
      'SQL script loading, classification, SQLCMD preprocessing and validation.',
      'Preview result sets before execution with output-clause injection.',
      'Formatting, autocomplete metadata and SQL syntax highlighting built in.',
      'Stored database connection profiles and sample CRM schema scripts.',
    ],
    stack: ['C#', 'WPF', '.NET', 'SQL Server', 'TSQL'],
  },
  {
    id: 'SARS',
    title: 'SARS',
    language: 'C#',
    category: 'utility',
    commits: 9,
    updated: '2026-10-09',
    featured: false,
    art: 'assets/repos/sars.svg',
    artAlt: 'Cover art showing a document with a picture, text lines and a download arrow.',
    blurb:
      'A small WPF utility for tax-return paperwork: it compresses and resizes batches of supporting images and merges PDFs in the order you choose.',
    overview:
      'SARS is a Windows desktop helper for getting tax-return documents ready to upload. It batch-optimises images with quality and size controls, and merges and reorders PDF files with a simple drag-and-drop list. The defaults match a three-pass quality and resize workflow, collapsed into single equivalent sliders.',
    highlights: [
      'Batch image compression with quality and resize sliders.',
      'PDF merge and reorder with drag and drop.',
      'Outputs to a dedicated TaxReturnOptimized folder.',
      'Built with WPF and PDFsharp on .NET 10.',
    ],
    stack: ['C#', 'WPF', '.NET 10', 'PDFsharp', 'Image processing'],
  },
  {
    id: 'PDF_Merge',
    title: 'PDF Merge',
    language: 'Python',
    category: 'utility',
    commits: 1,
    updated: '2026-10-09',
    featured: false,
    art: 'assets/repos/pdf_merge.svg',
    artAlt: 'Cover art showing three fanned PDF pages with the word PDF on the front.',
    blurb:
      'A small Python desktop app that merges a folder of PDFs in any order while respecting a maximum page count and file size per output.',
    overview:
      'PDF Merge scans a folder for PDFs, lets you reorder them by drag and drop, and produces one or more output files — splitting automatically when a maximum page count or file size is reached. It ships as a single-file Windows executable built with PyInstaller and verifies itself after every build.',
    highlights: [
      'Drag-and-drop merge order with page counts for every source file.',
      'Max pages and max file size limits split output into numbered parts.',
      'Single-file ~12 MB Windows executable — no Python install required.',
      'Self-test suite and pytest coverage for core, GUI and A4 fitting.',
    ],
    stack: ['Python', 'pypdf', 'Tkinter', 'PyInstaller', 'pytest'],
  },
  {
    id: 'TimeSync',
    title: 'TimeSync',
    language: 'C#',
    category: 'utility',
    commits: 1,
    updated: '2026-10-09',
    featured: false,
    art: 'assets/repos/timesync.svg',
    artAlt: 'Cover art showing a clock surrounded by two circular sync arrows.',
    blurb:
      'A Windows console app that pins the machine to the right time zone and keeps the clock honest over SNTP — built to fix clocks that drift after sleep or boot.',
    overview:
      'TimeSync diagnoses and fixes the classic Windows problem where the clock reverts after every resume. It forces the configured time zone, queries an SNTP server, corrects the system clock promptly and reports exactly what it found. It is built to run from Task Scheduler or by hand, with install and uninstall scripts.',
    highlights: [
      'SNTP client corrects the clock promptly after sleep or startup.',
      'Time-zone resolver and service manager with clear diagnostic reports.',
      'Runs elevated, returns meaningful exit codes and logs every run.',
      'Defaults to South Africa Standard Time (UTC+02:00) and is configurable.',
    ],
    stack: ['C#', '.NET 10', 'Windows console', 'SNTP', 'PowerShell installers'],
  },
  {
    id: 'Image-Compressor',
    title: 'Image Compressor',
    language: 'C#',
    category: 'utility',
    commits: 4,
    updated: '2026-10-07',
    featured: false,
    art: 'assets/repos/imagecompressor.svg',
    artAlt: 'Cover art showing a picture frame with mountains and sun, above two inward-pointing arrows.',
    blurb:
      'A WPF batch image compressor: point it at a folder, choose quality, dimensions and size thresholds, and watch it shrink images in parallel with live progress.',
    overview:
      'Image Compressor walks a folder for supported images above a minimum file size, resizes and re-encodes them to the format and quality you pick, and works in parallel across every CPU core. A preview mode estimates the savings before committing, and progress is reported back to the WPF interface.',
    highlights: [
      'Batch directory compression with quality, fixed-height and dimension controls.',
      'Parallel worker pool keeps every CPU core busy.',
      'Preview estimates compression before files are written.',
      'Configurable image types and minimum file-size filter.',
    ],
    stack: ['C#', 'WPF', '.NET', 'System.Drawing', 'Multithreading'],
  },
  {
    id: 'RemoveBG',
    title: 'RemoveBG',
    language: 'C#',
    category: 'utility',
    commits: 8,
    updated: '2026-10-02',
    featured: false,
    art: 'assets/repos/removebg.svg',
    artAlt: 'Cover art showing a person silhouette on a checkerboard transparency grid with a sparkle.',
    blurb:
      'A WPF background remover that runs ONNX segmentation models locally — single images, whole batches or headless from the command line.',
    overview:
      "RemoveBG cuts subjects out of photos using local ONNX models (BiRefNet or U²-Net's silueta) through ONNX Runtime and OpenCVSharp. It produces a soft mask at full resolution, supports batch processing and a headless runner, and keeps everything offline — no images leave the machine.",
    highlights: [
      'AI background removal with BiRefNet / silueta ONNX models.',
      'Local inference via ONNX Runtime and OpenCVSharp — nothing uploaded.',
      'Soft alpha mask at the original image resolution.',
      'Single-image UI, batch processor and headless runner included.',
    ],
    stack: ['C#', 'WPF', 'ONNX Runtime', 'OpenCVSharp', 'AI segmentation'],
  },
  {
    id: 'CustomIdentity',
    title: 'CustomIdentity',
    language: 'C#',
    category: 'library',
    commits: 1,
    updated: '2026-10-02',
    featured: false,
    art: 'assets/repos/customidentity.svg',
    artAlt: 'Cover art showing a shield with a user icon inside.',
    blurb:
      'A custom ASP.NET Core Identity stack: tenant-aware users, roles, stores, JWT and cookie authentication, and DbUp database scripts for SQLite and SQL Server.',
    overview:
      'CustomIdentity is a self-contained identity library that replaces the default ASP.NET Core Identity stores with interface-driven implementations. It covers users, roles, tenants, password hashing, validators, JWT and cookie authentication, claims, and ships DbUp migration scripts for SQL Server and SQLite along with an extensive test suite.',
    highlights: [
      'Interface-based user, role and tenant stores with DI composition.',
      'JWT and cookie authentication, password policy and security stamps.',
      'DbUp scripts for SQL Server and SQLite, including seed data.',
      'Full unit test project covering stores, auth services and migrations.',
    ],
    stack: ['C#', 'ASP.NET Core', '.NET', 'Identity', 'JWT', 'SQLite / SQL Server', 'DbUp'],
  },
  {
    id: 'Data',
    title: 'Data',
    language: 'C#',
    category: 'desktop',
    commits: 81,
    updated: '2026-09-29',
    featured: false,
    art: 'assets/repos/data.svg',
    artAlt: 'Cover art showing a product bottle with data cards either side.',
    blurb:
      'The WPF data-workbench behind the hair product catalogue: manage products, brands, prices, tags, linked products and image resources in structured JSON.',
    overview:
      'Data is a WPF desktop application for curating the hair-product catalogue that feeds the HairProductGallery site. It edits products, brands, variants, price points and linked products, manages the bundled product images and writes everything to JSON via System.Text.Json and dependency injection.',
    highlights: [
      'CRUD editor for products, brands, price variants, tags and descriptions.',
      'Linked-product and product-link management.',
      'Bundled image resources in a structured resources folder.',
      'JSON persistence with a DI-composed WPF application.',
    ],
    stack: ['C#', 'WPF', '.NET', 'System.Text.Json', 'Product catalogue'],
  },
  {
    id: 'Profile',
    title: 'Profile',
    language: 'HTML',
    category: 'web',
    commits: 4,
    updated: '2026-09-29',
    featured: true,
    isPublic: true,
    repoUrl: 'https://github.com/johnnyvz/Profile',
    liveUrl: 'https://johnnyvz.github.io/Profile/',
    art: 'assets/repos/profile.svg',
    artAlt: 'Cover art showing a browser window with code brackets inside.',
    blurb:
      'The site you are reading right now: a hand-built, dependency-free profile in semantic HTML, modern CSS and vanilla TypeScript, deployed to GitHub Pages by GitHub Actions.',
    overview:
      'Profile is my public repository and the source of this very page. It is a static, dependency-free site built by hand with semantic HTML, modern CSS (dark and light theming, responsive layout, reduced-motion support) and vanilla TypeScript compiled with tsc. A GitHub Actions workflow installs the toolchain, builds the TypeScript and publishes the result to GitHub Pages on every push to main.',
    highlights: [
      'Hand-written HTML, CSS and vanilla TypeScript — zero runtime dependencies.',
      'Automatic dark / light theme, responsive layout and reduced-motion support.',
      'Repository showcase driven by one typed data file, with search, filters and detail dialogs.',
      'GitHub Actions workflow builds with tsc and deploys to GitHub Pages.',
    ],
    stack: ['HTML', 'CSS', 'TypeScript', 'GitHub Actions', 'GitHub Pages'],
  },
];
