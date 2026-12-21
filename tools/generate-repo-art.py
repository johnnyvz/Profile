#!/usr/bin/env python3
"""Generates the SVG cover art used by the repository cards on the profile site.

Usage:
    python tools/generate-repo-art.py

Writes one 800x450 SVG per showcased repository into assets/repos/.
Standard library only and fully deterministic, so re-running it reproduces
byte-identical artwork. Add a repository to REPOS (with an icon fragment) and
re-run to give the new card its own cover.

The matching card data lives in src/repos.ts — keep the two lists in sync.
"""

from __future__ import annotations

from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "repos"

# Palette shared with styles.css.
SKY = "#7cc4ff"
PINK = "#ff8fd0"
MINT = "#4ee1a0"
AMBER = "#ffc66d"
INK = "#0b0f1b"
PANEL = "#0d1424"

TEMPLATE = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" role="img" aria-label="{aria}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#101728"/>
      <stop offset=".55" stop-color="#0b0f1b"/>
      <stop offset="1" stop-color="#06080f"/>
    </linearGradient>
    <radialGradient id="glowA" cx=".16" cy=".1" r=".9">
      <stop offset="0" stop-color="{accent}" stop-opacity=".46"/>
      <stop offset=".55" stop-color="{accent}" stop-opacity=".1"/>
      <stop offset="1" stop-color="{accent}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowB" cx=".94" cy=".98" r=".85">
      <stop offset="0" stop-color="{accent2}" stop-opacity=".36"/>
      <stop offset=".6" stop-color="{accent2}" stop-opacity=".07"/>
      <stop offset="1" stop-color="{accent2}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="tile" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".11"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity=".02"/>
    </linearGradient>
    <pattern id="grid" width="34" height="34" patternUnits="userSpaceOnUse">
      <path d="M34 0H0V34" fill="none" stroke="#ffffff" stroke-opacity=".055"/>
    </pattern>{extra_defs}
  </defs>
  <rect width="800" height="450" fill="url(#bg)"/>
  <rect width="800" height="450" fill="url(#grid)"/>
  <rect width="800" height="450" fill="url(#glowA)"/>
  <rect width="800" height="450" fill="url(#glowB)"/>
  <path d="M0 372 C 180 340 300 420 520 384 C 640 364 740 380 800 356 V450 H0Z" fill="#ffffff" fill-opacity=".028"/>
  <rect x="52" y="112" width="224" height="224" rx="52" fill="url(#tile)" stroke="#ffffff" stroke-opacity=".16"/>
  <circle cx="164" cy="224" r="86" fill="{accent}" fill-opacity=".09"/>
  <g transform="translate(164 224)" fill="none" stroke-linecap="round" stroke-linejoin="round">
{icon}
  </g>
  <g font-family="ui-rounded, 'Segoe UI Variable Display', 'Segoe UI', system-ui, -apple-system, sans-serif">
    <text x="322" y="148" font-size="15" font-weight="700" letter-spacing="2.4" fill="{accent}">{kicker}</text>
    <text x="322" y="206" font-size="{title_size}" font-weight="750" letter-spacing="-.6" fill="#f4f7fc">{title}</text>
    <text x="322" y="248" font-size="18" font-weight="500" fill="#9ba5bb">{tagline1}</text>
    <text x="322" y="274" font-size="18" font-weight="500" fill="#9ba5bb">{tagline2}</text>
    <g transform="translate(322 304)">
      <rect x="0" y="0" width="{pill_w}" height="34" rx="17" fill="{accent}" fill-opacity=".14" stroke="{accent}" stroke-opacity=".42"/>
      <circle cx="19" cy="17" r="5" fill="{accent}"/>
      <text x="32" y="22.5" font-size="14" font-weight="650" fill="#dfe7f5">{pill}</text>
    </g>
  </g>
  <g transform="translate(744 48)">
    <circle cx="0" cy="0" r="4" fill="{accent}"/>
    <circle cx="-14" cy="0" r="4" fill="{accent}" fill-opacity=".55"/>
    <circle cx="-28" cy="0" r="4" fill="{accent}" fill-opacity=".28"/>
  </g>
