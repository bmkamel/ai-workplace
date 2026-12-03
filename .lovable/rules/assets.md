---
description: "Brand assets shipped by the Enterprise Career Simulation Platform design system (logos, icons, illustrations, photography, fonts, videos) with exact import paths. Read before adding any logo, icon, illustration, image, video, or font to the app: use these real assets instead of placeholders, stock photos, or generated images."
---

# Enterprise Career Simulation Platform — Assets

These files are copied into `src/design-system/{slug}/assets/` in this project — never generate, placeholder, or substitute an asset that exists here.

Raw files import directly, e.g. `import logo from "@/design-system/{slug}/assets/logos/logo.svg"`.
R2 pointer files (`.asset.json`) are imported as JSON — use the `url` property, e.g. `import hero from "@/design-system/{slug}/assets/hero.png.asset.json"` then `<img src={hero.url} />`.
The full machine-readable catalog lives in this library's `design-system.json` (`assets` array).

## Logos

- `@/design-system/{slug}/assets/bmk-logo.png` (png)

## Videos

- `@/design-system/{slug}/assets/academy-explainer.mp4.asset.json` (mp4, R2 pointer)
- `@/design-system/{slug}/assets/bmk-demo.mp4.asset.json` (mp4, R2 pointer)
- `@/design-system/{slug}/assets/company-tour.mp4.asset.json` (mp4, R2 pointer)
- `@/design-system/{slug}/assets/hero-marketing.mp4.asset.json` (mp4, R2 pointer)

## Images

- `@/design-system/{slug}/assets/avatars/khaled-director.jpg` (jpg)
- `@/design-system/{slug}/assets/avatars/mohamed-cfo.jpg` (jpg)
- `@/design-system/{slug}/assets/avatars/sarah-hr.jpg` (jpg)
- `@/design-system/{slug}/assets/folder-apps.png.asset.json` (png, R2 pointer)
- `@/design-system/{slug}/assets/folder-inbox.png.asset.json` (png, R2 pointer)
- `@/design-system/{slug}/assets/folder-manager.png.asset.json` (png, R2 pointer)
- `@/design-system/{slug}/assets/folder-profile.png.asset.json` (png, R2 pointer)
- `@/design-system/{slug}/assets/folder-tasks.png.asset.json` (png, R2 pointer)
- `@/design-system/{slug}/assets/windows-bg.jpg.asset.json` (jpg, R2 pointer)

