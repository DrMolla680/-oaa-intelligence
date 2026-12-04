# OAA Stage 3 — Milestone 4 Changelog (v3.3.0-m4)

## Added: Advanced Intelligence & Psychological Assessments
- **Assess Sub-Tabs:** `OAA Baseline` (preserved 24-item formula) | `Cognitive Suite` | `Reflection`.
- **70-Question Multi-Step Bank (`js/assessments-data.js`):**
  - **7 Objective Cognitive Categories (35 questions):** Logical Reasoning, Numerical Reasoning, Verbal Reasoning, Pattern Recognition, Working Memory, Strategic Thinking, Decision-Making.
  - **7 Subjective Psychological / Reflective Categories (35 questions):** Emotional Regulation, Self-Awareness, Social Intelligence, Adaptability, Learning Efficiency, Consistency & Follow-Through, Handling Uncertainty & Pressure.
  - **5 Difficulty Tiers:** 1. Foundation, 2. Intermediate, 3. Advanced, 4. Expert, 5. Elite (every category covers all 5 tiers).
- **Adaptive & Anti-Inflation Engine (`js/assessments.js`):**
  - Randomised selection within any single category or Mixed Adaptive Set.
  - Adaptive difficulty steps up (+1, max 5) after optimal answers and steps down (-1, min 1) after misses.
  - Immediate detailed explanations after locking each answer.
  - **Anti-Inflation Protection:** Only the first completed session per `(kind, category, day)` counts toward official accuracy averages and improvement trends; same-day repeats run in Practice Mode.
  - **Strict Separation:** Objective cognitive scores and subjective reflective sessions are stored separately in `advancedAssessments[]` and never alter the preserved 24-item OAA Baseline formula.
  - Explicit non-clinical, non-diagnostic disclaimer on Psychological Reflection.
- **Data Safety & PWA:**
  - `storage.js` migrates, validates, exports, and imports `advancedAssessments[]` cleanly while preserving all Stage 2, Stage 3A, and Milestones 2+3 records.
  - `sw.js` bumped to `3.3.0-m4` caching `js/assessments-data.js` and `js/assessments.js`.
