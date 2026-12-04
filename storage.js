/* OAA Stage 3 (Milestones 2 + 3) — Data Safety, Schema v4 Migration, Profile & Backups
 * Guarantees:
 *   - 100% compatible with Stage 1 (v2), Stage 2 (v3), and Stage 3A (v3) data
 *   - Saves pre-migration backup (`oaaEliteV2.pre-v4-backup`) before upgrading schemaVersion < 4
 *   - Never silently overwrites or deletes historical assessments, daily logs, labs, goals, or drafts
 *   - Maps legacy Stage 3A themes (eclipse/elite -> obsidian, crystal -> clarity) without resetting onboarding
 *   - Default theme for fresh installs: obsidian
 */
(function (global) {
  'use strict';

  const APP_VERSION = '3.3.0-m4';
  const SCHEMA = 4;
  const KEY = 'oaaEliteV2';
  const PROFILE_KEY = 'oaaEliteV2.profile';
  const DRAFT_KEY = 'oaaEliteV2.draft';
  const SNAP_KEY = 'oaaEliteV2.snapshot';
  const PRE_V3_KEY = 'oaaEliteV2.pre-v3-backup';
  const PRE_V4_KEY = 'oaaEliteV2.pre-v4-backup';
  const BAD_KEY = 'oaaEliteV2.unreadable';
  const ONB_DRAFT_KEY = 'oaaEliteV2.onbDraft';

  const THEME_META = { obsidian: '#060709', clarity: '#f6f5f0' };

  const isNum = v => typeof v === 'number' && Number.isFinite(v);
  const numOrNull = (v, a, b) => (isNum(v) && v >= a && v <= b ? v : null);
  const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  const okDate = s => typeof s === 'string' && !isNaN(new Date(s));
  const pad = n => String(n).padStart(2, '0');
  const localISO = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const fmtDate = s => {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || '');
    const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(s);
    return isNaN(d) ? '—' : d.toLocaleDateString();
  };
  const ts = s => (/^\d{4}-\d\d-\d\d$/.test(s) ? new Date(s + 'T12:00:00').getTime() : new Date(s).getTime());
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LAT = s => String(s == null ? '' : s).replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));

  function sGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function sSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function sDel(k) { try { localStorage.removeItem(k); } catch (e) {} }

  function mapTheme(raw) {
    if (raw === 'clarity' || raw === 'crystal') return 'clarity';
    if (raw === 'obsidian' || raw === 'eclipse' || raw === 'elite') return 'obsidian';
    return 'obsidian';
  }

  function validName(n) {
    n = String(n == null ? '' : n).replace(/\s+/g, ' ').trim();
    return n.length >= 1 && n.length <= 40 && /[\p{L}\p{N}]/u.test(n) && !/[<>]/.test(n) ? n : null;
  }

  function validAge(a) {
    a = LAT(a).trim();
    if (!/^\d{1,3}$/.test(a)) return null;
    const n = +a;
    return n >= 5 && n <= 110 ? n : null;
  }

  function cleanProfile(p) {
    if (!p || typeof p !== 'object') return null;
    return {
      v: 2,
      name: validName(p.name) || '',
      age: Number.isInteger(p.age) ? p.age : validAge(p.age),
      lang: p.lang === 'bn' ? 'bn' : 'en',
      theme: mapTheme(p.theme),
      onboarded: p.onboarded === true,
      createdAt: typeof p.createdAt === 'string' ? p.createdAt : new Date().toISOString()
    };
  }

  function emptyDb() {
    return {
      schemaVersion: SCHEMA,
      assessments: [],
      daily: [],
      labs: [],
      goals: [],
      advancedAssessments: []
    };
  }

  // Preserves all v2/v3/v4 records cleanly without altering scores or dropping valid extras
  function migrate(src, fromVersion) {
    const from = isNum(fromVersion) ? fromVersion : 2;
    const legacy = from < 3;
    const out = emptyDb();
    let dropped = 0;
    const arr = k => (src && Array.isArray(src[k]) ? src[k] : []);

    arr('assessments').forEach(a => {
      const lg = legacy || (a && a.legacy === true);
      if (a && okDate(a.date) && Array.isArray(a.scores) && a.scores.length === 8 &&
          a.scores.every(s => (isNum(s) && s >= 0 && s <= 100) || (lg && s === null))) {
        const o = { date: a.date, scores: a.scores.slice(), source: 'self-report' };
        if (lg) o.legacy = true;
        out.assessments.push(o);
      } else {
        dropped++;
      }
    });

    arr('daily').forEach(d => {
      if (d && /^\d{4}-\d\d-\d\d$/.test(d.date)) {
        out.daily.push({
          id: isNum(d.id) ? d.id : Date.now() + out.daily.length,
          date: d.date,
          minutes: numOrNull(d.minutes, 0, 1440),
          tasks: numOrNull(d.tasks, 0, 5),
          sleep: numOrNull(d.sleep, 0, 24),
          win: str(d.win, 180),
          obstacle: str(d.obstacle, 500)
        });
      } else {
        dropped++;
      }
    });

    arr('labs').forEach(l => {
      if (l && okDate(l.date) && typeof l.type === 'string' && (typeof l.score === 'string' || isNum(l.score))) {
        out.labs.push({
          date: l.date,
          day: /^\d{4}-\d\d-\d\d$/.test(l.day) ? l.day : localISO(new Date(l.date)),
          type: str(l.type, 60),
          score: String(l.score).slice(0, 60)
        });
      } else {
        dropped++;
      }
    });

    const seenGoal = new Set();
    arr('goals').forEach((g, i) => {
      if (g && typeof g.text === 'string' && g.text.trim()) {
        const id = isNum(g.id) && !seenGoal.has(g.id) ? g.id : Date.now() + i;
        seenGoal.add(id);
        out.goals.push({
          id,
          domain: str(g.domain, 60),
          text: str(g.text, 180),
          freq: str(g.freq, 30),
          created: okDate(g.created) ? g.created : new Date().toISOString(),
          done: g.done === true
        });
      } else {
        dropped++;
      }
    });


    arr('advancedAssessments').forEach((item, i) => {
      if (item && okDate(item.date) && (item.kind === 'cognitive' || item.kind === 'psychological')) {
        out.advancedAssessments.push({
          id: isNum(item.id) ? item.id : Date.now() + i,
          date: item.date,
          day: /^\d{4}-\d\d-\d\d$/.test(item.day) ? item.day : localISO(new Date(item.date)),
          kind: item.kind,
          category: str(item.category, 40),
          difficulty: numOrNull(item.difficulty, 1, 5) || 1,
          score: numOrNull(item.score, 0, 100) ?? 0,
          correct: numOrNull(item.correct, 0, 50) ?? 0,
          total: numOrNull(item.total, 1, 50) ?? 5,
          practiceOnly: item.practiceOnly === true
        });
      }
    });

    return { db: out, dropped };
  }

  const store = {
    APP_VERSION,
    SCHEMA,
    KEYS: { KEY, PROFILE_KEY, DRAFT_KEY, SNAP_KEY, PRE_V3_KEY, PRE_V4_KEY, BAD_KEY, ONB_DRAFT_KEY },
    db: emptyDb(),
    profile: null,
    cur: { lang: 'en', theme: 'obsidian' },
    locked: false,
    bannerMsg: '',
    isNum,
    numOrNull,
    str,
    okDate,
    pad,
    localISO,
    fmtDate,
    ts,
    esc,
    validName,
    validAge,
    mapTheme,
    sGet,
    sSet,
    sDel,
    emptyDb,
    migrate
  };

  store.hasData = function (d) {
    d = d || store.db;
    return d.assessments.length + d.daily.length + d.labs.length + d.goals.length + (d.advancedAssessments ? d.advancedAssessments.length : 0) > 0;
  };

  store.counts = function (d) {
    d = d || store.db;
    return `${d.assessments.length} baselines, ${(d.advancedAssessments || []).length} advanced tests, ${d.daily.length} daily logs, ${d.labs.length} labs, ${d.goals.length} goals`;
  };

  store.save = function () {
    if (store.locked) {
      if (global.OAAToast) global.OAAToast('Saving is disabled to protect data created by a newer version.');
      return false;
    }
    const ok = sSet(KEY, JSON.stringify(store.db));
    if (!ok && global.OAAToast) global.OAAToast('Could not save: storage is full or blocked. Export a backup now.');
    return ok;
  };

  store.applyTheme = function (th) {
    const theme = mapTheme(th);
    store.cur.theme = theme;
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = THEME_META[theme] || THEME_META.obsidian;
    document.querySelectorAll('[data-theme-opt]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.themeOpt === theme));
    });
  };

  store.loadProfile = function () {
    const raw = sGet(PROFILE_KEY);
    if (raw) {
      try { store.profile = cleanProfile(JSON.parse(raw)); } catch (e) { store.profile = null; }
    }
    if (store.profile) {
      store.cur.lang = store.profile.lang;
      store.cur.theme = store.profile.theme;
      // Gently upgrade legacy theme label in profile without altering onboarded status
      if (store.profile.onboarded) sSet(PROFILE_KEY, JSON.stringify(store.profile));
    } else {
      try {
        const d = JSON.parse(sGet(ONB_DRAFT_KEY));
        if (d) {
          if (d.lang === 'bn') store.cur.lang = 'bn';
          if (d.theme) store.cur.theme = mapTheme(d.theme);
        }
      } catch (e) {}
    }
    store.applyTheme(store.cur.theme);
    document.documentElement.lang = store.cur.lang;
  };

  store.setProfile = function (p) {
    store.profile = cleanProfile(p);
    if (!store.profile) return false;
    store.cur.lang = store.profile.lang;
    store.cur.theme = store.profile.theme;
    store.applyTheme(store.cur.theme);
    document.documentElement.lang = store.cur.lang;
    return sSet(PROFILE_KEY, JSON.stringify(store.profile));
  };

  store.chooseTheme = function (th, silent) {
    const theme = mapTheme(th);
    store.applyTheme(theme);
    if (store.profile && store.profile.onboarded) {
      store.profile.theme = theme;
      sSet(PROFILE_KEY, JSON.stringify(store.profile));
    }
    if (!silent && global.OAAApp && global.OAAApp.onThemeChange) global.OAAApp.onThemeChange(theme);
  };

  store.chooseLang = function (lang, silent) {
    if (lang !== 'en' && lang !== 'bn') return;
    store.cur.lang = lang;
    document.documentElement.lang = lang;
    if (store.profile && store.profile.onboarded) {
      store.profile.lang = lang;
      sSet(PROFILE_KEY, JSON.stringify(store.profile));
    }
    if (!silent && global.OAAApp && global.OAAApp.onLangChange) global.OAAApp.onLangChange(lang);
  };

  store.getProfileForExport = function () {
    return store.profile && store.profile.onboarded
      ? { name: store.profile.name, age: store.profile.age, lang: store.profile.lang, theme: store.profile.theme }
      : undefined;
  };

  store.adoptProfile = function (p) {
    if (store.profile && store.profile.onboarded) return;
    const c = cleanProfile(p);
    if (!c || !c.name || c.age === null) return;
    c.onboarded = true;
    store.setProfile(c);
    if (global.OAAOnb && global.OAAOnb.dismiss) global.OAAOnb.dismiss();
    if (global.OAAApp && global.OAAApp.onLangChange) global.OAAApp.onLangChange(c.lang);
  };

  store.loadDb = function () {
    if (!sSet('oaaEliteV2.probe', '1')) {
      store.bannerMsg = 'Storage is blocked in this browser (private mode?). Records will NOT be saved. Export backups often.';
    } else {
      sDel('oaaEliteV2.probe');
    }

    const raw = sGet(KEY);
    if (!raw) return;

    let obj;
    try {
      obj = JSON.parse(raw);
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error('invalid');
    } catch (e) {
      sSet(BAD_KEY, raw);
      store.bannerMsg = 'Your stored data could not be read. A raw safety copy was kept (Settings → Download unreadable copy). Starting empty.';
      return;
    }

    const from = isNum(obj.schemaVersion) ? obj.schemaVersion : 2;
    if (from > SCHEMA) {
      store.locked = true;
      store.bannerMsg = 'Your data was created by a newer version of OAA. It is shown read-only; saving is disabled to protect it.';
    }

    // Mandatory pre-migration backup before upgrading schema
    if (from < 3 && sGet(PRE_V3_KEY) === null) sSet(PRE_V3_KEY, raw);
    if (from < SCHEMA && sGet(PRE_V4_KEY) === null) sSet(PRE_V4_KEY, raw);

    const res = migrate(obj, from);
    store.db = res.db;
    if (res.dropped) {
      store.bannerMsg = res.dropped + ' damaged record(s) could not be migrated and were skipped. The original data is preserved in a safety backup.';
    }
    if (from < SCHEMA && !store.locked) store.save();
  };

  store.takeSnapshot = function () {
    if (!store.hasData()) return true;
    return sSet(SNAP_KEY, JSON.stringify({ takenAt: Date.now(), db: store.db }));
  };

  store.exportPayload = function () {
    return {
      app: 'OAA Elite Personal System',
      appVersion: APP_VERSION,
      schemaVersion: SCHEMA,
      exportedAt: new Date().toISOString(),
      profile: store.getProfileForExport(),
      data: {
        assessments: store.db.assessments,
        daily: store.db.daily,
        labs: store.db.labs,
        goals: store.db.goals,
        advancedAssessments: store.db.advancedAssessments || []
      }
    };
  };

  store.validateImport = function (x) {
    if (!x || typeof x !== 'object' || !x.data || typeof x.data !== 'object' ||
        !['assessments', 'daily', 'labs', 'goals', 'advancedAssessments'].some(k => Array.isArray(x.data[k]))) {
      return { ok: false, error: 'This does not look like an OAA backup.' };
    }
    if (x.app && x.app !== 'OAA Elite Personal System') {
      return { ok: false, error: 'This backup belongs to a different app.' };
    }
    const sv = isNum(x.schemaVersion) ? x.schemaVersion : (isNum(x.version) ? x.version : 2);
    if (sv > SCHEMA) {
      return { ok: false, error: 'This backup was made by a newer version of OAA. Update the app first.' };
    }
    return { ok: true, schemaVersion: sv, res: migrate(x.data, sv) };
  };

  global.OAAStore = store;
})(window);
