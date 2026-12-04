/* OAA Stage 3 (Milestones 2 + 3) — Central Scoring Dashboard, 4 Core Pillars,
 * Decoupled Letter Grades, 8-Subdomain Radar/Matrix, Development Goals & Archive.
 */
(function (global) {
  'use strict';

  const $ = id => document.getElementById(id);
  let radSel = -1;

  function t(k, v) { return global.OAAI18n.t(k, v); }
  function esc(s) { return global.OAAStore.esc(s); }

  function lastValidAssessment() {
    return global.OAAStore.db.assessments.find(a => !a.legacy) || null;
  }

  function renderPillarCard(p) {
    const g = p.gradeInfo;
    const scoreTxt = p.score !== null ? `${p.score} / 100` : '— / 100';
    const pct = p.score !== null ? p.score : 0;
    const chips = p.subScores.map(s => {
      const lbl = t('sub_short_' + s.idx);
      const val = s.score !== null ? s.score : '—';
      return `<span class="sub-chip">${esc(lbl)}: <span class="mono">${val}</span></span>`;
    }).join('');

    return `
      <article class="pillar-card ${g.color}" aria-label="${esc(t(p.nameKey))}">
        <div class="pillar-top">
          <div>
            <div class="pillar-title">${esc(t(p.nameKey))}</div>
            <div class="sub-chips">${chips}</div>
          </div>
          <div class="pillar-grade-col">
            <strong class="pillar-grade-val ${g.color}">${esc(g.grade)}</strong>
            <small class="pillar-score-sm">${scoreTxt}</small>
          </div>
        </div>
        <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
          <i class="${g.color}" style="width:${pct}%"></i>
        </div>
        <div class="pillar-foot">
          <span class="badge ${g.color}">${esc(t(g.labelKey))}</span>
        </div>
      </article>`;
  }

  function renderScoringHub() {
    const store = global.OAAStore;
    const last = lastValidAssessment();
    const sc = last ? last.scores : null;
    const analysis = global.OAAGrade.analyzeProfile(sc);
    const og = analysis.overallGrade;

    // Header status line
    const baseSub = $('hubBaselineSub');
    if (baseSub) {
      if (last) baseSub.textContent = t('latest_baseline') + ' · ' + store.fmtDate(last.date);
      else if (store.db.assessments.length) baseSub.textContent = t('legacy_only');
      else baseSub.textContent = t('no_baseline');
    }

    // Central gauge ring
    const R = 74;
    const C = 2 * Math.PI * R;
    const offset = analysis.overall !== null ? C * (1 - analysis.overall / 100) : C;
    const ringFill = $('oaaGaugeFill');
    if (ringFill) {
      ringFill.setAttribute('stroke-dasharray', C.toFixed(2));
      ringFill.setAttribute('stroke-dashoffset', offset.toFixed(2));
      ringFill.setAttribute('class', 'gauge-fill ' + og.color);
    }
    const gradeEl = $('oaaCentralGrade');
    if (gradeEl) {
      gradeEl.textContent = og.grade;
      gradeEl.className = 'gauge-grade ' + og.color;
    }
    const scoreEl = $('oaaCentralScore');
    if (scoreEl) {
      scoreEl.textContent = analysis.overall !== null ? `${analysis.overall} / 100` : '— / 100';
    }
    const badgeEl = $('oaaCentralBadge');
    if (badgeEl) {
      badgeEl.textContent = t(og.labelKey);
      badgeEl.className = 'badge ' + og.color;
    }

    // 4 Core OAA Pillars flanking the central hub
    const leftEl = $('pillarsLeft');
    const rightEl = $('pillarsRight');
    if (leftEl && rightEl) {
      leftEl.innerHTML = renderPillarCard(analysis.pillars[0]) + renderPillarCard(analysis.pillars[1]);
      rightEl.innerHTML = renderPillarCard(analysis.pillars[2]) + renderPillarCard(analysis.pillars[3]);
    }

    // Diagnostic Strip
    const topEl = $('diagStrongest');
    const lowEl = $('diagWeakest');
    const recEl = $('diagRecords');
    const ctaEl = $('hubCtaBtn');
    if (topEl) {
      topEl.innerHTML = analysis.strongest
        ? `<span>${esc(t('strongest_lbl'))}</span><strong>${esc(t(analysis.strongest.nameKey))}</strong><small>${esc(analysis.strongest.gradeInfo.grade)} · ${analysis.strongest.score}/100 · ${esc(t(analysis.strongest.gradeInfo.labelKey))}</small>`
        : `<span>${esc(t('strongest_lbl'))}</span><strong>—</strong><small>${esc(t('band_none'))}</small>`;
    }
    if (lowEl) {
      lowEl.innerHTML = analysis.weakest
        ? `<span>${esc(t('weakest_lbl'))}</span><strong>${esc(t(analysis.weakest.nameKey))}</strong><small>${esc(analysis.weakest.gradeInfo.grade)} · ${analysis.weakest.score}/100 · ${esc(t(analysis.weakest.gradeInfo.labelKey))}</small>`
        : `<span>${esc(t('weakest_lbl'))}</span><strong>—</strong><small>${esc(t('band_none'))}</small>`;
    }
    if (recEl) {
      const totalLogs = store.db.assessments.length + store.db.daily.length + store.db.labs.length;
      recEl.innerHTML = `<span>${esc(t('activity_lbl'))}</span><strong>${totalLogs}</strong><small>${store.db.assessments.length} ${esc(t('st_baselines'))} · ${store.db.daily.length} ${esc(t('st_daily'))}</small>`;
    }
    if (ctaEl) {
      ctaEl.textContent = sc ? t('cta_retake') : t('cta_establish');
    }

    // Improvement Priorities with clear explanations
    const prioEl = $('prioritiesList');
    if (prioEl) {
      if (!analysis.priorities.length) {
        prioEl.innerHTML = `<div class="empty">${esc(t('prio_empty'))}</div>`;
      } else {
        prioEl.innerHTML = analysis.priorities.map(p => {
          const g = p.gradeInfo;
          return `
            <div class="priority-card ${g.color}">
              <div class="priority-top">
                <div>
                  <strong>${esc(t(p.nameKey))}</strong>
                  <span class="mono small" style="margin-left:8px">${esc(g.grade)} (${p.score}/100)</span>
                </div>
                <span class="badge ${g.color}">${esc(t(g.labelKey))}</span>
              </div>
              <p><b>${esc(t('why_lbl'))}</b> ${esc(t(p.whyKey))}</p>
              <p><b>${esc(t('next_lbl'))}</b> ${esc(t(p.actionKey))}</p>
            </div>`;
        }).join('');
      }
    }

    // Letter-Grade Scale Legend
    const scaleEl = $('gradeScaleGrid');
    if (scaleEl) {
      scaleEl.innerHTML = global.OAAGrade.GRADE_SCALE.map(row => {
        const range = row.min === row.max ? String(row.min) : `${row.min}–${row.max}`;
        return `<div class="scale-cell"><b class="${row.color}">${esc(row.grade)}</b><span>${range}</span></div>`;
      }).join('');
    }

    // Preserved 8-Subdomain Radar & Matrix
    renderRadar(sc);
    renderSubMatrix(sc);

    // Operational KPI counts
    if ($('nAssess')) $('nAssess').textContent = store.db.assessments.length;
    if ($('nDays')) $('nDays').textContent = store.db.daily.length;
    if ($('nLab')) $('nLab').textContent = store.db.labs.length;
    if ($('nPlans')) $('nPlans').textContent = store.db.goals.filter(g => !g.done).length;

    // Recent Activity
    const recList = $('recentList');
    if (recList) {
      const acts = [
        ...store.db.assessments.map(x => {
          const ov = global.OAAGrade.computeOverallOriginal(x.scores);
          const gr = global.OAAGrade.getGrade(ov).grade;
          return { d: x.date, t: x.legacy ? 'Legacy self-report' : `Baseline completed · Grade ${gr} (${ov}/100)` };
        }),
        ...store.db.daily.map(x => ({ d: x.date, t: 'Daily operating record saved' })),
        ...store.db.labs.map(x => ({ d: x.date, t: `${x.type} · ${x.score}` })),
        ...(store.db.advancedAssessments || []).map(x => ({ d: x.date, t: `${x.kind === 'cognitive' ? 'Cognitive' : 'Reflection'} (${x.category}) · ${x.score}%${x.practiceOnly ? ' [Practice]' : ''}` }))
      ].sort((a, b) => store.ts(b.d) - store.ts(a.d)).slice(0, 6);

      recList.innerHTML = acts.length
        ? acts.map(x => `<div class="log-row"><span>${esc(x.t)}</span><span class="small mono">${esc(store.fmtDate(x.d))}</span></div>`).join('')
        : `<div class="empty">${esc(t('no_activity'))}</div>`;
    }
  }

  function renderRadar(sc) {
    const container = $('oaaRadar');
    if (!container) return;
    const R = 92;
    const pt = (i, r) => {
      const a = (-90 + i * 45) * Math.PI / 180;
      return [+(r * Math.cos(a)).toFixed(1), +(r * Math.sin(a)).toFixed(1)];
    };
    const P = (i, r) => pt(i, r).join(',');

    let g = '';
    [25, 50, 75, 100].forEach(lvl => {
      const cls = lvl === 100 ? 'rg outer' : 'rg';
      const pts = Array.from({ length: 8 }, (_, i) => P(i, R * lvl / 100)).join(' ');
      g += `<polygon class="${cls}" points="${pts}"/>`;
    });
    for (let i = 0; i < 8; i++) {
      const [x, y] = pt(i, R);
      g += `<line class="ra" x1="0" y1="0" x2="${x}" y2="${y}"/>`;
    }
    if (sc) {
      const poly = sc.map((s, i) => P(i, R * s / 100)).join(' ');
      g += `<polygon class="rp" points="${poly}"/>`;
      sc.forEach((s, i) => {
        const [x, y] = pt(i, R * s / 100);
        g += `<circle class="rd" data-i="${i}" cx="${x}" cy="${y}" r="5"/>`;
        g += `<circle class="rh" data-i="${i}" cx="${x}" cy="${y}" r="22"/>`;
      });
    }
    for (let i = 0; i < 8; i++) {
      const [x, y] = pt(i, R + 22);
      const anchor = Math.abs(x) < 6 ? 'middle' : (x > 0 ? 'start' : 'end');
      g += `<text class="rl" data-i="${i}" x="${x}" y="${y + 4}" text-anchor="${anchor}">${esc(t('sub_short_' + i))}</text>`;
    }

    container.innerHTML = `<svg viewBox="-185 -150 370 300" role="img" aria-label="Eight-subdomain radar chart">${g}</svg>`;
    const initialIdx = sc ? (radSel >= 0 ? radSel : sc.indexOf(Math.max(...sc))) : -1;
    pickRadar(initialIdx, sc);
  }

  function pickRadar(idx, sc) {
    radSel = idx;
    const read = $('oaaRadarRead');
    if (!read) return;
    document.querySelectorAll('#oaaRadar [data-i]').forEach(el => {
      el.classList.toggle('on', +el.dataset.i === idx);
    });
    if (!sc || idx < 0) {
      read.innerHTML = esc(t('radar_empty'));
      return;
    }
    const g = global.OAAGrade.getGrade(sc[idx]);
    read.innerHTML = `
      <div class="sub-row-head">
        <div>
          <strong>${esc(t('sub_' + idx))}</strong>
          <span class="badge ${g.color}" style="margin-left:8px">${esc(t(g.labelKey))}</span>
        </div>
        <div class="mono"><strong>${esc(g.grade)}</strong> · ${sc[idx]} / 100</div>
      </div>
      <div class="bar"><i class="${g.color}" style="width:${sc[idx]}%"></i></div>`;
  }

  function renderSubMatrix(sc) {
    const el = $('subMatrix');
    if (!el) return;
    if (!sc) {
      el.innerHTML = `<div class="empty">${esc(t('radar_empty'))}</div>`;
      return;
    }
    el.innerHTML = sc.map((val, i) => {
      const g = global.OAAGrade.getGrade(val);
      return `
        <div class="sub-row">
          <div class="sub-row-head">
            <div>
              <strong>${esc(t('sub_' + i))}</strong>
              <span class="badge ${g.color}" style="margin-left:6px">${esc(t(g.labelKey))}</span>
            </div>
            <div class="mono"><strong>${esc(g.grade)}</strong> <span class="small">(${val}/100)</span></div>
          </div>
          <div class="bar"><i class="${g.color}" style="width:${val}%"></i></div>
        </div>`;
    }).join('');
  }

  function renderGoals() {
    const el = $('goalsList');
    if (!el) return;
    const goals = global.OAAStore.db.goals;
    if (!goals.length) {
      el.innerHTML = '<div class="empty">No active goals. Add one specific, controllable behaviour.</div>';
      return;
    }
    el.innerHTML = goals.map(g => `
      <div class="sub-row">
        <div class="sub-row-head">
          <strong>${esc(g.domain)}</strong>
          <span class="badge ${g.done ? 'green' : 'blue'}">${g.done ? 'Completed' : 'Active'}</span>
        </div>
        <p class="small" style="margin-top:4px">${esc(g.text)} · ${esc(g.freq)}</p>
        <div class="actions" style="margin-top:8px">
          <button class="btn sm" onclick="OAAApp.toggleGoal(${g.id})">${g.done ? 'Reopen' : 'Mark complete'}</button>
        </div>
      </div>`).join('');
  }

  function renderArchive() {
    const el = $('archiveList');
    if (!el) return;
    const store = global.OAAStore;
    const v = x => x ?? '—';
    const arr = [
      ...store.db.assessments.map(x => {
        const ov = global.OAAGrade.computeOverallOriginal(x.scores);
        const gr = ov !== null ? `Grade ${global.OAAGrade.getGrade(ov).grade} (${ov}/100) · ` : '';
        return {
          d: x.date,
          t: x.legacy ? 'Self-report (legacy v2 format)' : 'Self-report baseline',
          v: gr + x.scores.map((s, i) => t('sub_short_' + i) + ': ' + (s ?? '—')).join(' · ')
        };
      }),
      ...store.db.daily.map(x => ({
        d: x.date,
        t: 'Daily record',
        v: `${v(x.minutes)} study min · ${v(x.tasks)}/5 tasks · ${v(x.sleep)} h sleep`
      })),
      ...store.db.labs.map(x => ({
        d: x.date,
        t: x.type,
        v: x.score
      })),
      ...(store.db.advancedAssessments || []).map(x => ({
        d: x.date,
        t: (x.kind === 'cognitive' ? 'Objective Cognitive Suite' : 'Psychological Reflection') + (x.practiceOnly ? ' (Practice)' : ''),
        v: `${x.category} · ${x.correct}/${x.total} (${x.score}%) · Peak Tier ${x.difficulty}`
      }))
    ].sort((a, b) => store.ts(b.d) - store.ts(a.d));

    el.innerHTML = arr.length
      ? arr.map(x => `<div class="log-row"><div><strong>${esc(x.t)}</strong><div class="small">${esc(x.v)}</div></div><span class="small mono">${esc(store.fmtDate(x.d))}</span></div>`).join('')
      : '<div class="empty">No saved records yet.</div>';
  }

  function bindRadarClicks() {
    const r = $('oaaRadar');
    if (!r || r._bound) return;
    r._bound = true;
    r.addEventListener('click', e => {
      const target = e.target.closest('[data-i]');
      if (!target) return;
      const last = lastValidAssessment();
      pickRadar(+target.dataset.i, last ? last.scores : null);
    });
  }

  global.OAADash = {
    renderScoringHub,
    renderGoals,
    renderArchive,
    bindRadarClicks
  };
})(window);
