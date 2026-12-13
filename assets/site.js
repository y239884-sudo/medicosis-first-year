/* Medicosis first year - shared site helpers (v2: shapes, art, motion) */
(function () {
  var FY = window.FY = window.FY || {};
  var $ = FY.$ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = FY.$$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  FY.esc = function (s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  FY.store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  FY.loadJSON = function (url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(url + ' ' + r.status);
      return r.json();
    }).catch(function () { return null; });
  };

  /* ---------- engraved line art (our own drawings, same engraving feel) ---------- */
  var ART = {
    anatomy: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M23 41 41 23"/><circle cx="18" cy="46" r="6"/><circle cx="46" cy="18" r="6"/></svg>',
    histology: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><circle cx="32" cy="25" r="11"/><path d="M32 36v9M22 49h20"/><path d="M40 17l5-5"/></svg>',
    physiology: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M32 50S12 38 12 24c0-7 5-11 11-11 5 0 7 3 9 6 2-3 4-6 9-6 6 0 11 4 11 11 0 14-20 26-20 26z"/></svg>',
    biochemistry: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M25 10h14M28 10v14L17 45a5 5 0 0 0 4 7h22a5 5 0 0 0 4-7L36 24V10"/><path d="M21 41h22"/></svg>',
    embryology: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4"><circle cx="32" cy="32" r="19"/><circle cx="32" cy="32" r="8"/><circle cx="32" cy="32" r="2.2" fill="currentColor"/></svg>',
    book: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"><path d="M10 16h16a7 7 0 0 1 6 7v26a5 5 0 0 0-5-4H10z"/><path d="M54 16H38a7 7 0 0 0-6 7v26a5 5 0 0 1 5-4h17z"/></svg>',
    quiz: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><circle cx="32" cy="32" r="21"/><path d="M25 26c0-4 3-7 7-7s7 3 7 7-4 5-7 8v3"/><circle cx="32" cy="45" r="2" fill="currentColor"/></svg>',
    lab: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M25 10h14M28 10v14L17 45a5 5 0 0 0 4 7h22a5 5 0 0 0 4-7L36 24V10"/><path d="M21 41h22"/></svg>',
    hero: '<svg viewBox="0 0 200 200" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="100" cy="100" r="78" stroke-opacity=".35"/><circle cx="100" cy="100" r="58" stroke-opacity=".22"/><path d="M84 42h32M88 42v22l-18 48a10 10 0 0 0 9 14h42a10 10 0 0 0 9-14l-18-48V42"/><path d="M76 118h48" stroke-opacity=".8"/><circle cx="92" cy="128" r="4"/><circle cx="108" cy="136" r="3"/><path d="M148 60l10-10M156 74h12M42 150l-10 10M44 136H32" stroke-opacity=".6"/></svg>',
    hero2: '<svg viewBox="0 0 200 200" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"><path d="M100 168S44 132 44 92c0-18 13-31 29-31 13 0 21 8 27 18 6-10 14-18 27-18 16 0 29 13 29 31 0 40-56 76-56 76z" stroke-opacity=".55"/><path d="M20 100h26l8-16 10 32 8-16h72" stroke-opacity=".7"/></svg>'
  };
  FY.ART = ART;

  var RINGS = '<div class="rings"><svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<g fill="none" stroke="currentColor" stroke-opacity=".30" stroke-width="1">' +
    '<circle cx="318" cy="196" r="52"/><circle cx="318" cy="196" r="86"/><circle cx="318" cy="196" r="120"/><circle cx="318" cy="196" r="154"/>' +
    '<circle cx="54" cy="52" r="40"/><circle cx="54" cy="52" r="72"/></g>' +
    '<g fill="none" stroke="currentColor" stroke-opacity=".18" stroke-width="1"><path d="M0 214h400M0 134h400M0 54h400"/></g></svg></div>';
  FY.RINGS = RINGS;


  var COVER = {
    anatomy: '<svg viewBox="0 0 320 78" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#0f766e" stroke-opacity=".55" stroke-width="2"><path d="M18 58c22-30 46-44 74-44s52 14 74 44"/><path d="M30 66c20-26 40-38 62-38s42 12 62 38"/></g><g fill="#0f766e" fill-opacity=".85"><circle cx="52" cy="34" r="9"/><circle cx="72" cy="26" r="7"/><circle cx="94" cy="22" r="6"/></g><g fill="none" stroke="#1d4ed8" stroke-opacity=".45" stroke-width="2"><path d="M170 60h60M200 60v-18M182 42h36"/><circle cx="182" cy="42" r="4"/><circle cx="218" cy="42" r="4"/></g><g fill="#1d4ed8" fill-opacity=".25"><rect x="244" y="18" width="58" height="44" rx="10"/></g><path d="M252 40h42" stroke="#1d4ed8" stroke-opacity=".6" stroke-width="3"/></svg>',
    histology: '<svg viewBox="0 0 320 78" preserveAspectRatio="xMidYMid slice"><g stroke="#7c3aed" stroke-opacity=".35" fill="#7c3aed" fill-opacity=".10"><circle cx="40" cy="26" r="18"/><circle cx="76" cy="48" r="22"/><circle cx="120" cy="24" r="16"/><circle cx="156" cy="52" r="20"/><circle cx="196" cy="26" r="18"/><circle cx="236" cy="50" r="21"/><circle cx="278" cy="26" r="17"/></g><g fill="#6d28d9" fill-opacity=".65"><circle cx="40" cy="26" r="4"/><circle cx="76" cy="48" r="5"/><circle cx="120" cy="24" r="4"/><circle cx="156" cy="52" r="5"/><circle cx="196" cy="26" r="4"/><circle cx="236" cy="50" r="5"/><circle cx="278" cy="26" r="4"/></g></svg>',
    physiology: '<svg viewBox="0 0 320 78" preserveAspectRatio="xMidYMid slice"><path d="M0 52h34l10-26 12 44 12-34 10 16h30" fill="none" stroke="#e11d48" stroke-width="2.5" stroke-opacity=".75"/><path d="M196 62S166 46 166 32c0-9 7-15 15-15 6 0 10 4 13 8 3-4 7-8 13-8 8 0 15 6 15 15 0 14-30 30-30 30z" fill="#e11d48" fill-opacity=".18" stroke="#e11d48" stroke-opacity=".7" stroke-width="2"/><path d="M250 52h58" stroke="#e11d48" stroke-opacity=".3" stroke-width="2"/><circle cx="132" cy="24" r="6" fill="#e11d48" fill-opacity=".3"/></svg>',
    biochemistry: '<svg viewBox="0 0 320 78" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#0891b2" stroke-opacity=".55" stroke-width="2"><path d="M30 20l16 9v18l-16 9-16-9V29z"/><path d="M62 20l16 9v18l-16 9-16-9V29z"/><path d="M94 20l16 9v18l-16 9-16-9V29z"/><path d="M126 20l16 9v18l-16 9-16-9V29z"/></g><g fill="#0891b2" fill-opacity=".55"><circle cx="30" cy="38" r="3"/><circle cx="62" cy="38" r="3"/><circle cx="94" cy="38" r="3"/><circle cx="126" cy="38" r="3"/></g><path d="M172 66c0-24 14-44 34-44s34 20 34 44" fill="none" stroke="#0e7490" stroke-opacity=".6" stroke-width="2.5"/><path d="M172 66c0-24 14-44 34-44s34 20 34 44" fill="none" stroke="#22d3ee" stroke-opacity=".5" stroke-width="2.5" transform="translate(26 0)"/><circle cx="276" cy="26" r="10" fill="#0e7490" fill-opacity=".25"/></svg>',
    embryology: '<svg viewBox="0 0 320 78" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#ea580c" stroke-opacity=".5" stroke-width="2"><ellipse cx="70" cy="40" rx="42" ry="30"/><ellipse cx="70" cy="40" rx="26" ry="18"/></g><circle cx="70" cy="40" r="8" fill="#ea580c" fill-opacity=".55"/><g fill="none" stroke="#b45309" stroke-opacity=".45" stroke-width="2"><path d="M150 66c18-4 24-18 12-24s-30 6-24 20 34 12 40-4"/></g><g fill="#f59e0b" fill-opacity=".28"><circle cx="240" cy="30" r="14"/><circle cx="268" cy="48" r="10"/><circle cx="292" cy="26" r="7"/></g></svg>'
  };
  FY.COVER = COVER;

  function artFor(s) { return ART[s.id] || ART[s.icon] || ART.book; }

  /* ---------- motion helpers ---------- */
  FY.reveal = function (root) {
    var els = $$('.reveal:not(.in)', root || document);
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    els.forEach(function (e, i) { e.style.transitionDelay = Math.min(i * 45, 320) + 'ms'; io.observe(e); });
  };
  FY.countUp = function (el, to, suffix) {
    if (!el) return;
    var start = null, dur = 700;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + (suffix || '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  };
  FY.ripple = function (el, ev) {
    if (!el || !ev) return;
    var r = el.getBoundingClientRect(), s = Math.max(r.width, r.height);
    var sp = document.createElement('span'); sp.className = 'rip';
    sp.style.width = sp.style.height = s + 'px';
    sp.style.left = (ev.clientX - r.left - s / 2) + 'px';
    sp.style.top = (ev.clientY - r.top - s / 2) + 'px';
    el.appendChild(sp); setTimeout(function () { sp.remove(); }, 600);
  };
  FY.confetti = function () {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var box = document.createElement('div'); box.className = 'confetti';
    var cols = ['#0f766e', '#1d4ed8', '#7c3aed', '#f59e0b', '#e11d48', '#22c55e'];
    for (var i = 0; i < 46; i++) {
(function () {
  var FY = window.FY = window.FY || {};
  var $ = FY.$ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = FY.$$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  FY.esc = function (s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  FY.store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  FY.loadJSON = function (url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(url + ' ' + r.status);
      return r.json();
    }).catch(function () { return null; });
  };

  /* ---------- engraved line art (our own drawings, same engraving feel) ---------- */
  var ART = {
    anatomy: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M23 41 41 23"/><circle cx="18" cy="46" r="6"/><circle cx="46" cy="18" r="6"/></svg>',
    histology: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><circle cx="32" cy="25" r="11"/><path d="M32 36v9M22 49h20"/><path d="M40 17l5-5"/></svg>',
    physiology: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M32 50S12 38 12 24c0-7 5-11 11-11 5 0 7 3 9 6 2-3 4-6 9-6 6 0 11 4 11 11 0 14-20 26-20 26z"/></svg>',
    biochemistry: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M25 10h14M28 10v14L17 45a5 5 0 0 0 4 7h22a5 5 0 0 0 4-7L36 24V10"/><path d="M21 41h22"/></svg>',
    embryology: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4"><circle cx="32" cy="32" r="19"/><circle cx="32" cy="32" r="8"/><circle cx="32" cy="32" r="2.2" fill="currentColor"/></svg>',
    book: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"><path d="M10 16h16a7 7 0 0 1 6 7v26a5 5 0 0 0-5-4H10z"/><path d="M54 16H38a7 7 0 0 0-6 7v26a5 5 0 0 1 5-4h17z"/></svg>',
    quiz: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><circle cx="32" cy="32" r="21"/><path d="M25 26c0-4 3-7 7-7s7 3 7 7-4 5-7 8v3"/><circle cx="32" cy="45" r="2" fill="currentColor"/></svg>',
    lab: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M25 10h14M28 10v14L17 45a5 5 0 0 0 4 7h22a5 5 0 0 0 4-7L36 24V10"/><path d="M21 41h22"/></svg>',
    hero: '<svg viewBox="0 0 200 200" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="100" cy="100" r="78" stroke-opacity=".35"/><circle cx="100" cy="100" r="58" stroke-opacity=".22"/><path d="M84 42h32M88 42v22l-18 48a10 10 0 0 0 9 14h42a10 10 0 0 0 9-14l-18-48V42"/><path d="M76 118h48" stroke-opacity=".8"/><circle cx="92" cy="128" r="4"/><circle cx="108" cy="136" r="3"/><path d="M148 60l10-10M156 74h12M42 150l-10 10M44 136H32" stroke-opacity=".6"/></svg>',
    hero2: '<svg viewBox="0 0 200 200" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"><path d="M100 168S44 132 44 92c0-18 13-31 29-31 13 0 21 8 27 18 6-10 14-18 27-18 16 0 29 13 29 31 0 40-56 76-56 76z" stroke-opacity=".55"/><path d="M20 100h26l8-16 10 32 8-16h72" stroke-opacity=".7"/></svg>'
  };
  FY.ART = ART;

  var RINGS = '<div class="rings"><svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<g fill="none" stroke="currentColor" stroke-opacity=".30" stroke-width="1">' +
    '<circle cx="318" cy="196" r="52"/><circle cx="318" cy="196" r="86"/><circle cx="318" cy="196" r="120"/><circle cx="318" cy="196" r="154"/>' +
    '<circle cx="54" cy="52" r="40"/><circle cx="54" cy="52" r="72"/></g>' +
    '<g fill="none" stroke="currentColor" stroke-opacity=".18" stroke-width="1"><path d="M0 214h400M0 134h400M0 54h400"/></g></svg></div>';
  FY.RINGS = RINGS;


  var COVER = {
    anatomy: '<svg viewBox="0 0 320 78" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#0f766e" stroke-opacity=".55" stroke-width="2"><path d="M18 58c22-30 46-44 74-44s52 14 74 44"/><path d="M30 66c20-26 40-38 62-38s42 12 62 38"/></g><g fill="#0f766e" fill-opacity=".85"><circle cx="52" cy="34" r="9"/><circle cx="72" cy="26" r="7"/><circle cx="94" cy="22" r="6"/></g><g fill="none" stroke="#1d4ed8" stroke-opacity=".45" stroke-width="2"><path d="M170 60h60M200 60v-18M182 42h36"/><circle cx="182" cy="42" r="4"/><circle cx="218" cy="42" r="4"/></g><g fill="#1d4ed8" fill-opacity=".25"><rect x="244" y="18" width="58" height="44" rx="10"/></g><path d="M252 40h42" stroke="#1d4ed8" stroke-opacity=".6" stroke-width="3"/></svg>',
    histology: '<svg viewBox="0 0 320 78" preserveAspectRatio="xMidYMid slice"><g stroke="#7c3aed" stroke-opacity=".35" fill="#7c3aed" fill-opacity=".10"><circle cx="40" cy="26" r="18"/><circle cx="76" cy="48" r="22"/><circle cx="120" cy="24" r="16"/><circle cx="156" cy="52" r="20"/><circle cx="196" cy="26" r="18"/><circle cx="236" cy="50" r="21"/><circle cx="278" cy="26" r="17"/></g><g fill="#6d28d9" fill-opacity=".65"><circle cx="40" cy="26" r="4"/><circle cx="76" cy="48" r="5"/><circle cx="120" cy="24" r="4"/><circle cx="156" cy="52" r="5"/><circle cx="196" cy="26" r="4"/><circle cx="236" cy="50" r="5"/><circle cx="278" cy="26" r="4"/></g></svg>',
    physiology: '<svg viewBox="0 0 320 78" preserveAspectRatio="xMidYMid slice"><path d="M0 52h34l10-26 12 44 12-34 10 16h30" fill="none" stroke="#e11d48" stroke-width="2.5" stroke-opacity=".75"/><path d="M196 62S166 46 166 32c0-9 7-15 15-15 6 0 10 4 13 8 3-4 7-8 13-8 8 0 15 6 15 15 0 14-30 30-30 30z" fill="#e11d48" fill-opacity=".18" stroke="#e11d48" stroke-opacity=".7" stroke-width="2"/><path d="M250 52h58" stroke="#e11d48" stroke-opacity=".3" stroke-width="2"/><circle cx="132" cy="24" r="6" fill="#e11d48" fill-opacity=".3"/></svg>',
    biochemistry: '<svg viewBox="0 0 320 78" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#0891b2" stroke-opacity=".55" stroke-width="2"><path d="M30 20l16 9v18l-16 9-16-9V29z"/><path d="M62 20l16 9v18l-16 9-16-9V29z"/><path d="M94 20l16 9v18l-16 9-16-9V29z"/><path d="M126 20l16 9v18l-16 9-16-9V29z"/></g><g fill="#0891b2" fill-opacity=".55"><circle cx="30" cy="38" r="3"/><circle cx="62" cy="38" r="3"/><circle cx="94" cy="38" r="3"/><circle cx="126" cy="38" r="3"/></g><path d="M172 66c0-24 14-44 34-44s34 20 34 44" fill="none" stroke="#0e7490" stroke-opacity=".6" stroke-width="2.5"/><path d="M172 66c0-24 14-44 34-44s34 20 34 44" fill="none" stroke="#22d3ee" stroke-opacity=".5" stroke-width="2.5" transform="translate(26 0)"/><circle cx="276" cy="26" r="10" fill="#0e7490" fill-opacity=".25"/></svg>',
    embryology: '<svg viewBox="0 0 320 78" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#ea580c" stroke-opacity=".5" stroke-width="2"><ellipse cx="70" cy="40" rx="42" ry="30"/><ellipse cx="70" cy="40" rx="26" ry="18"/></g><circle cx="70" cy="40" r="8" fill="#ea580c" fill-opacity=".55"/><g fill="none" stroke="#b45309" stroke-opacity=".45" stroke-width="2"><path d="M150 66c18-4 24-18 12-24s-30 6-24 20 34 12 40-4"/></g><g fill="#f59e0b" fill-opacity=".28"><circle cx="240" cy="30" r="14"/><circle cx="268" cy="48" r="10"/><circle cx="292" cy="26" r="7"/></g></svg>'
  };
  FY.COVER = COVER;

  function artFor(s) { return ART[s.id] || ART[s.icon] || ART.book; }

  /* ---------- motion helpers ---------- */
  FY.reveal = function (root) {
    var els = $$('.reveal:not(.in)', root || document);
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    els.forEach(function (e, i) { e.style.transitionDelay = Math.min(i * 45, 320) + 'ms'; io.observe(e); });
  };
  FY.countUp = function (el, to, suffix) {
    if (!el) return;
    var start = null, dur = 700;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + (suffix || '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  };
  FY.ripple = function (el, ev) {
    if (!el || !ev) return;
    var r = el.getBoundingClientRect(), s = Math.max(r.width, r.height);
    var sp = document.createElement('span'); sp.className = 'rip';
    sp.style.width = sp.style.height = s + 'px';
    sp.style.left = (ev.clientX - r.left - s / 2) + 'px';
    sp.style.top = (ev.clientY - r.top - s / 2) + 'px';
    el.appendChild(sp); setTimeout(function () { sp.remove(); }, 600);
  };
  FY.confetti = function () {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var box = document.createElement('div'); box.className = 'confetti';
    var cols = ['#0f766e', '#1d4ed8', '#7c3aed', '#f59e0b', '#e11d48', '#22c55e'];
    for (var i = 0; i < 46; i++) {
      var p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.background = cols[i % cols.length];
      p.style.animationDuration = (1.6 + Math.random() * 1.4) + 's';
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      p.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 3600);
  };

  /* theme */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
    $$('[data-theme-label]').forEach(function (b) { b.textContent = t === 'dark' ? 'Light' : 'Dark'; });
  }
  FY.theme = function () {
    var t = FY.store.get('fy-theme', 'light');
    applyTheme(t);
    $$('[data-theme-btn]').forEach(function (b) {
      b.addEventListener('click', function () {
        t = (document.documentElement.getAttribute('data-theme') === 'dark') ? 'light' : 'dark';
        FY.store.set('fy-theme', t); applyTheme(t);
      });
    });
  };

  /* search */
  FY.search = function () {
    var inp = $('#q'); if (!inp) return;
    document.documentElement.classList.add('js');
    inp.addEventListener('input', function () {
      var v = inp.value.trim().toLowerCase(), body = document.documentElement;
      body.classList.toggle('searching', !!v);
      $$('.sec').forEach(function (s) { s.classList.toggle('nomatch', !!v && s.textContent.toLowerCase().indexOf(v) < 0); });
      if (v) { var first = $$('.sec').filter(function (s) { return !s.classList.contains('nomatch'); })[0]; if (first) first.classList.add('active'); }
    });
  };
  FY.print = function () { $$('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); }); };
  FY.sw = function () {
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  };

  /* bottom quick nav */
  FY.quickNav = function (sub) {
    if (!sub) return;
    var el = document.createElement('nav'); el.className = 'qnav2';
    var here = location.pathname.split('/').pop() || 'index.html';
    el.innerHTML = '<a href="index.html">Home</a>' +
      '<a href="' + sub.explain + '"' + (here === sub.explain ? ' class="on"' : '') + '>Lectures</a>' +
      '<a href="' + sub.questions + '"' + (here === sub.questions ? ' class="on"' : '') + '>Questions</a>';
    document.body.appendChild(el);
    var last = 0;
    window.addEventListener('scroll', function () {
      var y = window.scrollY, up = y < last - 24;
      el.classList.toggle('show', y < 140 || up);
      last = y;
    }, { passive: true });
    setTimeout(function () { el.classList.add('show'); }, 900);
    setTimeout(function () { if (window.scrollY > 140) el.classList.remove('show'); }, 2600);
  };

  FY.boot = function () {
    FY.theme(); FY.search(); FY.print(); FY.sw();
    var y = $('#yr'); if (y) y.textContent = new Date().getFullYear();
  };

  /* ---------- lecture renderer ---------- */
  var NB = { imp: 'Key points', simple: 'Simple English', egy: 'In Egyptian Arabic', mech: 'Mechanism', memo: 'Memory Aid', joke: 'A joke on the point', orig: 'Original lecture page' };
  function blockHTML(b) {
    if (!b || !b.t) return '';
    switch (b.t) {
      case 'mm': return '<div class="mmbox reveal"><div class="mmbar"><span class="mmt">Mind map</span></div><div class="mmwrap">' + (b.svg || '') + '</div></div>';
      case 'card': return '<div class="card reveal"><h3>' + FY.esc(b.title || '') + '</h3>' + (b.html || '') + '</div>';
      case 'imp': return '<div class="nb imp reveal"><span class="lb">' + NB.imp + '</span><ul>' + (b.items || []).map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul></div>';
      case 'table': return '<div class="tw reveal"><table><thead><tr>' + (b.head || []).map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + (b.rows || []).map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (i === 0 ? ' class="k"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      case 'en': return '<p class="en reveal">' + (b.html || '') + '</p>';
      case 'ar': return '<div class="ar reveal">' + (b.html || '') + '</div>';
      case 'mech': return '<div class="nb mech reveal"><span class="lb">' + NB.mech + '</span><div class="flow">' + (b.steps || []).map(function (s, i) { return '<div class="st c' + (i % 4) + '">' + s + '</div>' + (i < b.steps.length - 1 ? '<span class="arw">←</span>' : ''); }).join('') + '</div></div>';
      case 'simple': case 'egy': case 'memo': case 'joke': case 'orig':
        return '<div class="nb ' + b.t + ' reveal"><span class="lb">' + FY.esc(b.title || NB[b.t]) + '</span>' + (b.html || '') + '</div>';
      default: return '';
    }
  }
  FY.renderLectures = function (data, subject) {
    var mount = $('#lectures'), tabs = $('#tabs');
    if (!mount) return;
    var L = (data && data.lectures) || [];
    var ov = '<section class="sec active" id="overview"><div class="hero"><div class="rings"></div><div class="hero-art2">' + ART.hero2 + '</div><div class="hero-art">' + artFor(subject) + '</div>' +
      '<p class="kick">' + FY.esc((subject.sub || subject.en).toUpperCase()) + '</p><h1>' + FY.esc(subject.en) + '</h1><p class="sub">Lecture notes and questions</p>' +
      (L.length ? '<div class="chips">' + L.map(function (l) { return '<span class="chip">' + FY.esc(l.title) + '</span>'; }).join('') + '</div>' : '') +
      '<div class="badge">Yahya Ali</div><br><a class="btn" href="#lectures">' + (L.length ? 'Start studying ⬇' : 'Content coming soon') + '</a></div>' +
      '<div class="note">Tabs open one lecture at a time. Search finds any word.</div></section>';
    var html = ov;
    L.forEach(function (l, i) {
      var done = FY.store.get('fy-done-' + subject.id, []).indexOf(l.id) >= 0;
      html += '<section class="sec" id="' + FY.esc(l.id) + '" style="--ac:' + (l.color || subject.color) + '">' +
        '<div class="sh"><div class="art">' + artFor(subject) + '</div><div class="num">' + (l.n || i + 1) + '</div><div class="shtxt"><h2>' + FY.esc(l.title) + '</h2>' + (l.source ? '<p>' + FY.esc(l.source) + '</p>' : '') + '</div><span class="rule"></span></div>' +
        (l.blocks || []).map(blockHTML).join('') +
        '<label class="mem reveal"><input type="checkbox" data-done="' + FY.esc(l.id) + '"' + (done ? ' checked' : '') + '> I have memorised this section</label></section>';
    });
    if (!L.length) {
      html += '<section class="sec" id="empty"><div class="empty reveal"><div class="em">✍️</div><h3>No lectures yet</h3><p>Each ' + FY.esc(subject.en) + ' lecture will open here with a mind map, key points, a table and the original page.</p></div></section>';
    }
    mount.innerHTML = html;
    if (tabs) {
      tabs.innerHTML = '<button class="tab on" data-go="overview" style="--ac2:' + subject.color + '">🏠 Overview</button>' +
        L.map(function (l, i) { return '<button class="tab" data-go="' + FY.esc(l.id) + '" style="--ac2:' + (l.color || subject.color) + '"><span dir="auto">' + (l.n || i + 1) + '. ' + FY.esc(l.title) + '</span></button>'; }).join('');
      tabs.addEventListener('click', function (e) {
        var b = e.target.closest('[data-go]'); if (!b) return;
        $$('.tab', tabs).forEach(function (x) { x.classList.toggle('on', x === b); });
        $$('.sec').forEach(function (s) { s.classList.toggle('active', s.id === b.getAttribute('data-go')); });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        FY.reveal();
      });
    }
    $$('[data-done]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var k = 'fy-done-' + subject.id, arr = FY.store.get(k, []);
        var id = cb.getAttribute('data-done'), i = arr.indexOf(id);
        if (cb.checked && i < 0) arr.push(id); else if (!cb.checked && i >= 0) arr.splice(i, 1);
        FY.store.set(k, arr);
        if (cb.checked) FY.confetti();
      });
    });
    FY.reveal();
    FY.quickNav(subject);
  };

  /* ---------- home ---------- */
  FY.renderHome = function (cfg) {
    var mount = $('#subjects'); if (!mount) return;
    var subs = (cfg && cfg.subjects) || [];
    mount.innerHTML = subs.map(function (s) {
      return '<article class="subcard reveal" style="--ac:' + (s.color || '#0f766e') + '">' +
        '<div class="cover">' + (s.cover ? '<img src="' + s.cover + '" alt="' + FY.esc(s.en) + '" loading="lazy">' : (COVER[s.id] || COVER.anatomy)) + '</div>' +
        '<div class="top"><div class="ico">' + artFor(s) + '</div><div><h3>' + FY.esc(s.ar) + '</h3><div class="en2">' + FY.esc(s.sub || s.en) + '</div></div></div>' +
        '<div class="cnt" data-cnt="' + FY.esc(s.id) + '">…</div>' +
        '<div class="acts"><a class="prim" href="' + FY.esc(s.explain) + '">Lectures</a><a href="' + FY.esc(s.questions) + '">Questions</a></div></article>';
    }).join('');
    FY.reveal(mount);
    subs.forEach(function (s) {
      FY.loadJSON('data/' + s.id + '.json').then(function (d) {
        var cell = $('[data-cnt="' + s.id + '"]'); if (!cell) return;
        var nl = (d && d.lectures && d.lectures.length) || 0;
        var nq = (d && d.questions && d.questions.length) || 0;
        var ns = (d && d.stations && d.stations.length) || 0;
        cell.innerHTML = '<b style="font-size:15px">' + nl + '</b> lectures · <b style="font-size:15px">' + nq + '</b> questions' + (ns ? ' · <b style="font-size:15px">' + ns + '</b> practical' : '');
      });
    });
    var chips = $('#hero-chips');
    if (chips) chips.innerHTML = subs.map(function (s) { return '<a class="chip" href="' + FY.esc(s.explain) + '">' + FY.esc(s.ar) + '</a>'; }).join('');
  };

  /* hero art injection for pages that have a hero before JS data */
  document.addEventListener('DOMContentLoaded', function () {
    var h = document.querySelector('.hero');
    if (h && !h.querySelector('.hero-art')) {
      var d = document.createElement('div'); d.innerHTML = RINGS; h.insertBefore(d.firstChild, h.firstChild);
      var a = document.createElement('div'); a.className = 'hero-art'; a.innerHTML = ART.hero; h.appendChild(a);
      var b = document.createElement('div'); b.className = 'hero-art2'; b.innerHTML = ART.hero2; h.appendChild(b);
    }
  });
  document.addEventListener('DOMContentLoaded', FY.boot);
})();
