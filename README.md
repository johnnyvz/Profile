# Johan van Zyl — Personal Profile

A static, dependency-free personal profile site: semantic HTML, modern CSS and vanilla
TypeScript compiled to `js/` with `tsc`. It is deployed to GitHub Pages by the workflow in
`.github/workflows/deploy.yml`.

## Structure

| Path | Purpose |
| --- | --- |
| `index.html` | Page markup, sections and the repository detail `<dialog>`. |
| `styles.css` | Design tokens, dark/light themes, responsive layout and animations. |
| `src/main.ts` → `js/main.js` | Theme toggle, navigation, scroll progress, reveal and count-up animations, repository showcase (search, filters, detail dialog) and the courses list. |
| `src/repos.ts` → `js/repos.js` | The repository showcase data: names, overviews, highlights, stack, stats and cover art paths. |
| `src/training.ts` → `js/training.js` | The "Courses & training" list and each item's `completed` / `training` status. |
| `assets/repos/*.svg` | Generated cover art for each showcased repository (fallback when there is no screenshot). |
| `assets/repos/shots/*.webp` | Screenshots, composed banners and previews shown on the repository cards and in the detail-dialog gallery. |
| `assets/me.png` | Cartoon avatar used in the About card (prepared by `tools/prepare-avatar.py`). |
| `tools/generate-repo-art.py` | Generates `assets/repos/*.svg` (standard library only). |

## Updating content

**Courses & training** — edit `COURSES` in `src/training.ts`. Change a `status` between
`'completed'` and `'training'` to restyle its pill and update the counters, then run
`npm run build`.

**Repositories** — edit `REPOS` in `src/repos.ts`. Featured entries are pinned first and the
rest follow newest-updated first. The copy in `index.html` (hero stat, section intro, repo
counter and CTA) contains snapshot numbers, so bump those when the list changes.
Private repositories are presented as overviews with cover art and stats only — they never
link to or expose source code. The public `Profile` repository links to its GitHub source
and live site.

Excluded on purpose: OM (Grain Grading), BinVolumes, craft-fonts and MaroelaReader.

**Screenshots and GIFs** — a repository's card shows `preview` if set, otherwise its first
`screens[]` entry, otherwise its SVG `art`. The detail dialog turns `screens[]` into a gallery
(arrow buttons, thumbnail strip and Left/Right arrow keys). Each entry looks like:

```ts
{ src: 'assets/repos/shots/apiworkbench-main.webp', alt: '…', caption: '…', kind: 'wide' }
```

`kind` is `'wide'` (default, fills the 16:9 stage), `'phone'` (framed upright on a gradient
stage) or `'illustration'` (gets an "Illustrative preview" ribbon). Still images, animated
GIFs and animated WebPs all work as `src`; just drop the file into `assets/repos/shots/` and
reference it. Where the current images came from:

| Repository | Source |
| --- | --- |
| FluentWpfToolkit | Showcase and RibbonWindow screenshots rendered by the repo's own UI tests. |
| TimeSheet | Android screenshots from `C:\DEV\TimeSheet\artifacts\screens`; the card banner is a composition of three of them. |
| ApiWorkbench, MusicOrganizer, ScriptExecutionManager | Live windows of the local builds, rendered to PNG with a throw-away WPF `RenderTargetBitmap` harness and converted to WebP. |
| ScheduledNotifications | Illustrative design preview of the Upcoming overview page (the MAUI app was not captured); labelled as such on the card and in the gallery. |

**Cover art** — add the repository to `REPOS` in `tools/generate-repo-art.py` (with an icon
fragment) and run:

```powershell
python tools/generate-repo-art.py
```

## Development

```powershell
npm install
npm run build     # compile src/*.ts to js/*.js
npm run serve     # python -m http.server 5173
```

Open <http://127.0.0.1:5173>. `js/` is committed so GitHub Pages works without a CI build
step, so remember to run `npm run build` before committing TypeScript changes.

## License

MIT — free to adapt for your own profile.
