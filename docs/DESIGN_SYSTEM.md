# Lipi Design System — Strict Matte Stationery

Lipi's UI resembles premium artistic stationery — never gaming software, neon dashboards, or glassmorphism.

## Prohibited Effects (Enforced by Automated Tests)

- Zero neon colors or glowing borders/icons/buttons
- Zero `backdrop-filter` / frosted glass
- Zero `text-shadow` decorative glows
- Zero CSS `linear-gradient`, `radial-gradient`, or `conic-gradient` inside UI chrome (natural paper shading belongs strictly inside the rendered document canvas)
- Zero continuous decorative animations (short functional 140–180 ms transitions only, disabled under `prefers-reduced-motion`)

## Color Tokens (`src/styles/tokens.css`)

| Token | Dark Matte | Light Stationery |
|---|---|---|
| `--bg-app` | `#242329` | `#F5F3EF` |
| `--bg-secondary` | `#2B2A30` | `#EEEBE6` |
| `--bg-surface` | `#323137` | `#FCFAF7` |
| `--bg-elevated` | `#3A383F` | `#FFFFFF` |
| `--bg-input` | `#29282D` | `#F8F6F2` |
| `--border` | `#4A4850` | `#DDD8D2` |
| `--primary` | `#C5B5E8` | `#D4C8EB` |
| `--primary-hover` | `#B6A5DA` | `#C7B8E3` |
| `--primary-pressed` | `#A895D0` | `#BAABD8` |
| `--litchi` | `#DCA0B0` | `#DCA4B2` |
| `--text-primary` | `#F2EFE8` | `#302D34` |
| `--text-secondary` | `#C1BDC6` | `#615D67` |
| `--text-muted` | `#9C98A2` | `#77717D` |
| `--selection-bg` | `#454051` | `#E8E0F3` |
| `--success` | `#91B39B` | `#4E7A5A` |
| `--warning` | `#D4B47D` | `#8C6E36` |
| `--error` | `#D88D8D` | `#A64C4C` |

## Typography

- **Headings & Wordmark**: `Lora` (editorial serif, self-hosted)
- **UI Controls & Prose**: `Inter` (clean sans-serif, self-hosted)
- **Code, JSON & LaTeX**: `JetBrains Mono` (self-hosted)
- **Rendered Documents**: 56 lazy-loaded open-license handwriting families

## Brand Mascot

Original matte botanical SVG illustration of a textured pinkish-red litchi paired with a peeled ivory-white half and sage-green leaves (`public/icons/lipi-mark.svg`, `lipi-mark-mono.svg`, `lipi-logo-dark.svg`, `lipi-logo-light.svg`, `favicon-32.png`, `lipi-icon-192.png`, `lipi-icon-512.png`).