</svg>
"""


def icon_utils(a: str, b: str) -> str:
    return f"""    <rect x="-64" y="-74" width="128" height="148" rx="16" stroke="{a}" stroke-width="5"/>
    <path d="M-38 -74 V74" stroke="{a}" stroke-width="5" stroke-opacity=".55"/>
    <path d="M-16 -38 H44 M-16 -16 H36 M-16 6 H44" stroke="{b}" stroke-width="5"/>
    <path d="M20 -74 V-38 L34 -48 L48 -38 V-74" stroke="{b}" stroke-width="5"/>
    <rect x="24" y="30" width="58" height="52" rx="12" fill="{INK}" stroke="{b}" stroke-width="5"/>
    <path d="M38 46 H68 M38 60 H60" stroke="{b}" stroke-width="5" stroke-opacity=".8"/>"""


def icon_fluentwpftoolkit(a: str, b: str) -> str:
    return f"""    <rect x="-82" y="-74" width="74" height="62" rx="14" stroke="{a}" stroke-width="5"/>
    <rect x="8" y="-74" width="74" height="62" rx="14" stroke="{b}" stroke-width="5"/>
    <rect x="-82" y="12" width="74" height="62" rx="14" stroke="{b}" stroke-width="5"/>
    <rect x="8" y="12" width="74" height="62" rx="14" stroke="{a}" stroke-width="5"/>
    <rect x="-68" y="-51" width="46" height="18" rx="9" fill="{a}" fill-opacity=".35" stroke="{a}" stroke-width="4"/>
    <circle cx="-32" cy="-42" r="8" fill="{a}"/>
    <path d="M22 -42 H68" stroke="{b}" stroke-width="4"/>
    <circle cx="52" cy="-42" r="8" fill="{b}"/>
    <path d="M-66 58 V44 M-50 58 V30 M-34 58 V50 M-18 58 V36" stroke="{b}" stroke-width="5"/>
    <rect x="24" y="32" width="42" height="20" rx="10" fill="{a}" fill-opacity=".4" stroke="{a}" stroke-width="4"/>"""


def icon_timesheet(a: str, b: str) -> str:
    return f"""    <circle cx="-10" cy="4" r="62" stroke="{a}" stroke-width="5"/>
    <circle cx="-10" cy="4" r="5" fill="{b}"/>
    <path d="M-10 -38 V4 L24 22" stroke="{b}" stroke-width="6"/>
    <path d="M-10 -78 V-66 M-10 86 V74 M-84 4 H-72 M62 4 H74" stroke="{a}" stroke-width="5" stroke-opacity=".65"/>
    <rect x="44" y="-84" width="50" height="44" rx="11" fill="{INK}" stroke="{b}" stroke-width="5"/>
    <path d="M56 -66 H82 M56 -54 H74" stroke="{b}" stroke-width="4"/>"""


def icon_schedulednotifications(a: str, b: str) -> str:
    return f"""    <path d="M-50 28 C-50 8 -46 -4 -42 -18 C-38 -46 -22 -60 0 -60 C22 -60 38 -46 42 -18 C46 -4 50 8 50 28 Z" stroke="{a}" stroke-width="5"/>
    <path d="M-62 28 H62" stroke="{a}" stroke-width="5"/>
    <circle cx="0" cy="-72" r="7" fill="{a}"/>
    <circle cx="0" cy="42" r="9" fill="{b}"/>
    <path d="M-68 -46 Q-84 -28 -68 -10 M68 -46 Q84 -28 68 -10" stroke="{b}" stroke-width="5"/>
    <path d="M-82 -62 Q-102 -36 -82 -10 M82 -62 Q102 -36 82 -10" stroke="{b}" stroke-width="4" stroke-opacity=".45"/>"""


def icon_apiworkbench(a: str, b: str) -> str:
    return f"""    <path d="M-28 -72 Q-54 -72 -54 -46 V-14 Q-54 0 -76 0 Q-54 0 -54 14 V46 Q-54 72 -28 72" stroke="{a}" stroke-width="6"/>
    <path d="M28 -72 Q54 -72 54 -46 V-14 Q54 0 76 0 Q54 0 54 14 V46 Q54 72 28 72" stroke="{a}" stroke-width="6"/>
    <path d="M-14 -26 L26 0 L-14 26 Z" fill="{b}" fill-opacity=".9" stroke="{b}" stroke-width="4"/>
    <circle cx="-14" cy="52" r="4" fill="{a}"/>
    <circle cx="0" cy="52" r="4" fill="{a}" fill-opacity=".6"/>
    <circle cx="14" cy="52" r="4" fill="{a}" fill-opacity=".35"/>"""


def icon_scriptexecutionmanager(a: str, b: str) -> str:
    return f"""    <ellipse cx="0" cy="-48" rx="60" ry="22" stroke="{a}" stroke-width="5"/>
    <path d="M-60 -48 V46 A 60 22 0 0 1 60 46 V-48" stroke="{a}" stroke-width="5"/>
    <path d="M-60 0 A 60 22 0 0 1 60 0" stroke="{a}" stroke-width="5" stroke-opacity=".55"/>
    <path d="M-15 -17 L14 4 L-15 25 Z" fill="{INK}" stroke="{b}" stroke-width="5"/>"""


def icon_sars(a: str, b: str) -> str:
    return f"""    <path d="M-46 -70 H18 L56 -32 V56 A12 12 0 0 1 44 68 H-46 A12 12 0 0 1 -58 56 V-58 A12 12 0 0 1 -46 -70 Z" stroke="{a}" stroke-width="5"/>
    <path d="M18 -70 V-32 H56" stroke="{a}" stroke-width="5"/>
    <rect x="-42" y="-44" width="48" height="36" rx="7" stroke="{b}" stroke-width="4"/>
    <path d="M-40 -18 L-25 -32 L-15 -22 L-4 -31 L4 -18" stroke="{b}" stroke-width="4"/>
    <circle cx="-8" cy="-35" r="3" fill="{b}"/>
    <path d="M-36 16 H26 M-36 32 H0" stroke="{a}" stroke-width="5" stroke-opacity=".7"/>
    <path d="M36 10 V44 M26 34 L36 44 L46 34" stroke="{b}" stroke-width="5"/>"""


def icon_pdf_merge(a: str, b: str) -> str:
    return f"""    <g transform="rotate(-10 -26 -2)">
      <rect x="-80" y="-52" width="58" height="86" rx="10" fill="{INK}" stroke="{a}" stroke-width="5" stroke-opacity=".65"/>
    </g>
    <g transform="rotate(10 34 -2)">
      <rect x="14" y="-52" width="58" height="86" rx="10" fill="{INK}" stroke="{a}" stroke-width="5" stroke-opacity=".65"/>
    </g>
    <rect x="-38" y="-64" width="76" height="104" rx="12" fill="{PANEL}" stroke="{a}" stroke-width="5"/>
    <path d="M10 -64 V-40 H38" stroke="{a}" stroke-width="5"/>
    <text x="0" y="8" text-anchor="middle" font-size="25" font-weight="800" letter-spacing="1" fill="{b}" stroke="none" font-family="ui-monospace, 'Cascadia Code', Consolas, monospace">PDF</text>
    <path d="M-24 28 H24" stroke="{a}" stroke-width="5" stroke-opacity=".6"/>"""


def icon_timesync(a: str, b: str) -> str:
    return f"""    <path d="M-73 -27 A 78 78 0 0 1 73 -27" stroke="{b}" stroke-width="6"/>
    <path d="M62 -36 L75 -27 L74 -11" stroke="{b}" stroke-width="6"/>
    <path d="M73 27 A 78 78 0 0 1 -73 27" stroke="{b}" stroke-width="6"/>
    <path d="M-62 36 L-75 27 L-74 11" stroke="{b}" stroke-width="6"/>
    <circle cx="0" cy="0" r="46" stroke="{a}" stroke-width="5"/>
    <circle cx="0" cy="0" r="4" fill="{a}"/>
    <path d="M0 -26 V0 L18 12" stroke="{a}" stroke-width="6"/>"""


def icon_imagecompressor(a: str, b: str) -> str:
    return f"""    <rect x="-80" y="-70" width="160" height="118" rx="18" stroke="{a}" stroke-width="5"/>
    <circle cx="44" cy="-38" r="12" fill="{b}" fill-opacity=".85"/>
    <path d="M-72 36 L-26 -16 L2 16 L28 -10 L72 36" stroke="{b}" stroke-width="5"/>
    <path d="M-34 80 H-8 M-20 68 L-8 80 L-20 92" stroke="{a}" stroke-width="5"/>
    <path d="M34 80 H8 M20 68 L8 80 L20 92" stroke="{a}" stroke-width="5"/>"""


def icon_removebg(a: str, b: str) -> str:
    return f"""    <rect x="-78" y="-78" width="156" height="156" rx="22" fill="url(#checker)" stroke="{a}" stroke-width="5"/>
    <circle cx="-12" cy="-22" r="22" fill="{b}"/>
    <path d="M-56 54 C-56 20 -36 6 -12 6 C12 6 32 20 32 54 Z" fill="{b}"/>
    <path d="M48 -60 L54 -44 L70 -38 L54 -32 L48 -16 L42 -32 L26 -38 L42 -44 Z" fill="{a}"/>"""


def icon_customidentity(a: str, b: str) -> str:
    return f"""    <path d="M0 -82 L62 -58 V-2 C62 38 36 64 0 80 C-36 64 -62 38 -62 -2 V-58 Z" stroke="{a}" stroke-width="5"/>
    <circle cx="0" cy="-22" r="18" stroke="{b}" stroke-width="5"/>
    <path d="M-32 34 C-32 12 -18 2 0 2 C18 2 32 12 32 34" stroke="{b}" stroke-width="5"/>"""


def icon_data(a: str, b: str) -> str:
    return f"""    <g transform="rotate(-9 -62 4)">
      <rect x="-88" y="-34" width="40" height="76" rx="9" fill="{INK}" stroke="{a}" stroke-width="4" stroke-opacity=".55"/>
      <path d="M-80 -12 H-68 M-80 2 H-68" stroke="{a}" stroke-width="4" stroke-opacity=".55"/>
    </g>
    <g transform="rotate(9 62 4)">
      <rect x="48" y="-34" width="40" height="76" rx="9" fill="{INK}" stroke="{a}" stroke-width="4" stroke-opacity=".55"/>
      <path d="M58 -12 H70 M58 2 H70" stroke="{a}" stroke-width="4" stroke-opacity=".55"/>
    </g>
    <rect x="-22" y="-80" width="44" height="20" rx="7" fill="{b}"/>
    <rect x="-34" y="-64" width="68" height="138" rx="20" fill="{PANEL}" stroke="{a}" stroke-width="5"/>
    <rect x="-20" y="-30" width="40" height="52" rx="9" stroke="{b}" stroke-width="4"/>
    <path d="M-8 -18 H8 M-8 -6 H8 M-8 6 H2" stroke="{b}" stroke-width="4"/>"""


def icon_hairproductgallery(a: str, b: str) -> str:
    bottles = ""
    for index, centre in enumerate((-49, 0, 49)):
        opacity = (".95", ".7", ".45")[index]
        bottles += f"""
    <rect x="{centre - 19}" y="-16" width="38" height="62" rx="9" stroke="{b}" stroke-width="4" stroke-opacity="{opacity}"/>
    <rect x="{centre - 9}" y="6" width="18" height="30" rx="5" fill="{b}" fill-opacity="{opacity}"/>
    <rect x="{centre - 5}" y="-2" width="10" height="8" rx="2" fill="{b}" fill-opacity="{opacity}"/>"""
    return f"""    <rect x="-86" y="-66" width="172" height="132" rx="18" stroke="{a}" stroke-width="5"/>
    <path d="M-86 -34 H86" stroke="{a}" stroke-width="5" stroke-opacity=".6"/>
    <circle cx="-66" cy="-50" r="5" fill="{a}"/>
    <circle cx="-48" cy="-50" r="5" fill="{a}" fill-opacity=".65"/>
    <circle cx="-30" cy="-50" r="5" fill="{a}" fill-opacity=".35"/>{bottles}"""


def icon_profile(a: str, b: str) -> str:
    return f"""    <rect x="-84" y="-62" width="168" height="124" rx="16" stroke="{a}" stroke-width="5"/>
    <path d="M-84 -34 H84" stroke="{a}" stroke-width="5" stroke-opacity=".6"/>
    <circle cx="-66" cy="-48" r="5" fill="{a}"/>
    <circle cx="-48" cy="-48" r="5" fill="{a}" fill-opacity=".65"/>
    <circle cx="-30" cy="-48" r="5" fill="{a}" fill-opacity=".35"/>
    <path d="M-22 6 L-44 24 L-22 42" stroke="{b}" stroke-width="5"/>
    <path d="M22 6 L44 24 L22 42" stroke="{b}" stroke-width="5"/>
    <path d="M9 0 L-9 46" stroke="{b}" stroke-width="5"/>
    <rect x="-46" y="56" width="92" height="8" rx="4" fill="{a}" fill-opacity=".35"/>"""


def icon_musicorganizer(a: str, b: str) -> str:
    return f"""    <circle cx="-30" cy="14" r="56" stroke="{a}" stroke-width="5"/>
    <circle cx="-30" cy="14" r="38" stroke="{a}" stroke-width="4" stroke-opacity=".45"/>
    <circle cx="-30" cy="14" r="20" stroke="{a}" stroke-width="4" stroke-opacity=".35"/>
    <circle cx="-30" cy="14" r="8" fill="{a}"/>
    <path d="M42 24 V-52 L76 -62 V18" stroke="{b}" stroke-width="6"/>
    <ellipse cx="32" cy="28" rx="13" ry="10" transform="rotate(-18 32 28)" fill="{b}"/>
    <ellipse cx="66" cy="22" rx="13" ry="10" transform="rotate(-18 66 22)" fill="{b}"/>"""


def checker_defs() -> str:
    return (
        '\n    <pattern id="checker" width="24" height="24" patternUnits="userSpaceOnUse">'
        '<rect width="12" height="12" fill="#ffffff" fill-opacity=".15"/>'
        '<rect x="12" y="12" width="12" height="12" fill="#ffffff" fill-opacity=".15"/>'
        "</pattern>"
    )


REPOS = [
    dict(
        slug="utils",
        kicker="JOHNNYVZ / UTILS",
        title="Notes Keeper",
        title_size=46,
        tagline=("Notebook manager +", "clipboard & capture studio"),
        pill="C# · Desktop · Private",
        accent=SKY,
        accent2=MINT,
        icon=icon_utils,
    ),
    dict(
        slug="fluentwpftoolkit",
        kicker="JOHNNYVZ / FLUENTWPFFTOOLKIT",
        title="FluentWpfToolkit",
        title_size=42,
        tagline=("Eight control families,", "one fluent WPF assembly"),
        pill="C# · Library · Private",
        accent=PINK,
        accent2=SKY,
        icon=icon_fluentwpftoolkit,
    ),
    dict(
        slug="timesheet",
        kicker="JOHNNYVZ / TIMESHEET",
        title="TimeSheet",
        title_size=48,
        tagline=("Hours, leave & invoices", "for Android and Windows"),
        pill="C# · Mobile · Private",
        accent=MINT,
        accent2=SKY,
        icon=icon_timesheet,
    ),
    dict(
        slug="schedulednotifications",
        kicker="JOHNNYVZ / SCHEDULEDNOTIFICATIONS",
        title="ScheduledNotifications",
        title_size=32,
        tagline=("Recurring reminders with", "alarms, snooze & sounds"),
        pill="C# · Mobile · Private",
        accent=AMBER,
        accent2=PINK,
        icon=icon_schedulednotifications,
    ),
    dict(
        slug="apiworkbench",
        kicker="JOHNNYVZ / APIWORKBENCH",
        title="ApiWorkbench",
        title_size=44,
        tagline=("A desktop workbench", "for exploring APIs"),
        pill="C# · Desktop · Private",
        accent=SKY,
        accent2=PINK,
        icon=icon_apiworkbench,
    ),
    dict(
        slug="scriptexecutionmanager",
        kicker="JOHNNYVZ / SCRIPTEXECUTIONMANAGER",
        title="ScriptExecutionManager",
        title_size=32,
        tagline=("Run SQL scripts safely —", "preview, validate, execute"),
        pill="C# · Desktop · Private",
        accent=MINT,
        accent2=AMBER,
        icon=icon_scriptexecutionmanager,
    ),
    dict(
        slug="sars",
        kicker="JOHNNYVZ / SARS",
        title="SARS",
        title_size=50,
        tagline=("Tax-return document", "compressor & PDF merger"),
        pill="C# · Utility · Private",
        accent=PINK,
        accent2=AMBER,
        icon=icon_sars,
    ),
    dict(
        slug="pdf_merge",
        kicker="JOHNNYVZ / PDF_MERGE",
        title="PDF Merge",
        title_size=44,
        tagline=("Merge PDF folders with", "page & size limits"),
        pill="Python · Utility · Private",
        accent=AMBER,
        accent2=PINK,
        icon=icon_pdf_merge,
    ),
    dict(
        slug="timesync",
        kicker="JOHNNYVZ / TIMESYNC",
        title="TimeSync",
        title_size=46,
        tagline=("Keeps Windows clocks", "honest over SNTP"),
        pill="C# · Utility · Private",
        accent=SKY,
        accent2=MINT,
        icon=icon_timesync,
    ),
    dict(
        slug="imagecompressor",
        kicker="JOHNNYVZ / IMAGE-COMPRESSOR",
        title="Image Compressor",
        title_size=40,
        tagline=("Batch image compression", "across every CPU core"),
        pill="C# · Utility · Private",
        accent=MINT,
        accent2=SKY,
        icon=icon_imagecompressor,
    ),
    dict(
        slug="removebg",
        kicker="JOHNNYVZ / REMOVEBG",
        title="RemoveBG",
        title_size=46,
        tagline=("Local AI background", "removal with ONNX"),
        pill="C# · Utility · Private",
        accent=PINK,
        accent2=SKY,
        icon=icon_removebg,
        extra_defs=checker_defs(),
    ),
    dict(
        slug="customidentity",
        kicker="JOHNNYVZ / CUSTOMIDENTITY",
        title="CustomIdentity",
        title_size=42,
        tagline=("Tenant-aware ASP.NET", "Core identity stack"),
        pill="C# · Library · Private",
        accent=SKY,
        accent2=AMBER,
        icon=icon_customidentity,
    ),
    dict(
        slug="data",
        kicker="JOHNNYVZ / DATA",
        title="Data",
        title_size=50,
        tagline=("The product catalogue", "data workbench"),
        pill="C# · Desktop · Private",
        accent=AMBER,
        accent2=MINT,
        icon=icon_data,
    ),
    dict(
        slug="hairproductgallery",
        kicker="JOHNNYVZ / HAIRPRODUCTGALLERY",
        title="HairProductGallery",
        title_size=37,
        tagline=("A Blazor WebAssembly", "hair-product gallery"),
        pill="C# · Web · Private",
        accent=PINK,
        accent2=MINT,
        icon=icon_hairproductgallery,
    ),
    dict(
        slug="musicorganizer",
        kicker="JOHNNYVZ / MUSICORGANIZER",
        title="MusicOrganizer",
        title_size=42,
        tagline=("Identify, dedupe & play", "a local MP3 library"),
        pill="C# · Desktop · Private",
        accent=MINT,
        accent2=PINK,
        icon=icon_musicorganizer,
    ),
    dict(
        slug="profile",
        kicker="JOHNNYVZ / PROFILE",
        title="Profile",
        title_size=50,
        tagline=("This very site — hand-built", "HTML, CSS & TypeScript"),
        pill="HTML · Web · Public",
        accent=SKY,
        accent2=PINK,
        icon=icon_profile,
    ),
]


def render(repo: dict) -> str:
    a, b = repo["accent"], repo["accent2"]
    tagline = repo["tagline"]
    pill = repo["pill"]
    aria = f"Cover art for {repo['title']}: {tagline[0]} {tagline[1]}"
    return TEMPLATE.format(
        aria=escape(aria, {'"': "&quot;"}),
        accent=a,
        accent2=b,
        extra_defs=repo.get("extra_defs", ""),
        icon=repo["icon"](a, b),
        kicker=escape(repo["kicker"]),
        title=escape(repo["title"]),
        title_size=repo["title_size"],
        tagline1=escape(tagline[0]),
        tagline2=escape(tagline[1]),
        pill=escape(pill),
        pill_w=54 + round(len(pill) * 7.6),
        INK=INK,
        PANEL=PANEL,
    )


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for repo in REPOS:
        target = OUT_DIR / f"{repo['slug']}.svg"
        target.write_text(render(repo), encoding="utf-8", newline="\n")
        print(f"wrote {target.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
