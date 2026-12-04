/* OAA Stage 3 (Milestone 3) — Decoupled Letter-Grade & Domain Diagnostic Engine
 * STRICT SEPARATION GUARANTEE:
 *   - Never alters the original Stage 2/3A OAA scoring formula.
 *   - Original subdomain formula: Math.round(((q1 + q2 + q3) / 3 - 1) * 25)
 *   - Original overall formula:   Math.round(sum(scores[0..7]) / 8)
 *   - Four Core OAA Pillars are derived transparently from the 8 preserved sub-domains.
 */
(function (global) {
  'use strict';

  const GRADE_SCALE = Object.freeze([
    { min: 97, max: 100, grade: 'O',  band: 'strong',      color: 'green' },
    { min: 93, max: 96,  grade: 'A+', band: 'strong',      color: 'green' },
    { min: 88, max: 92,  grade: 'A',  band: 'strong',      color: 'green' },
    { min: 83, max: 87,  grade: 'A-', band: 'strong',      color: 'green' },
    { min: 78, max: 82,  grade: 'B+', band: 'progressing', color: 'blue'  },
    { min: 70, max: 77,  grade: 'B',  band: 'progressing', color: 'blue'  },
    { min: 65, max: 69,  grade: 'B-', band: 'needs_work',  color: 'amber' },
    { min: 55, max: 64,  grade: 'C',  band: 'needs_work',  color: 'amber' },
    { min: 40, max: 54,  grade: 'D',  band: 'priority',    color: 'red'   },
    { min: 1,  max: 39,  grade: 'E',  band: 'priority',    color: 'red'   },
    { min: 0,  max: 0,   grade: 'F',  band: 'priority',    color: 'red'   }
  ]);

  // Sub-domain indices preserved from Stage 2/3A:
  // 0:Cognitive, 1:Memory, 2:Academic, 3:Physical, 4:Emotional, 5:Social, 6:Strategic, 7:Execution
  const CORE_PILLARS = Object.freeze([
    {
      id: 'academic',
      indices: [0, 1, 2],
      nameKey: 'pillar_academic',
      whyKey: 'pillar_academic_why',
      actionKey: 'pillar_academic_act'
    },
    {
      id: 'physical',
      indices: [3],
      nameKey: 'pillar_physical',
      whyKey: 'pillar_physical_why',
      actionKey: 'pillar_physical_act'
    },
    {
      id: 'adaptability',
      indices: [4, 6, 7],
      nameKey: 'pillar_adaptability',
      whyKey: 'pillar_adaptability_why',
      actionKey: 'pillar_adaptability_act'
    },
    {
      id: 'social',
      indices: [5],
      nameKey: 'pillar_social',
      whyKey: 'pillar_social_why',
      actionKey: 'pillar_social_act'
    }
  ]);

  function clampScore(score) {
    if (score === null || score === undefined || !Number.isFinite(Number(score))) return null;
    const n = Math.round(Number(score));
    return Math.max(0, Math.min(100, n));
  }

  function getGrade(score) {
    const n = clampScore(score);
    if (n === null) {
      return { grade: '—', band: 'none', color: 'muted', labelKey: 'band_none', score: null };
    }
    for (let i = 0; i < GRADE_SCALE.length; i++) {
      const row = GRADE_SCALE[i];
      if (n >= row.min && n <= row.max) {
        return {
          grade: row.grade,
          band: row.band,
          color: row.color,
          labelKey: 'band_' + row.band,
          score: n
        };
      }
    }
    return { grade: 'F', band: 'priority', color: 'red', labelKey: 'band_priority', score: n };
  }

  // Exact original Stage 2/3A overall formula — preserved without alteration
  function computeOverallOriginal(scores8) {
    if (!Array.isArray(scores8) || scores8.length !== 8) return null;
    if (!scores8.every(s => typeof s === 'number' && Number.isFinite(s))) return null;
    return Math.round(scores8.reduce((a, b) => a + b, 0) / 8);
  }

  // Exact original Stage 2/3A per-subdomain formula from 3 Likert answers (1..5)
  function computeSubdomainOriginal(q1, q2, q3) {
    return Math.round((((q1 + q2 + q3) / 3) - 1) * 25);
  }

  function computeFourPillars(scores8) {
    const valid = Array.isArray(scores8) && scores8.length === 8 &&
                  scores8.every(s => typeof s === 'number' && Number.isFinite(s));
    return CORE_PILLARS.map(p => {
      if (!valid) {
        return {
          ...p,
          score: null,
          gradeInfo: getGrade(null),
          subScores: p.indices.map(idx => ({ idx, score: null }))
        };
      }
      const vals = p.indices.map(idx => scores8[idx]);
      const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
      return {
        ...p,
        score: avg,
        gradeInfo: getGrade(avg),
        subScores: p.indices.map(idx => ({ idx, score: scores8[idx] }))
      };
    });
  }

  function analyzeProfile(scores8) {
    const overall = computeOverallOriginal(scores8);
    const overallGrade = getGrade(overall);
    const pillars = computeFourPillars(scores8);

    if (overall === null) {
      return {
        overall: null,
        overallGrade,
        pillars,
        strongest: null,
        weakest: null,
        priorities: []
      };
    }

    const sortedDesc = [...pillars].sort((a, b) => b.score - a.score);
    const strongest = sortedDesc[0];
    const weakest = sortedDesc[sortedDesc.length - 1];

    // Priorities: any domain below 70 (Amber/Red), ordered lowest-first; if all >= 70, highlight weakest for continuous growth
    let priorities = [...pillars].filter(p => p.score < 70).sort((a, b) => a.score - b.score);
    if (!priorities.length) priorities = [weakest];

    return {
      overall,
      overallGrade,
      pillars,
      strongest,
      weakest,
      priorities
    };
  }

  global.OAAGrade = {
    GRADE_SCALE,
    CORE_PILLARS,
    clampScore,
    getGrade,
    computeOverallOriginal,
    computeSubdomainOriginal,
    computeFourPillars,
    analyzeProfile
  };
})(window);
