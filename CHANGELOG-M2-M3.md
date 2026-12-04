# OAA Stage 3 — Milestones 2 + 3 Changelog (v3.2.0-m2m3)

## Overview
Upgrades OAA from Stage 3A (`v3.0.0`, schema `v3`) to Stage 3 Milestones 2 + 3 (`v3.2.0-m2m3`, schema `v4`) while preserving 100% of existing user data, scoring math, and working Stage 2 / 3A modules.

## Milestone 2: Complete UI/UX Redesign, Dual Themes & Android Performance
- **Theme A — OAA Obsidian (Default):** Deep black (`#060709`), machined graphite surfaces (`#11141c` / `#161a24`), restrained crimson (`#c7283f`) and metallic silver accents, editorial serif headings, subtle geometric corner telemetry marks, and a single lightweight ambient light layer.
- **Theme B — OAA Clarity:** Warm ivory-white canvas (`#f6f5f0`), crisp white cards (`#ffffff`), cool silver hairlines, and refined minimalist steel blue (`#1d5fa7`).
- **Instant Zero-Refresh Theme Switching:** Switch themes anytime from the top bar toggle, Settings, or Onboarding. Preference persists immediately in `oaaEliteV2.profile`. Legacy Stage 3A themes (`eclipse`/`elite` -> `obsidian`, `crystal` -> `clarity`) map seamlessly without resetting onboarding.
- **Android Scroll & Animation Optimisation:**
  - Removed all 22 heavy `backdrop-filter: blur(...)` rules from cards, headers, bottom nav, buttons, and toasts.
  - Removed `background-attachment: fixed`, all 8 SVG `filter: drop-shadow(...)` passes, and infinite sheen loops.
  - Replaced heavy continuous transform layers with a single `contain: strict` GPU-opacity ambient layer that auto-pauses during scroll (`passive` scroll listener), when the browser tab is hidden (`visibilitychange`), and under `prefers-reduced-motion: reduce`.
  - Replaced full-app `renderAll()` redraws with scoped active-view rendering and `content-visibility: auto` on long lists.
- **Clean 5-Tab Android-First Navigation:** `Command` (sub-tabs: `Scoring Hub`, `Development`, `Archive`), `Assess`, `Lab`, `Daily`, and `Settings`.
- **Upgraded 6-Step First-Launch Onboarding:** `Welcome -> Language -> Name -> Age -> Theme -> Enter Dashboard`. Never repeats for users whose `profile.onboarded === true`.

## Milestone 3: Advanced OAA Scoring Dashboard & Decoupled Letter-Grade Engine
- **Decoupled Letter-Grade Engine (`js/grading.js`):** Implements the exact OAA grade scale (`97-100 O`, `93-96 A+`, `88-92 A`, `83-87 A-`, `78-82 B+`, `70-77 B`, `65-69 B-`, `55-64 C`, `40-54 D`, `1-39 E`, `0 F`) completely separate from numerical score computation.
- **Central OAA Scoring Hub (`js/dashboard.js`):**
  - Prominent central letter grade inside an animated SVG gauge ring with secondary numeric score (`XX / 100`) and colour-coded status pill + text label.
  - Four Core OAA Pillars flanking the center (`Academic Ability`, `Physical Ability`, `Adaptability`, `Social Contribution`) derived transparently from the preserved 8 sub-domains, with sub-domain chips, progress bars, grades, and explicit text status labels.
  - Strongest Domain, Weakest Domain, and ranked **Improvement Priorities** panel with clear explanations of why each area matters and recommended next steps.
  - Colour-coded performance bands (**Green:** Strong performance, **Blue:** Progressing well, **Amber:** Needs improvement, **Red:** High-priority area) — always paired with explicit text labels (never colour-only).
- **Preserved Scoring Formula & 8-Subdomain Breakdown:**
  - Original 24-item baseline math (`Math.round(((q1+q2+q3)/3 - 1) * 25)`) and Overall OAA score (`Math.round(sum(8)/8)`) remain 100% unchanged.
  - Preserved interactive 8-subdomain SVG radar chart and full 8-subdomain detailed matrix directly beneath the 4-pillar hub.

## Data Safety & Schema Migration (v3 -> v4)
- Preserves all existing `localStorage` keys (`oaaEliteV2`, `oaaEliteV2.profile`, `oaaEliteV2.draft`, `oaaEliteV2.snapshot`, `oaaEliteV2.pre-v3-backup`, `oaaEliteV2.unreadable`, `oaaEliteV2.onbDraft`).
- Saves a raw pre-migration safety backup (`oaaEliteV2.pre-v4-backup`) before upgrading any `schemaVersion < 4` database.
- Full JSON export/import validation (backwards-compatible with Stage 2 `v2`/`v3` and Stage 3A `v3` backups), pre-import restore point snapshots, and forward-version read-only protection.

## Scope Boundary
Milestones 4–8 (Advanced Cognitive/Psychological Suites, Sleep Intelligence, OAA Books / 48 Laws, WBCHSE PCMB Syllabus Tracker, Exam Countdown, Streak Flame Engine, Full Module-Wide Bengali Translation) are intentionally NOT started in this build per milestone review plan.
