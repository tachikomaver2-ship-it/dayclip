# Design System Master File — DayClip

> Curated from **ui-ux-pro-max** search results, then corrected away from the
> auto pink/Inter short-video default (AI-slop). Direction: **OLED dark +
> Vintage Analog warmth** for a travel diary video editor.

**Project:** DayClip  
**Category:** Travel diary / short vertical video editor (mobile-first Expo)  
**Styles:** Dark Mode (OLED) + Vintage Analog / Retro Film  
**Product cue:** Video Streaming/OTT — dark bg, content-first, brand accent  
**Stack:** React Native / Expo Router  

---

## Color Palette

| Role | Hex | Notes |
|------|-----|-------|
| Background | `#050505` | True OLED black |
| Surface | `#121212` | Raised panels |
| Surface elevated | `#1A1A1A` | Inputs / selected |
| Border | `rgba(245,196,81,0.12)` | Warm hairline |
| Text | `#F7F4EF` | Warm off-white |
| Text secondary | `#A8A29E` | Stone |
| Text muted | `#78716C` | |
| Accent (CTA) | `#F5C451` | Analog gold / light leak |
| On accent | `#1C1408` | |
| Accent soft | `rgba(245,196,81,0.12)` | |
| Secondary | `#3D9B8F` | Muted teal (sea/sky) |
| Danger | `#EF4444` | |

**Anti-patterns:** No pink `#EC4899`, no purple gradients, no Inter-only UI, no emoji icons, no cream+terracotta kit.

## Typography

- **Display / Brand (CN):** Noto Serif SC 600/700 — film title energy  
- **UI body:** DM Sans 400–700 — clean mobile chrome  
- Base size ≥16 for primary copy; line-height ~1.5  
- Min touch target 48dp; gap ≥8px between targets  

## Layout principles

1. **Content-first:** Home opens on a vertical film stage, brand is hero-level.  
2. **One primary CTA** above the fold.  
3. Prefer **list rows / stages** over identical SaaS cards.  
4. Motion: one soft entrance on home; press scale only — no staggered card fades.  
5. Safe-area aware; footer actions ≥52px tall.

## Components

- Primary button: gold fill, 14 radius, 52 min height  
- Secondary: transparent + warm border  
- Selected state: gold soft fill + gold border  
- Chips: square-ish 10 radius (not pills-everywhere)  

## Screens

Home → Import → Enrich → Style → Music → Preview → Paywall  
Keep vocabulary consistent: 新建成片 / 导出带水印预览 / 解锁无水印.
