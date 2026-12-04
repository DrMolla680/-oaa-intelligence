/* OAA Stage 3 (Milestones 2 + 3) — First-Launch Onboarding (6-step sequence)
 * Sequence: 1. Welcome -> 2. Language -> 3. Name -> 4. Age -> 5. Theme -> 6. Enter Dashboard
 * Never repeats after normal upgrade if profile.onboarded === true.
 */
(function (global) {
  'use strict';

  const $ = id => document.getElementById(id);
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let st = null;
  let root = null;

  const MARK = '<svg class="onb-mark" viewBox="0 0 110 110" aria-hidden="true"><circle class="om-outer" cx="55" cy="55" r="51"/><circle class="om-ring" cx="55" cy="55" r="46"/><text x="55" y="70" text-anchor="middle">O</text></svg>';

  function t(k, v) { return global.OAAI18n.t(k, v); }
  function esc(s) { return global.OAAStore.esc(s); }

  function saveDraft() {
    const store = global.OAAStore;
    if (!st) return;
    store.sSet(store.KEYS.ONB_DRAFT_KEY, JSON.stringify({
      step: st.step,
      name: st.name,
      age: st.age,
      lang: store.cur.lang,
      theme: store.cur.theme
    }));
  }

  function langButtonsHtml() {
    const cur = global.OAAStore.cur.lang;
    return `<div class="seg big">
      <button type="button" class="btn" data-lang-opt="en" aria-pressed="${cur === 'en'}" onclick="OAAOnb.setLang('en')">English</button>
      <button type="button" class="btn" data-lang-opt="bn" aria-pressed="${cur === 'bn'}" onclick="OAAOnb.setLang('bn')">বাংলা</button>
    </div>`;
  }

  function themeCardsHtml() {
    const cur = global.OAAStore.cur.theme;
    return `<div class="tcards">
      <button type="button" class="tcard" data-theme-opt="obsidian" aria-pressed="${cur === 'obsidian'}" onclick="OAAOnb.setTheme('obsidian')">
        <span class="tp tp-obsidian"></span>
        <b>${esc(t('th_obsidian'))}</b>
        <small>${esc(t('th_obsidian_d'))}</small>
      </button>
      <button type="button" class="tcard" data-theme-opt="clarity" aria-pressed="${cur === 'clarity'}" onclick="OAAOnb.setTheme('clarity')">
        <span class="tp tp-clarity"></span>
        <b>${esc(t('th_clarity'))}</b>
        <small>${esc(t('th_clarity_d'))}</small>
      </button>
    </div>`;
  }

  function render() {
    if (!root || !st) return;
    const store = global.OAAStore;
    const s = st.step;
    const dots = s > 0
      ? '<div class="onb-dots">' + [1, 2, 3, 4, 5].map(i => `<i class="${i === s ? 'on' : ''}"></i>`).join('') + '</div>'
      : '';
    const navRow = `<div class="actions"><button type="button" class="btn" onclick="OAAOnb.back()">${esc(t('btn_back'))}</button><button type="button" class="btn primary" style="flex:1" onclick="OAAOnb.next()">${esc(t('btn_next'))}</button></div>`;

    let body = '';
    if (s === 0) {
      // Step 1: Welcome
      body = `
        ${MARK}
        <h1 class="onb-center">${esc(t('ob_welcome_h'))}</h1>
        <p class="onb-center">${esc(t('ob_welcome_p'))}</p>
        ${store.hasData() ? `<div class="notice">${esc(t('ob_safe'))}</div>` : ''}
        <div class="onb-actions-col">
          <button type="button" class="btn primary" onclick="OAAOnb.next()">${esc(t('ob_begin'))}</button>
          <button type="button" class="onb-link" onclick="OAAOnb.restore()">${esc(t('ob_restore'))}</button>
        </div>`;
    } else if (s === 1) {
      // Step 2: Language selection
      body = `<h2>${esc(t('ob_lang_h'))}</h2><p>${esc(t('ob_lang_p'))}</p>${langButtonsHtml()}${navRow}`;
    } else if (s === 2) {
      // Step 3: Name entry
      body = `
        <div class="card">
          <h2>${esc(t('ob_name_h'))}</h2>
          <p>${esc(t('ob_name_p'))}</p>
          <div class="field">
            <label for="obName">${esc(t('lbl_name'))}</label>
            <input id="obName" maxlength="40" autocomplete="off" value="${esc(st.name)}">
            <div class="err" id="obNameErr" role="alert"></div>
          </div>
        </div>
        ${navRow}`;
    } else if (s === 3) {
      // Step 4: Age entry
      body = `
        <div class="card">
          <h2>${esc(t('ob_age_h'))}</h2>
          <p>${esc(t('ob_age_p'))}</p>
          <div class="field">
            <label for="obAge">${esc(t('lbl_age'))}</label>
            <input id="obAge" type="text" inputmode="numeric" maxlength="3" autocomplete="off" value="${esc(st.age)}">
            <div class="err" id="obAgeErr" role="alert"></div>
          </div>
        </div>
        ${navRow}`;
    } else if (s === 4) {
      // Step 5: Theme selection (Obsidian default / Clarity)
      body = `<h2>${esc(t('ob_theme_h'))}</h2><p>${esc(t('ob_theme_p'))}</p>${themeCardsHtml()}${navRow}`;
    } else {
      // Step 6: Enter Dashboard
      body = `
        ${MARK}
        <h2 class="onb-center">${esc(t('ob_enter_h', { name: st.name }))}</h2>
        <p class="onb-center">${esc(t('ob_enter_p'))}</p>
        <div class="onb-actions-col">
          <button type="button" class="btn primary" onclick="OAAOnb.finish()">${esc(t('ob_enter_btn'))}</button>
          <button type="button" class="onb-link" onclick="OAAOnb.back()">${esc(t('btn_back'))}</button>
        </div>`;
    }

    root.innerHTML = `<div class="onb-in">${dots}<section class="onb-step">${body}</section></div>`;

    const nameIn = $('obName');
    if (nameIn) nameIn.addEventListener('input', () => { st.name = nameIn.value; saveDraft(); });
    const ageIn = $('obAge');
    if (ageIn) ageIn.addEventListener('input', () => { st.age = ageIn.value; saveDraft(); });
  }

  function stepMove(delta) {
    const store = global.OAAStore;
    if (delta > 0 && st.step === 2) {
      const n = store.validName(st.name);
      if (!n) { $('obNameErr').textContent = t('err_name'); return; }
      st.name = n;
    }
    if (delta > 0 && st.step === 3) {
      const a = store.validAge(st.age);
      if (a === null) { $('obAgeErr').textContent = t('err_age'); return; }
      st.age = String(a);
    }
    st.step = Math.max(0, Math.min(5, st.step + delta));
    saveDraft();
    render();
    window.scrollTo(0, 0);
  }

  function finish() {
    const store = global.OAAStore;
    const ok = store.setProfile({
      name: st.name,
      age: +st.age,
      lang: store.cur.lang,
      theme: store.cur.theme,
      onboarded: true,
      createdAt: store.profile && store.profile.createdAt
    });
    if (!ok && global.OAAToast) global.OAAToast(t('set_save_fail'));
    store.sDel(store.KEYS.ONB_DRAFT_KEY);
    document.documentElement.removeAttribute('data-onb');
    if (global.OAAApp) {
      global.OAAApp.syncChrome();
      global.OAAApp.go('dash');
    }
    const r = root;
    root = null;
    if (r) {
      r.classList.add('leaving');
      setTimeout(() => r.remove(), reduced ? 0 : 350);
    }
  }

  function start(pre) {
    const store = global.OAAStore;
    let d = {};
    try { d = JSON.parse(store.sGet(store.KEYS.ONB_DRAFT_KEY)) || {}; } catch (e) {}
    const src = pre || d;
    st = {
      step: Math.max(0, Math.min(4, +src.step || 0)),
      name: src.name || '',
      age: src.age == null ? '' : String(src.age)
    };
    if (src.lang) store.chooseLang(src.lang, true);
    if (src.theme) store.chooseTheme(src.theme, true);
    document.documentElement.dataset.onb = '1';
    if (root) root.remove();
    root = document.createElement('div');
    root.id = 'onb';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    document.body.appendChild(root);
    render();
  }

  function dismiss() {
    if (root) { root.remove(); root = null; }
    document.documentElement.removeAttribute('data-onb');
    global.OAAStore.sDel(global.OAAStore.KEYS.ONB_DRAFT_KEY);
  }

  global.OAAOnb = {
    start,
    dismiss,
    next: () => stepMove(1),
    back: () => stepMove(-1),
    finish,
    setLang(l) { global.OAAStore.chooseLang(l); saveDraft(); render(); },
    setTheme(th) { global.OAAStore.chooseTheme(th); saveDraft(); render(); },
    restore() { const f = $('importFile'); if (f) f.click(); }
  };
})(window);
