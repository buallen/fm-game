/* ===========================================================================
 * FM — Retro SEGA 16-bit Football Manager
 * i18n.js  (load #2, right after contract, before db-*)  —  mount: FM.i18n
 *
 * The i18n ENGINE for UI static text ONLY. It owns t/setLang/toggle/extend and
 * the language init; the FULL dictionary is owned by ui.js, which calls
 * FM.i18n.extend(en, zh) at its own load time. This module pre-seeds only the
 * LANGS list and the disclaimer.data key (from FM.DISCLAIMER).
 *
 * Translates UI chrome (nav, buttons, titles, labels, system messages,
 * disclaimers). It MUST NOT translate dynamic content — player names, club
 * names, nationalities, news bodies — those stay in their source language.
 *
 * IRON RULE honoured: the IIFE body below runs at load time and NEVER calls
 * another FM.* module function. It only:
 *   - reads FM.DEFAULT_LANG / FM.LANGS / FM.DISCLAIMER (constants on contract)
 *   - reads FM.state.settings.lang (a plain data read, the blank state already
 *     exists from contract §12)
 *   - seeds its own private dict object
 * setLang touches FM.state / FM.bus only at RUNTIME (inside setLang()).
 * =========================================================================== */
FM.i18n = (function () {
  'use strict';

  var LANGS = (FM.LANGS && FM.LANGS.length) ? FM.LANGS.slice() : ['en', 'zh'];
  var DEFAULT_LANG = FM.DEFAULT_LANG || 'en';

  // Private dictionary. ui.js merges its full key set in via extend() at load.
  // Pre-seed disclaimer.data from FM.DISCLAIMER (the authoritative legal text).
  var dict = { en: {}, zh: {} };
  if (FM.DISCLAIMER) {
    if (FM.DISCLAIMER.en) dict.en['disclaimer.data'] = FM.DISCLAIMER.en;
    if (FM.DISCLAIMER.zh) dict.zh['disclaimer.data'] = FM.DISCLAIMER.zh;
  }

  // Initialise active language from the (blank-but-present) state's settings,
  // falling back to the default. Pure data read — no cross-module call.
  function readSettingLang() {
    try {
      if (FM.state && FM.state.settings && FM.state.settings.lang) {
        return FM.state.settings.lang;
      }
    } catch (e) { /* ignore */ }
    return DEFAULT_LANG;
  }
  function normaliseLang(l) {
    return (LANGS.indexOf(l) >= 0) ? l : DEFAULT_LANG;
  }

  var lang = normaliseLang(readSettingLang());

  /* =========================================================================
   * t(key, vars?) — translate a key with optional {name} interpolation.
   *   dict[lang][key] -> dict.en[key] -> raw key string (never throws).
   * ========================================================================= */
  function interpolate(str, vars) {
    if (!vars) return str;
    return str.replace(/\{(\w+)\}/g, function (m, name) {
      return (vars[name] != null) ? String(vars[name]) : m;
    });
  }
  function t(key, vars) {
    if (key == null) return '';
    key = String(key);
    var byLang = dict[lang];
    var str;
    if (byLang && byLang[key] != null) str = byLang[key];
    else if (dict.en && dict.en[key] != null) str = dict.en[key]; // english fallback
    else str = key;                                               // raw key fallback
    return interpolate(str, vars);
  }

  /* =========================================================================
   * setLang(l) — set the active language, persist to settings, notify ui.
   *   RUNTIME ONLY: writes FM.state.settings.lang and emits STATE_CHANGED.
   * ========================================================================= */
  function setLang(l) {
    l = normaliseLang(l);
    lang = l;
    api.lang = l;
    try {
      if (FM.state) {
        if (!FM.state.settings) FM.state.settings = {};
        FM.state.settings.lang = l;
      }
    } catch (e) { /* ignore */ }
    try {
      if (FM.bus && FM.EVENTS && FM.EVENTS.STATE_CHANGED) {
        FM.bus.emit(FM.EVENTS.STATE_CHANGED, FM.state);
      }
    } catch (e) { /* ignore */ }
    return l;
  }

  /** Flip en<->zh. @returns {('en'|'zh')} the new lang */
  function toggle() {
    var idx = LANGS.indexOf(lang);
    var next = LANGS[(idx + 1) % LANGS.length] || DEFAULT_LANG;
    return setLang(next);
  }

  /* =========================================================================
   * extend(en, zh) — merge additional dictionary entries. ui.js calls this at
   *   its load time with its full key set. Last writer wins per key.
   * ========================================================================= */
  function extend(en, zh) {
    var k;
    if (en && typeof en === 'object') {
      for (k in en) if (Object.prototype.hasOwnProperty.call(en, k)) dict.en[k] = en[k];
    }
    if (zh && typeof zh === 'object') {
      for (k in zh) if (Object.prototype.hasOwnProperty.call(zh, k)) dict.zh[k] = zh[k];
    }
  }

  /* =========================================================================
   * sync(): refresh the active language FROM FM.state.settings.lang. Called by
   *   ui.js after a save load / world build so the UI language follows the save.
   *   Pure data read + local assignment; no emit (caller re-renders).
   * ========================================================================= */
  function sync() {
    lang = normaliseLang(readSettingLang());
    api.lang = lang;
    return lang;
  }

  var api = {
    get lang() { return lang; },
    set lang(v) { lang = normaliseLang(v); },
    dict: dict,
    LANGS: LANGS,
    t: t,
    setLang: setLang,
    toggle: toggle,
    extend: extend,
    sync: sync
  };
  return api;
})();
