/* OAA Stage 3 (Milestones 2 + 3) — Main Controller
 * Preserves 100% of Stage 2/3A Baseline Assessment, Lab Probes, Daily Record,
 * Goals, Archive, Settings, Backup/Import/Restore, and Offline PWA flow.
 * Adds scoped rendering and automatic ambient animation pausing on scroll/hidden.
 */
(function (global) {
  'use strict';

  const $ = id => document.getElementById(id);

  // Exact preserved 8-subdomain baseline protocol (24 Likert items)
  const BASELINE_DOMAINS = [
    ['Cognitive reasoning', 'I break unfamiliar problems into smaller steps.', 'I check whether evidence supports my conclusions.', 'I can explain the logic behind an answer.'],
    ['Memory & learning', 'I revisit information over spaced intervals.', 'I can recall key ideas without looking at notes.', 'I connect new information to what I already know.'],
    ['Academic performance', 'I practise applying concepts, not only rereading them.', 'I review mistakes and identify why they happened.', 'I can explain important topics in my own words.'],
    ['Physical performance', 'I maintain a regular, age-appropriate activity routine.', 'I notice when rest and recovery are needed.', 'I can sustain physical activity suited to my current fitness.'],
    ['Emotional regulation', 'I pause before reacting when frustrated.', 'I can return to a task after a setback.', 'I can identify what is affecting my concentration.'],
    ['Social communication', 'I listen carefully before responding.', 'I communicate my ideas clearly and respectfully.', 'I contribute reliably when working with others.'],
    ['Strategic thinking', 'I identify the most important task before starting.', 'I consider likely consequences before deciding.', 'I adjust plans when new information appears.'],
    ['Execution & discipline', 'I start planned tasks without excessive delay.', 'I protect focused time from avoidable distractions.', 'I review whether I completed what I planned.']
  ];
  const MEM_WORDS = ['LANTERN', 'ORBIT', 'COPPER', 'MEADOW', 'VELVET', 'COMET'];

  let activePage = 'dash';
  let activeDashSub = 'scoring';
  let activeAssessSub = 'baseline';
  let answers = {};
  let memInterval = null;
  let memLeft = 20;
  let dateTouched = false;
  let swReg = null;
  let deferredPrompt = null;
  let offline = 'checking';
  let persisted = null;
  let toastT = null;
  let scrollPauseT = null;

  function t(k, v) { return global.OAAI18n.t(k, v); }
  function esc(s) { return global.OAAStore.esc(s); }

  function toast(msg, label, fn) {
    const el = $('toast');
    if (!el) return;
    el.innerHTML = '<span>' + esc(msg) + '</span>' + (label ? '<button class="btn sm primary">' + esc(label) + '</button>' : '');
    if (label) {
      el.querySelector('button').onclick = () => { el.classList.add('hide'); fn(); };
    }
    el.classList.remove('hide');
    clearTimeout(toastT);
    if (!label) toastT = setTimeout(() => el.classList.add('hide'), 4800);
  }
  global.OAAToast = toast;

  function showBanner(msg) {
    const b = $('banner');
    if (!b || !msg) return;
    b.textContent = msg;
    b.classList.remove('hide');
  }

  /* ---------- Scoped Navigation & Sub-tabs ---------- */
  function go(pageId) {
    activePage = pageId;
    document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === 'p-' + pageId));
    document.querySelectorAll('.dnav button, .bnav button').forEach(b => b.classList.toggle('active', b.dataset.page === pageId));
    renderActiveView();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function setAssessSub(subId) {
    activeAssessSub = subId;
    document.querySelectorAll('#assessSubtabs button').forEach(b => b.classList.toggle('active', b.dataset.sub === subId));
    document.querySelectorAll('#p-assess .subpanel').forEach(p => p.classList.toggle('active', p.id === 'asub-' + subId));
    renderActiveView();
  }

  function setDashSub(subId) {
    activeDashSub = subId;
    document.querySelectorAll('#dashSubtabs button').forEach(b => b.classList.toggle('active', b.dataset.sub === subId));
    document.querySelectorAll('#p-dash .subpanel').forEach(p => p.classList.toggle('active', p.id === 'sub-' + subId));
    renderActiveView();
  }

  function renderActiveView() {
    if (activePage === 'dash') {
      if (activeDashSub === 'scoring') global.OAADash.renderScoringHub();
      else if (activeDashSub === 'goals') global.OAADash.renderGoals();
      else if (activeDashSub === 'archive') global.OAADash.renderArchive();
    } else if (activePage === 'assess') {
      if (activeAssessSub === 'cog' && global.OAAAssess) global.OAAAssess.renderPanel('cognitive');
      else if (activeAssessSub === 'psy' && global.OAAAssess) global.OAAAssess.renderPanel('psychological');
    } else if (activePage === 'settings') {
      renderProfileSettings();
      renderStatus();
    }
  }

  /* ---------- Chrome Sync (Theme Toggle, Name, Language) ---------- */
  function syncChrome() {
    const store = global.OAAStore;
    global.OAAI18n.apply();

    const namePill = $('topUserName');
    if (namePill) namePill.textContent = (store.profile && store.profile.name) ? store.profile.name : t('pc_default');

    const thLabel = $('topThemeLabel');
    if (thLabel) thLabel.textContent = store.cur.theme === 'obsidian' ? t('th_obsidian_short') : t('th_clarity_short');

    renderActiveView();
  }

  function quickToggleTheme() {
    const cur = global.OAAStore.cur.theme;
    global.OAAStore.chooseTheme(cur === 'obsidian' ? 'clarity' : 'obsidian');
  }

  function onThemeChange() {
    syncChrome();
    if (activePage === 'settings') renderProfileSettings();
  }

  function onLangChange() {
    syncChrome();
    if (activePage === 'settings') renderProfileSettings();
  }

  /* ---------- Preserved 24-Item Baseline Assessment (Exact Original Formula) ---------- */
  function buildQuestions() {
    const el = $('questions');
    if (!el) return;
    let k = 0;
    el.innerHTML = BASELINE_DOMAINS.map((d, i) => `
      <div class="question">
        <div class="kicker">${String(i + 1).padStart(2, '0')} · ${esc(t('sub_' + i))}</div>
        ${d.slice(1).map(q => {
          const id = 'q' + k++;
          return `
            <strong>${esc(q)}</strong>
            <div class="choices">${[1, 2, 3, 4, 5].map(v => `
              <label>
                <input type="radio" name="${id}" value="${v}" onchange="OAAApp.answer('${id}',${v})">
                <span>${v}</span>
              </label>`).join('')}
            </div>
            <div class="small" style="margin-top:6px">1 = Almost never · 5 = Almost always</div>`;
        }).join('')}
      </div>`).join('');
  }

  function updateAssessProgress() {
    const n = Object.keys(answers).length;
    if ($('acount')) $('acount').textContent = n + ' / 24 answered';
    if ($('aprog')) $('aprog').style.width = (n / 24 * 100) + '%';
    if ($('saveAssess')) $('saveAssess').disabled = n !== 24;
    const d = $('draftNote');
    if (d) {
      if (n > 0 && n < 24) {
        d.textContent = 'Draft saved automatically. You can close OAA and continue later.';
        d.classList.remove('hide');
      } else {
        d.classList.add('hide');
      }
    }
  }

  function answer(id, v) {
    const store = global.OAAStore;
    answers[id] = v;
    store.sSet(store.KEYS.DRAFT_KEY, JSON.stringify({ answers, savedAt: Date.now() }));
    updateAssessProgress();
  }

  function loadDraft() {
    const store = global.OAAStore;
    const raw = store.sGet(store.KEYS.DRAFT_KEY);
    if (!raw) { updateAssessProgress(); return; }
    try {
      const d = JSON.parse(raw);
      Object.entries(d.answers || {}).forEach(([k, v]) => {
        if (/^q([0-9]|1[0-9]|2[0-3])$/.test(k) && [1, 2, 3, 4, 5].includes(v)) {
          answers[k] = v;
          const el = document.querySelector(`input[name="${k}"][value="${v}"]`);
          if (el) el.checked = true;
        }
      });
    } catch (e) {
      store.sDel(store.KEYS.DRAFT_KEY);
    }
    updateAssessProgress();
    if (Object.keys(answers).length) {
      toast(`Unfinished baseline restored (${Object.keys(answers).length}/24).`);
    }
  }

  function discardDraft() {
    if (!Object.keys(answers).length) return;
    if (!confirm('Discard your unfinished baseline answers?')) return;
    answers = {};
    global.OAAStore.sDel(global.OAAStore.KEYS.DRAFT_KEY);
    buildQuestions();
    updateAssessProgress();
  }

  function saveAssessment() {
    if (Object.keys(answers).length !== 24) return;
    const store = global.OAAStore;
    // EXACT preserved Stage 2/3A formula via OAAGrade.computeSubdomainOriginal
    const scores = BASELINE_DOMAINS.map((_, i) =>
      global.OAAGrade.computeSubdomainOriginal(
        answers['q' + (i * 3)],
        answers['q' + (i * 3 + 1)],
        answers['q' + (i * 3 + 2)]
      )
    );
    store.db.assessments.unshift({ date: new Date().toISOString(), scores, source: 'self-report' });
    store.save();
    answers = {};
    store.sDel(store.KEYS.DRAFT_KEY);
    buildQuestions();
    updateAssessProgress();
    activeDashSub = 'scoring';
    setDashSub('scoring');
    go('dash');
    const ov = global.OAAGrade.computeOverallOriginal(scores);
    const gr = global.OAAGrade.getGrade(ov).grade;
    toast(`Baseline saved — OAA Grade ${gr} (${ov}/100).`);
  }

  /* ---------- Preserved Intelligence Lab Probes ---------- */
  function initLab() {
    const setChoices = (id, opts) => {
      const el = $(id);
      if (!el) return;
      el.innerHTML = opts.map((o, i) => `<label class="opt"><input type="radio" name="${id}" value="${i}"><span>${esc(o)}</span></label>`).join('');
    };
    setChoices('patternOpts', ['36', '40', '42', '44']);
    setChoices('decisionOpts', [
      'Start the easiest task immediately, regardless of importance.',
      'Spend 10 minutes defining deadlines and task value, then schedule the 90 minutes around the highest-impact urgent task.',
      'Ignore the urgent tasks and focus only on the long-term goal.',
      'Switch between all three tasks every few minutes.'
    ]);
  }

  function recordLab(type, score, el, text) {
    const store = global.OAAStore;
    const today = store.localISO();
    const prev = store.db.labs.find(x => x.type === type && x.day === today);
    el.classList.remove('hide');
    if (prev) {
      el.textContent = `${text} Practice only: today's first attempt (${prev.score}) is the one recorded.`;
      return;
    }
    store.db.labs.unshift({ date: new Date().toISOString(), day: today, type, score });
    store.save();
    el.textContent = `${text} Recorded as today's attempt.`;
  }

  function lockGroup(name, btnId) {
    document.querySelectorAll(`input[name="${name}"]`).forEach(i => { i.disabled = true; });
    if ($(btnId)) $(btnId).disabled = true;
  }

  function checkPattern() {
    const v = document.querySelector('input[name="patternOpts"]:checked');
    if (!v) { toast('Choose an answer first.'); return; }
    const ok = +v.value === 2;
    lockGroup('patternOpts', 'patternBtn');
    recordLab('Pattern reasoning', ok ? '1/1' : '0/1', $('patternResult'), ok ? 'Correct.' : 'Not quite: the differences are +4, +6, +8, +10, then +12.');
  }

  function startMemory() {
    $('hideWords').disabled = true;
    $('memoryWords').textContent = MEM_WORDS.join(' · ');
    memLeft = 20;
    $('memTimer').textContent = memLeft + ' seconds remaining';
    clearInterval(memInterval);
    memInterval = setInterval(() => {
      memLeft--;
      $('memTimer').textContent = memLeft + ' seconds remaining';
      if (memLeft <= 0) hideMemory();
    }, 1000);
  }

  function hideMemory() {
    clearInterval(memInterval);
    $('memoryWords').textContent = 'Words hidden. Recall them below.';
    $('hideWords').classList.add('hide');
    $('recallArea').classList.remove('hide');
    $('memTimer').textContent = 'Recall now';
  }

  function scoreMemory() {
    const raw = $('recallInput').value.trim();
    if (!raw) { toast('Type the words you remember first.'); return; }
    const input = raw.toUpperCase().split(/[,\s]+/).filter(Boolean);
    const found = [...new Set(input.filter(x => MEM_WORDS.includes(x)))];
    $('scoreMemBtn').disabled = true;
    $('memReset').classList.remove('hide');
    recordLab('Memory recall', found.length + '/6', $('memoryResult'), found.length + '/6 words recalled' + (found.length ? ' (' + found.join(', ') + ').' : '.'));
  }

  function resetMemory() {
    clearInterval(memInterval);
    $('memoryWords').textContent = 'Press start. The words appear for 20 seconds.';
    $('hideWords').disabled = false;
    $('hideWords').classList.remove('hide');
    $('recallArea').classList.add('hide');
    $('recallInput').value = '';
    $('scoreMemBtn').disabled = false;
    $('memoryResult').classList.add('hide');
    $('memReset').classList.add('hide');
    $('memTimer').textContent = 'Ready';
  }

  function scoreDecision() {
    const v = document.querySelector('input[name="decisionOpts"]:checked');
    if (!v) { toast('Choose an option first.'); return; }
    const ok = +v.value === 1;
    lockGroup('decisionOpts', 'decisionBtn');
    recordLab('Decision simulation', ok ? 'Process-aligned' : 'Review recommended', $('decisionResult'),
      ok ? 'Strong process choice: clarify constraints, prioritise by urgency and impact, then allocate time.'
         : 'Review: an effective decision first clarifies deadlines, impact and available time, then creates a realistic sequence.');
  }

  /* ---------- Preserved Daily Operating Record ---------- */
  function loadDaily() {
    const store = global.OAAStore;
    const d = $('logDate').value;
    const r = store.db.daily.find(x => x.date === d);
    $('studyMin').value = r && r.minutes != null ? r.minutes : '';
    $('tasksDone').value = r && r.tasks != null ? r.tasks : '';
    $('sleepHours').value = r && r.sleep != null ? r.sleep : '';
    $('win').value = r ? r.win : '';
    $('obstacle').value = r ? r.obstacle : '';
    $('saveDailyBtn').textContent = r ? 'Update record for ' + store.fmtDate(d) : 'Save daily record';
    $('dailyMsg').classList.add('hide');
  }

  function dateChanged() { dateTouched = true; loadDaily(); }

  function numField(id, a, b, isInt) {
    const s = $(id).value.trim();
    if (s === '') return { v: null };
    const n = Number(s);
    if (!Number.isFinite(n) || n < a || n > b || (isInt && !Number.isInteger(n))) return { err: 1 };
    return { v: n };
  }

  function saveDaily() {
    const store = global.OAAStore;
    const date = $('logDate').value || store.localISO();
    if (!/^\d{4}-\d\d-\d\d$/.test(date)) { toast('Choose a valid date.'); return; }
    if (date > store.localISO()) { toast('Daily records cannot be dated in the future.'); return; }
    const a = numField('studyMin', 0, 1440, true);
    const b = numField('tasksDone', 0, 5, true);
    const c = numField('sleepHours', 0, 24, false);
    if (a.err || b.err || c.err) {
      toast('Check your numbers: study 0–1440 whole minutes, tasks 0–5 whole number, sleep 0–24 hours.');
      return;
    }
    const win = $('win').value.trim();
    const obstacle = $('obstacle').value.trim();
    if (a.v == null && b.v == null && c.v == null && !win && !obstacle) {
      toast('Fill in at least one field.');
      return;
    }
    const rec = { id: Date.now(), date, minutes: a.v, tasks: b.v, sleep: c.v, win, obstacle };
    const i = store.db.daily.findIndex(x => x.date === date);
    const upd = i >= 0;
    if (upd) { rec.id = store.db.daily[i].id; store.db.daily[i] = rec; }
    else store.db.daily.unshift(rec);
    store.save();
    loadDaily();
    const m = $('dailyMsg');
    m.textContent = upd ? 'Record for this date updated.' : 'Daily record saved.';
    m.classList.remove('hide');
  }

  /* ---------- Goals ---------- */
  function addGoal() {
    const store = global.OAAStore;
    const txt = $('goalText').value.trim();
    if (!txt) { toast('Write a specific behaviour to practise.'); return; }
    store.db.goals.unshift({
      id: Date.now(),
      domain: $('goalDomain').value,
      text: txt,
      freq: $('goalFreq').value,
      created: new Date().toISOString(),
      done: false
    });
    $('goalText').value = '';
    store.save();
    global.OAADash.renderGoals();
    toast('Development goal added.');
  }

  function toggleGoal(id) {
    const store = global.OAAStore;
    const g = store.db.goals.find(x => x.id === id);
    if (g) g.done = !g.done;
    store.save();
    global.OAADash.renderGoals();
  }

  /* ---------- Settings: Profile, Themes, Backup/Import/Restore/Reset ---------- */
  function renderProfileSettings() {
    const el = $('profileCard');
    if (!el) return;
    const store = global.OAAStore;
    const nm = $('pfName') ? $('pfName').value : (store.profile ? store.profile.name : '');
    const ag = $('pfAge') ? $('pfAge').value : (store.profile && store.profile.age != null ? store.profile.age : '');
    const curLang = store.cur.lang;
    const curTheme = store.cur.theme;

    el.innerHTML = `
      <div class="kicker">${esc(t('set_profile_k'))}</div>
      <h3>${esc(t('set_profile_h'))}</h3>
      <div class="grid">
        <div class="s6 field">
          <label for="pfName">${esc(t('lbl_name'))}</label>
          <input id="pfName" maxlength="40" autocomplete="off" value="${esc(nm)}">
        </div>
        <div class="s6 field">
          <label for="pfAge">${esc(t('lbl_age'))}</label>
          <input id="pfAge" type="text" inputmode="numeric" maxlength="3" autocomplete="off" value="${esc(ag)}">
        </div>
      </div>
      <div class="err" id="pfErr" role="alert"></div>
      <div class="field">
        <label>${esc(t('set_lang'))}</label>
        <div class="seg">
          <button type="button" class="btn" data-lang-opt="en" aria-pressed="${curLang === 'en'}" onclick="OAAStore.chooseLang('en')">English</button>
          <button type="button" class="btn" data-lang-opt="bn" aria-pressed="${curLang === 'bn'}" onclick="OAAStore.chooseLang('bn')">বাংলা</button>
        </div>
      </div>
      <div class="field">
        <label>${esc(t('set_theme'))}</label>
        <div class="tcards">
          <button type="button" class="tcard" data-theme-opt="obsidian" aria-pressed="${curTheme === 'obsidian'}" onclick="OAAStore.chooseTheme('obsidian')">
            <span class="tp tp-obsidian"></span>
            <b>${esc(t('th_obsidian'))}</b>
            <small>${esc(t('th_obsidian_d'))}</small>
          </button>
          <button type="button" class="tcard" data-theme-opt="clarity" aria-pressed="${curTheme === 'clarity'}" onclick="OAAStore.chooseTheme('clarity')">
            <span class="tp tp-clarity"></span>
            <b>${esc(t('th_clarity'))}</b>
            <small>${esc(t('th_clarity_d'))}</small>
          </button>
        </div>
      </div>
      <div class="actions">
        <button type="button" class="btn primary" onclick="OAAApp.saveProfileForm()">${esc(t('set_save'))}</button>
        <button type="button" class="btn" onclick="OAAApp.replayOnboarding()">${esc(t('set_reset_onb'))}</button>
      </div>
      <p class="small" style="margin-top:12px">${esc(t('set_privacy'))}</p>`;
  }

  function saveProfileForm() {
    const store = global.OAAStore;
    const nm = store.validName($('pfName').value);
    const ag = store.validAge($('pfAge').value);
    const er = $('pfErr');
    if (!nm || ag === null) {
      er.textContent = !nm ? t('err_name') : t('err_age');
      return;
    }
    er.textContent = '';
    const ok = store.setProfile({
      ...(store.profile || { createdAt: new Date().toISOString() }),
      name: nm,
      age: ag,
      lang: store.cur.lang,
      theme: store.cur.theme,
      onboarded: true
    });
    syncChrome();
    toast(ok ? t('set_saved') : t('set_save_fail'));
  }

  function replayOnboarding() {
    if (!confirm(t('set_reset_confirm'))) return;
    const store = global.OAAStore;
    if (store.profile) {
      store.profile.onboarded = false;
      store.sSet(store.KEYS.PROFILE_KEY, JSON.stringify(store.profile));
    }
    global.OAAOnb.start({
      step: 1,
      name: store.profile ? store.profile.name : '',
      age: store.profile && store.profile.age != null ? store.profile.age : '',
      lang: store.cur.lang,
      theme: store.cur.theme
    });
  }

  function dl(name, text) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function exportData() {
    const store = global.OAAStore;
    dl('oaa-backup-' + store.localISO() + '.json', JSON.stringify(store.exportPayload(), null, 2));
    toast('JSON backup downloaded.');
  }

  function exportRaw() {
    const store = global.OAAStore;
    const r = store.sGet(store.KEYS.BAD_KEY);
    if (r) dl('oaa-unreadable-copy.json', r);
  }

  function importData(e) {
    const store = global.OAAStore;
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > 5242880) { toast('File too large to be an OAA backup.'); return; }
    const reader = new FileReader();
    reader.onerror = () => toast('Could not read that file.');
    reader.onload = () => {
      let x;
      try { x = JSON.parse(reader.result); } catch (err) { toast('That file is not valid JSON.'); return; }
      const check = store.validateImport(x);
      if (!check.ok) { toast(check.error); return; }
      if (store.locked) { toast('Importing is disabled: stored data is from a newer version.'); return; }

      const res = check.res;
      const msg = 'Import this backup' + (x.exportedAt ? ' (made ' + store.fmtDate(x.exportedAt) + ')' : '') + '?\n\n' +
        'Backup contains: ' + store.counts(res.db) + '\nCurrently stored: ' + store.counts(store.db) +
        '\n\nThis REPLACES your current records.' + (store.hasData() ? ' A restore point is saved first.' : '') +
        (res.dropped ? '\n\n' + res.dropped + ' invalid item(s) will be skipped.' : '');
      if (!confirm(msg)) return;
      if (!store.takeSnapshot() && !confirm('A restore point could not be saved (storage full). Continue anyway?')) return;

      const old = store.db;
      store.db = res.db;
      if (!store.save()) {
        store.db = old;
        renderActiveView();
        toast('Import cancelled: could not write to storage. Your data is unchanged.');
        return;
      }
      store.sDel(store.KEYS.DRAFT_KEY);
      answers = {};
      buildQuestions();
      updateAssessProgress();
      loadDaily();
      if (x.profile) store.adoptProfile(x.profile);
      syncChrome();
      toast('Backup imported.' + (store.hasData(old) ? ' Undo anytime with "Restore previous data".' : ''));
    };
    reader.readAsText(f);
  }

  function restoreSnapshot() {
    const store = global.OAAStore;
    let s;
    try { s = JSON.parse(store.sGet(store.KEYS.SNAP_KEY)); } catch (e) {}
    if (!s || !s.db) { toast('No restore point available.'); return; }
    if (store.locked) { toast('Restoring is disabled: stored data is from a newer version.'); return; }
    const res = store.migrate(s.db, store.isNum(s.db.schemaVersion) ? s.db.schemaVersion : 2);
    if (!confirm('Restore the data saved on ' + new Date(s.takenAt).toLocaleString() + '?\n\nRestore point: ' + store.counts(res.db) + '\nCurrent: ' + store.counts(store.db) + '\n\nYour current data becomes the new restore point.')) return;
    const old = store.db;
    store.db = res.db;
    if (!store.save()) { store.db = old; return; }
    if (store.hasData(old)) store.sSet(store.KEYS.SNAP_KEY, JSON.stringify({ takenAt: Date.now(), db: old }));
    else store.sDel(store.KEYS.SNAP_KEY);
    loadDaily();
    syncChrome();
    toast('Previous data restored.');
  }

  function deleteSnapshot() {
    const store = global.OAAStore;
    if (!store.sGet(store.KEYS.SNAP_KEY)) { toast('No restore point to delete.'); return; }
    if (confirm('Permanently delete the restore point? This cannot be undone.')) {
      store.sDel(store.KEYS.SNAP_KEY);
      renderStatus();
      toast('Restore point deleted.');
    }
  }

  function resetData() {
    const store = global.OAAStore;
    if (store.locked) { toast('Erasing is disabled: stored data is from a newer version.'); return; }
    if (!store.hasData()) { toast('Nothing to erase.'); return; }
    if (!confirm('Erase ALL records (' + store.counts(store.db) + ')?\n\nA restore point is kept so you can undo.')) return;
    const tConfirm = prompt('Type ERASE to confirm.');
    if (tConfirm === null || tConfirm.trim().toUpperCase() !== 'ERASE') { toast('Erase cancelled.'); return; }
    if (!store.takeSnapshot() && !confirm('A restore point could not be saved (storage full). Erase anyway?')) return;
    store.db = store.emptyDb();
    store.save();
    store.sDel(store.KEYS.DRAFT_KEY);
    answers = {};
    buildQuestions();
    updateAssessProgress();
    loadDaily();
    syncChrome();
    toast('All records erased. Undo with "Restore previous data".');
  }

  function renderStatus() {
    const el = $('statusLines');
    if (!el) return;
    const store = global.OAAStore;
    let snap = null;
    try { snap = JSON.parse(store.sGet(store.KEYS.SNAP_KEY)); } catch (e) {}
    const hasPreV4 = store.sGet(store.KEYS.PRE_V4_KEY) !== null;
    const offTxt = offline.startsWith('ready')
      ? 'App files cached for offline use (' + offline.slice(6) + ').'
      : offline === 'checking' ? 'Checking offline cache…'
      : offline === 'unsupported' ? 'Offline mode unavailable in this browser.'
      : 'Offline mode NOT active (serve over https:// or localhost to enable).';

    el.innerHTML = [
      `App version ${store.APP_VERSION} · schema v${store.SCHEMA}`,
      `Stored: ${store.counts(store.db)}`,
      `Offline: ${esc(offTxt)}`,
      `Pre-v4 migration backup: ${hasPreV4 ? 'saved safely' : 'not needed (clean v4 start)'}`,
      `Persistent storage: ${persisted === true ? 'granted' : persisted === false ? 'not granted (export backups regularly)' : 'unknown'}`,
      `Restore point: ${snap && snap.takenAt ? new Date(snap.takenAt).toLocaleString() : 'none'}`
    ].map(x => '<div>' + x + '</div>').join('');

    if ($('restoreBtn')) $('restoreBtn').disabled = !snap;
    if ($('delSnapBtn')) $('delSnapBtn').disabled = !snap;
    if ($('rawBtn')) $('rawBtn').classList.toggle('hide', store.sGet(store.KEYS.BAD_KEY) === null);
  }

  /* ---------- PWA & Offline ---------- */
  async function checkOffline() {
    try {
      const ks = (await caches.keys()).filter(k => k.startsWith('oaa-shell-'));
      for (const k of ks) {
        const c = await caches.open(k);
        if (await c.match('./index.html') && await c.match('./manifest.webmanifest')) {
          offline = 'ready:' + k.slice(10);
          renderStatus();
          return;
        }
      }
      offline = 'none';
    } catch (e) { offline = 'none'; }
    renderStatus();
  }

  function promptUpdate() {
    toast('A new version of OAA is ready.', 'Update now', () => {
      if (swReg && swReg.waiting) swReg.waiting.postMessage('SKIP_WAITING');
    });
  }

  function initPWA() {
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persist().then(p => { persisted = p; renderStatus(); }).catch(() => {});
    }
    if (!('serviceWorker' in navigator)) { offline = 'unsupported'; renderStatus(); return; }
    const had = !!navigator.serviceWorker.controller;
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (had && !reloading) { reloading = true; location.reload(); }
    });
    navigator.serviceWorker.register('sw.js').then(reg => {
      swReg = reg;
      if (reg.waiting && navigator.serviceWorker.controller) promptUpdate();
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        if (w) w.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller) promptUpdate();
        });
      });
      return navigator.serviceWorker.ready;
    }).then(checkOffline).catch(() => { offline = 'none'; renderStatus(); });
  }

  function installApp() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.finally(() => {
      deferredPrompt = null;
      if ($('installBtn')) $('installBtn').classList.add('hide');
    });
  }

  /* ---------- Performance: Pause Decorative Ambient Animation on Scroll & Hidden ---------- */
  function initPerfHooks() {
    const bg = $('ambientBg');
    if (!bg) return;
    window.addEventListener('scroll', () => {
      bg.classList.add('paused');
      clearTimeout(scrollPauseT);
      scrollPauseT = setTimeout(() => {
        if (!document.hidden) bg.classList.remove('paused');
      }, 180);
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      bg.classList.toggle('paused', document.hidden);
      if (document.visibilityState === 'visible' && !dateTouched && $('logDate') && $('logDate').value !== global.OAAStore.localISO()) {
        $('logDate').value = global.OAAStore.localISO();
        $('logDate').max = global.OAAStore.localISO();
        loadDaily();
      }
    });
  }

  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;
    if ($('installBtn')) $('installBtn').classList.remove('hide');
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    if ($('installBtn')) $('installBtn').classList.add('hide');
    toast('OAA installed.');
  });
  window.addEventListener('storage', e => {
    if (e.key === global.OAAStore.KEYS.PROFILE_KEY) {
      global.OAAStore.loadProfile();
      syncChrome();
    }
  });

  /* ---------- Boot ---------- */
  function boot() {
    const store = global.OAAStore;
    store.loadProfile();
    store.loadDb();
    if (store.bannerMsg) showBanner(store.bannerMsg);

    buildQuestions();
    loadDraft();
    initLab();

    if ($('logDate')) {
      $('logDate').value = store.localISO();
      $('logDate').max = store.localISO();
      loadDaily();
    }

    global.OAADash.bindRadarClicks();
    syncChrome();
    initPerfHooks();
    initPWA();

    if (!(store.profile && store.profile.onboarded)) {
      global.OAAOnb.start();
    } else {
      document.documentElement.removeAttribute('data-onb');
    }
  }

  global.OAAApp = {
    go,
    setDashSub,
    setAssessSub,
    syncChrome,
    quickToggleTheme,
    onThemeChange,
    onLangChange,
    answer,
    discardDraft,
    saveAssessment,
    checkPattern,
    startMemory,
    scoreMemory,
    resetMemory,
    scoreDecision,
    dateChanged,
    saveDaily,
    addGoal,
    toggleGoal,
    saveProfileForm,
    replayOnboarding,
    exportData,
    exportRaw,
    importData,
    restoreSnapshot,
    deleteSnapshot,
    resetData,
    installApp
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
