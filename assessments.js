/* OAA Stage 3 (Milestone 4) — Advanced Cognitive & Psychological Assessment Engine
 * Features:
 *   - Strict separation between Objective Cognitive Performance & Subjective Psychological Reflection
 *   - 14 categories (7 cognitive, 7 reflective) x 5 difficulty tiers (Foundation -> Elite)
 *   - Randomised question selection + adaptive difficulty stepping (+1 on correct, -1 on miss)
 *   - Detailed reasoning explanations immediately after locking each answer
 *   - Anti-inflation rule: first official attempt per (kind, category, day) counts toward accuracy & trends;
 *     same-day repeats run in Practice Mode so scores cannot be artificially inflated.
 */
(function (global) {
  'use strict';

  const $ = id => document.getElementById(id);
  const SESSION_LEN = 5;

  const state = {
    cognitive: { category: 'all', startDiff: 2, adaptive: true, session: null },
    psychological: { category: 'all', startDiff: 2, adaptive: true, session: null }
  };

  function esc(s) { return global.OAAStore.esc(s); }
  function isBn() { return global.OAAStore.cur.lang === 'bn'; }

  function catLabel(catId) {
    if (catId === 'all') return isBn() ? 'মিশ্র অ্যাডাপটিভ সেট' : 'Mixed Adaptive Set';
    const c = global.OAAAssessData.CATEGORIES.find(x => x.id === catId);
    if (!c) return catId;
    return isBn() ? c.bn : c.name;
  }

  function diffLabel(lvl) {
    const d = global.OAAAssessData.DIFFICULTIES.find(x => x.level === lvl);
    if (!d) return 'L' + lvl;
    return isBn() ? d.bn : d.name;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickNextQuestion(kind, category, targetDiff, usedIds) {
    let pool = global.OAAAssessData.QUESTIONS.filter(q =>
      q.kind === kind &&
      (category === 'all' || q.cat === category) &&
      !usedIds.has(q.id)
    );
    if (!pool.length) return null;
    // Sort by distance from targetDiff, randomising ties
    pool = shuffle(pool).sort((a, b) => Math.abs(a.diff - targetDiff) - Math.abs(b.diff - targetDiff));
    return pool[0];
  }

  function hasOfficialToday(kind, category) {
    const today = global.OAAStore.localISO();
    const list = global.OAAStore.db.advancedAssessments || [];
    return list.some(x => x.kind === kind && x.category === category && x.day === today && !x.practiceOnly);
  }

  function getStats(kind) {
    const list = (global.OAAStore.db.advancedAssessments || []).filter(x => x.kind === kind && !x.practiceOnly);
    if (!list.length) return { count: 0, avg: null, delta: null, maxDiff: 1, recent: [] };
    const avg = Math.round(list.reduce((a, b) => a + b.score, 0) / list.length);
    const maxDiff = Math.max(...list.map(x => x.difficulty || 1));
    // list is unshifted (newest first)
    const delta = list.length >= 2 ? (list[0].score - list[list.length - 1].score) : null;
    return { count: list.length, avg, delta, maxDiff, recent: list.slice(0, 6) };
  }

  function renderPanel(kind) {
    const host = $(kind === 'cognitive' ? 'cogHost' : 'psyHost');
    if (!host) return;
    const st = state[kind];
    if (st.session) {
      renderSession(kind, host);
    } else {
      renderSetup(kind, host);
    }
  }

  function renderSetup(kind, host) {
    const st = state[kind];
    const cats = global.OAAAssessData.CATEGORIES.filter(c => c.kind === kind);
    const stats = getStats(kind);
    const practiceNow = hasOfficialToday(kind, st.category);
    const isCog = kind === 'cognitive';

    const gradeHtml = (isCog && stats.avg !== null)
      ? (() => {
          const g = global.OAAGrade.getGrade(stats.avg);
          return `<span class="badge ${g.color}">${esc(g.grade)} · ${stats.avg}%</span>`;
        })()
      : (stats.avg !== null ? `<span class="badge blue">${stats.avg}%</span>` : `<span class="badge muted">—</span>`);

    const deltaTxt = stats.delta === null ? '—' : (stats.delta >= 0 ? `+${stats.delta}%` : `${stats.delta}%`);

    const catChips = [
      `<button type="button" class="chip ${st.category === 'all' ? 'active' : ''}" onclick="OAAAssess.setCategory('${kind}','all')">${esc(catLabel('all'))}</button>`,
      ...cats.map(c => `<button type="button" class="chip ${st.category === c.id ? 'active' : ''}" onclick="OAAAssess.setCategory('${kind}','${c.id}')">${esc(isBn() ? c.bn : c.name)}</button>`)
    ].join('');

    const diffChips = global.OAAAssessData.DIFFICULTIES.map(d =>
      `<button type="button" class="chip ${st.startDiff === d.level ? 'active' : ''}" onclick="OAAAssess.setDiff('${kind}',${d.level})">${d.level}. ${esc(isBn() ? d.bn : d.name)}</button>`
    ).join('');

    const recentHtml = stats.recent.length
      ? stats.recent.map(r => {
          const g = global.OAAGrade.getGrade(r.score);
          const right = isCog ? `<strong class="mono">${esc(g.grade)} · ${r.score}%</strong>` : `<strong class="mono">${r.score}%</strong>`;
          return `<div class="log-row">
            <div>
              <strong>${esc(catLabel(r.category))}</strong>
              <div class="small">Peak tier: ${esc(diffLabel(r.difficulty))} · ${r.correct}/${r.total} optimal</div>
            </div>
            <div style="text-align:right">
              ${right}
              <div class="small mono">${esc(global.OAAStore.fmtDate(r.date))}</div>
            </div>
          </div>`;
        }).join('')
      : `<div class="empty">${isCog ? 'No official cognitive sessions recorded yet.' : 'No official reflection sessions recorded yet.'}</div>`;

    host.innerHTML = `
      <div class="grid">
        <div class="card focal s7">
          <div class="kicker">${isCog ? 'Objective Cognitive Performance' : 'Subjective Reflective Tool'}</div>
          <h3>${isCog ? 'Advanced Multi-Step Cognitive Suite' : 'Psychological & Situational Reflection'}</h3>
          <p>${isCog
            ? 'Challenging multi-step reasoning across 7 objective domains and 5 difficulty tiers. Stored separately from self-report baselines and psychological reflection.'
            : 'Deeper situational judgement and reflective scenarios across 7 psychological domains. Designed for honest self-development — never clinical diagnosis.'}</p>

          ${!isCog ? `<div class="notice warn"><strong>Reflective Tool Disclaimer:</strong> This section is strictly for personal reflection and growth. It is NOT a clinical diagnosis, mental-health screening, or scientifically validated IQ test.</div>` : ''}

          <div class="field" style="margin-top:14px">
            <label>1. Select Category (${cats.length} domains or Mixed Adaptive)</label>
            <div class="tier-chips">${catChips}</div>
          </div>

          <div class="field">
            <label>2. Starting Difficulty Level</label>
            <div class="tier-chips">${diffChips}</div>
          </div>

          <div class="field">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
              <input type="checkbox" ${st.adaptive ? 'checked' : ''} onchange="OAAAssess.toggleAdaptive('${kind}',this.checked)" style="width:18px;height:18px;min-height:auto;accent-color:var(--accent)">
              <span>Adaptive Difficulty (steps up on strong answers, steps down on misses)</span>
            </label>
          </div>

          ${practiceNow
            ? `<div class="notice warn">Today's official scored attempt for <strong>${esc(catLabel(st.category))}</strong> is already recorded. Starting now runs in <strong>Practice Mode</strong> (full explanations, does not inflate scores).</div>`
            : `<div class="notice">First completed session today for <strong>${esc(catLabel(st.category))}</strong> will be recorded as your official daily attempt.</div>`}

          <div class="actions">
            <button type="button" class="btn primary" onclick="OAAAssess.startSession('${kind}')">Start ${SESSION_LEN}-Question Session →</button>
          </div>
        </div>

        <div class="card s5">
          <div class="kicker">${isCog ? 'Cognitive Telemetry' : 'Reflective Telemetry'}</div>
          <h3>${isCog ? 'Accuracy & Progression' : 'Reflection History'}</h3>
          <div class="kpi-grid">
            <div class="kpi"><b>${stats.count}</b><span>Official Sessions</span></div>
            <div class="kpi"><b>${gradeHtml}</b><span>Average</span></div>
            <div class="kpi"><b>${esc(deltaTxt)}</b><span>Trend (Latest vs First)</span></div>
            <div class="kpi"><b>${esc(diffLabel(stats.maxDiff))}</b><span>Highest Tier Reached</span></div>
          </div>
          <div style="margin-top:14px">
            <div class="kicker">Recent Official Sessions</div>
            ${recentHtml}
          </div>
        </div>
      </div>`;
  }

  function renderSession(kind, host) {
    const sess = state[kind].session;
    const isCog = kind === 'cognitive';

    if (sess.finished) {
      const pct = Math.round((sess.correct / sess.total) * 100);
      const g = global.OAAGrade.getGrade(pct);
      host.innerHTML = `
        <div class="card focal">
          <div class="kicker">${isCog ? 'Cognitive Session Complete' : 'Reflection Session Complete'}</div>
          <h2>${isCog ? `Grade ${esc(g.grade)} · ${pct}% Accuracy` : `${pct}% High-Maturity Alignment`}</h2>
          <p>${sess.correct} / ${sess.total} optimal responses · Category: ${esc(catLabel(sess.category))} · Peak Difficulty: ${esc(diffLabel(sess.peakDiff))}</p>
          <div class="notice ${sess.practiceOnly ? 'warn' : ''}">
            ${sess.practiceOnly
              ? 'Practice Mode: Today’s first official attempt was already logged, so this repeat run was NOT added to your accuracy average (anti-inflation protection).'
              : 'Official Daily Attempt Recorded cleanly in your separate ' + (isCog ? 'Objective Cognitive' : 'Subjective Reflective') + ' history.'}
          </div>
          <div class="actions">
            <button type="button" class="btn primary" onclick="OAAAssess.exitSession('${kind}')">Back to ${isCog ? 'Cognitive Suite' : 'Reflection Suite'}</button>
          </div>
        </div>`;
      return;
    }

    const q = sess.currentQ;
    const progPct = Math.round(((sess.index) / sess.total) * 100);
    const locked = sess.answered;

    const optsHtml = q.opts.map((opt, idx) => {
      let cls = 'opt';
      if (locked) {
        if (idx === q.ans) cls += ' correct';
        else if (idx === sess.selected && idx !== q.ans) cls += ' wrong';
      } else if (sess.selected === idx) {
        cls += ' selected';
      }
      return `
        <label class="${cls}" onclick="${locked ? '' : `OAAAssess.selectOpt('${kind}',${idx})`}">
          <input type="radio" name="adv_${kind}" value="${idx}" ${sess.selected === idx ? 'checked' : ''} ${locked ? 'disabled' : ''}>
          <span>${esc(opt)}</span>
        </label>`;
    }).join('');

    const feedbackHtml = locked ? `
      <div class="notice ${sess.selected === q.ans ? '' : 'warn'}" style="margin-top:14px">
        <div style="margin-bottom:5px">
          <span class="badge ${sess.selected === q.ans ? 'green' : 'amber'}">
            ${sess.selected === q.ans
              ? (isCog ? 'Correct' : 'Optimal Reflective Choice')
              : (isCog ? 'Incorrect — Review Logic' : 'Alternative Perspective to Consider')}
          </span>
        </div>
        <div><strong>Detailed Explanation:</strong> ${esc(q.exp)}</div>
      </div>` : '';

    host.innerHTML = `
      <div class="card focal">
        <div class="hub-head" style="margin-bottom:8px">
          <div>
            <div class="kicker">${esc(catLabel(q.cat))} · Tier ${q.diff}: ${esc(diffLabel(q.diff))}</div>
            <h3>Question ${sess.index + 1} of ${sess.total}</h3>
          </div>
          <span class="badge ${sess.practiceOnly ? 'amber' : 'blue'}">${sess.practiceOnly ? 'Practice Mode' : 'Official Attempt'}</span>
        </div>
        <div class="progress"><i style="width:${progPct}%"></i></div>

        <div class="question" style="margin-top:12px">
          <strong>${esc(q.q)}</strong>
          <div>${optsHtml}</div>
        </div>

        ${feedbackHtml}

        <div class="actions">
          ${!locked
            ? `<button type="button" class="btn primary" ${sess.selected === null ? 'disabled' : ''} onclick="OAAAssess.lockAnswer('${kind}')">Lock Answer</button>`
            : `<button type="button" class="btn primary" onclick="OAAAssess.nextQuestion('${kind}')">${sess.index + 1 < sess.total ? 'Next Question →' : 'Finish & View Report'}</button>`}
          <button type="button" class="btn" onclick="OAAAssess.exitSession('${kind}')">Quit Session</button>
        </div>
      </div>`;
  }

  function startSession(kind) {
    const st = state[kind];
    const usedIds = new Set();
    const firstQ = pickNextQuestion(kind, st.category, st.startDiff, usedIds);
    if (!firstQ) {
      if (global.OAAToast) global.OAAToast('No questions available for this selection.');
      return;
    }
    usedIds.add(firstQ.id);
    st.session = {
      category: st.category,
      adaptive: st.adaptive,
      curDiff: st.startDiff,
      peakDiff: firstQ.diff,
      practiceOnly: hasOfficialToday(kind, st.category),
      usedIds,
      currentQ: firstQ,
      index: 0,
      total: SESSION_LEN,
      correct: 0,
      selected: null,
      answered: false,
      finished: false
    };
    renderPanel(kind);
  }

  function selectOpt(kind, idx) {
    const sess = state[kind].session;
    if (!sess || sess.answered) return;
    sess.selected = idx;
    renderPanel(kind);
  }

  function lockAnswer(kind) {
    const sess = state[kind].session;
    if (!sess || sess.answered || sess.selected === null) return;
    sess.answered = true;
    const isCorrect = sess.selected === sess.currentQ.ans;
    if (isCorrect) sess.correct++;
    if (sess.adaptive) {
      sess.curDiff = isCorrect ? Math.min(5, sess.curDiff + 1) : Math.max(1, sess.curDiff - 1);
    }
    renderPanel(kind);
  }

  function nextQuestion(kind) {
    const sess = state[kind].session;
    if (!sess || !sess.answered) return;
    if (sess.index + 1 >= sess.total) {
      finishSession(kind);
      return;
    }
    const nextQ = pickNextQuestion(kind, sess.category, sess.curDiff, sess.usedIds);
    if (!nextQ) {
      finishSession(kind);
      return;
    }
    sess.usedIds.add(nextQ.id);
    sess.index++;
    sess.currentQ = nextQ;
    sess.peakDiff = Math.max(sess.peakDiff, nextQ.diff);
    sess.selected = null;
    sess.answered = false;
    renderPanel(kind);
  }

  function finishSession(kind) {
    const sess = state[kind].session;
    sess.finished = true;
    const score = Math.round((sess.correct / sess.total) * 100);
    const store = global.OAAStore;
    if (!Array.isArray(store.db.advancedAssessments)) store.db.advancedAssessments = [];
    store.db.advancedAssessments.unshift({
      id: Date.now(),
      date: new Date().toISOString(),
      day: store.localISO(),
      kind,
      category: sess.category,
      difficulty: sess.peakDiff,
      score,
      correct: sess.correct,
      total: sess.total,
      practiceOnly: sess.practiceOnly
    });
    store.save();
    renderPanel(kind);
  }

  function exitSession(kind) {
    state[kind].session = null;
    renderPanel(kind);
  }

  global.OAAAssess = {
    renderPanel,
    startSession,
    selectOpt,
    lockAnswer,
    nextQuestion,
    exitSession,
    setCategory(kind, cat) { state[kind].category = cat; renderPanel(kind); },
    setDiff(kind, lvl) { state[kind].startDiff = lvl; renderPanel(kind); },
    toggleAdaptive(kind, on) { state[kind].adaptive = !!on; }
  };
})(window);
