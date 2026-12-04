# OAA Design System (Stage 3A)
Theme = `data-theme` on `<html>` ("crystal" default, "eclipse"). Saved in `oaaEliteV2.profile` (never inside your records).

| Token | Crystal Intelligence | OAA Eclipse |
|---|---|---|
| Surface | frosted glass, blur 26px, white 6–17% | obsidian panels `#13161d→#0b0c10` |
| Accent | ice blue `#5cc8ff` / `#8fd6ff` | crimson `#d12b40` |
| Metal | white / silver `#e8f1fb` | metallic silver gradient |
| Text / muted | `#f5f9ff` / `#bccbe0` | `#eef1f6` / `#a3adbb` |
| Radius | 26px cards, 16px controls | 10px cards, 8px controls |
| Navigation | floating glass pill | fixed bar |
| Type | system sans (SF/Roboto/Noto Bengali) | Georgia headings + system sans |

Files: `stage2.css` = Eclipse (unchanged from Stage 2). `themes.css` = shared components (theme cards, onboarding) + Crystal overrides scoped to `html[data-theme=crystal]`. Add a future theme by adding a scoped block in `themes.css` and one entry in `profile.js`.
Accessibility: reduced-motion and reduced-transparency respected; touch targets >= 44px; no-backdrop-filter fallback.
Language: `profile.js` holds the EN/BN dictionary (`data-i18n` attributes). Stage 3A translates onboarding, navigation and the profile/theme settings; remaining screens follow in the bilingual stage.
