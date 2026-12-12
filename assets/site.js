/* Medicosis first year - shared site helpers */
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

  /* theme */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
    $$('[data-theme-label]').forEach(function (b) { b.textContent = t === 'dark' ? 'نهاري' : 'ليلي'; });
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

  /* top bar search: hides sections that do not match */
  FY.search = function () {
    var inp = $('#q');
    if (!inp) return;
    document.documentElement.classList.add('js');
    inp.addEventListener('input', function () {
      var v = inp.value.trim().toLowerCase();
      var body = document.documentElement;
      body.classList.toggle('searching', !!v);
      $$('.sec').forEach(function (s) {
        s.classList.toggle('nomatch', !!v && s.textContent.toLowerCase().indexOf(v) < 0);
      });
      if (v) { var first = $$('.sec').filter(function (s) { return !s.classList.contains('nomatch'); })[0]; if (first) first.classList.add('active'); }
    });
  };

  FY.print = function () {
    $$('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });
  };

  FY.sw = function () {
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  };

  FY.boot = function () {
    FY.theme(); FY.search(); FY.print(); FY.sw();
    var y = $('#yr'); if (y) y.textContent = new Date().getFullYear();
  };

  /* ---------- lecture renderer (شرح pages) ---------- */
  var NB = { imp: 'أهم النقاط', simple: 'Simple English', egy: 'بالمصري', mech: 'الميكانيزم', memo: 'Memory Aid', joke: 'نكتة على النقطة', orig: 'صفحة المحاضرة الأصلية' };
  function blockHTML(b) {
    if (!b || !b.t) return '';
    switch (b.t) {
      case 'mm': return '<div class="mmbox"><div class="mmbar"><span class="mmt">الخريطة الذهنية</span></div><div class="mmwrap">' + (b.svg || '') + '</div></div>';
      case 'card': return '<div class="card"><h3>' + FY.esc(b.title || '') + '</h3>' + (b.html || '') + '</div>';
      case 'imp': return '<div class="nb imp"><span class="lb">' + NB.imp + '</span><ul>' + (b.items || []).map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul></div>';
      case 'table': return '<div class="tw"><table><thead><tr>' + (b.head || []).map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + (b.rows || []).map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (i === 0 ? ' class="k"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      case 'en': return '<p class="en">' + (b.html || '') + '</p>';
      case 'ar': return '<div class="ar">' + (b.html || '') + '</div>';
      case 'mech': return '<div class="nb mech"><span class="lb">' + NB.mech + '</span><div class="flow">' + (b.steps || []).map(function (s, i) { return '<div class="st c' + (i % 4) + '">' + s + '</div>' + (i < b.steps.length - 1 ? '<span class="arw">←</span>' : ''); }).join('') + '</div></div>';
      case 'simple': case 'egy': case 'memo': case 'joke': case 'orig':
        return '<div class="nb ' + b.t + '"><span class="lb">' + FY.esc(b.title || NB[b.t]) + '</span>' + (b.html || '') + '</div>';
      default: return '';
    }
  }
  FY.renderLectures = function (data, subject) {
    var mount = $('#lectures'), tabs = $('#tabs');
    if (!mount) return;
    var L = (data && data.lectures) || [];
    var ov = '<section class="sec active" id="overview"><div class="hero"><p class="kick">' + FY.esc(subject.en.toUpperCase()) + ' · ' + FY.esc(subject.ar) + '</p><h1>' + FY.esc(subject.ar) + '</h1><p class="sub">شرح المحاضرات بنفس شكل صفحات المحاضرات</p>' +
      (L.length ? '<div class="chips">' + L.map(function (l) { return '<span class="chip">' + FY.esc(l.title) + '</span>'; }).join('') + '</div>' : '') +
      '<div class="badge">Yahya Ali</div><br><a class="btn" href="#lectures">' + (L.length ? 'ابدأ المذاكرة ⬇' : 'المحتوى جاي قريب') + '</a></div>' +
      '<div class="note">المذاكرة من الموبايل: التابات فوق بتفتح محاضرة واحدة في المرة، وفيه بحث فوق بيوصل لأي كلمة.</div></section>';
    var html = ov;
    L.forEach(function (l, i) {
      var done = FY.store.get('fy-done-' + subject.id, []).indexOf(l.id) >= 0;
      html += '<section class="sec" id="' + FY.esc(l.id) + '" style="--ac:' + (l.color || subject.color) + '">' +
        '<div class="sh"><div class="num">' + (l.n || i + 1) + '</div><div><h2>' + FY.esc(l.title) + '</h2>' + (l.source ? '<p>' + FY.esc(l.source) + '</p>' : '') + '</div></div>' +
        (l.blocks || []).map(blockHTML).join('') +
        '<label class="mem"><input type="checkbox" data-done="' + FY.esc(l.id) + '"' + (done ? ' checked' : '') + '> حفظت القسم ده</label></section>';
    });
    if (!L.length) {
      html += '<section class="sec" id="empty"><div class="empty"><div class="em">✍️</div><h3>المحتوى لسه بيتجهز</h3><p>أول ما محاضرات ' + FY.esc(subject.ar) + ' تنزل هتلاقيها هنا بنفس الشكل:</p><ul><li>خريطة ذهنية ملوّنة لكل محاضرة</li><li>أهم النقاط والشرح بجداول وكروت مقارنة</li><li>Simple English وبالمصري مع مثال من الحياة</li><li>الميكانيزم بالخطوات و Memory Aid</li><li>صفحة المحاضرة الأصلية في بلوك مقفول</li></ul><p>الصفحة دي بتتقري من ملف بيانات واحد، فإضافة محاضرة جديدة مش محتاجة أي تعديل في الكود.</p></div></section>';
    }
    mount.innerHTML = html;
    if (tabs) {
      tabs.innerHTML = '<button class="tab on" data-go="overview" style="--ac2:' + subject.color + '">🏠 نظرة عامة</button>' +
        L.map(function (l, i) { return '<button class="tab" data-go="' + FY.esc(l.id) + '" style="--ac2:' + (l.color || subject.color) + '"><span dir="auto">' + (l.n || i + 1) + '. ' + FY.esc(l.title) + '</span></button>'; }).join('');
      tabs.addEventListener('click', function (e) {
        var b = e.target.closest('[data-go]'); if (!b) return;
        $$('.tab', tabs).forEach(function (x) { x.classList.toggle('on', x === b); });
        $$('.sec').forEach(function (s) { s.classList.toggle('active', s.id === b.getAttribute('data-go')); });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
    $$('[data-done]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var k = 'fy-done-' + subject.id, arr = FY.store.get(k, []);
        var id = cb.getAttribute('data-done'), i = arr.indexOf(id);
        if (cb.checked && i < 0) arr.push(id); else if (!cb.checked && i >= 0) arr.splice(i, 1);
        FY.store.set(k, arr);
      });
    });
  };

  /* home: subject cards with counts */
  FY.renderHome = function (cfg) {
    var mount = $('#subjects'); if (!mount) return;
    var subs = (cfg && cfg.subjects) || [];
    mount.innerHTML = subs.map(function (s) {
      return '<article class="subcard" style="--ac:' + (s.color || '#0f766e') + '"><div class="top"><div class="ico">' + (s.letter || (s.en || '?').charAt(0)) + '</div><div><h3>' + FY.esc(s.ar) + '</h3><div class="en2">' + FY.esc(s.en) + '</div></div></div>' +
        '<div class="cnt" data-cnt="' + FY.esc(s.id) + '">…</div><div class="acts"><a class="prim" href="' + FY.esc(s.explain) + '">الشرح</a><a href="' + FY.esc(s.questions) + '">الأسئلة</a></div></article>';
    }).join('');
    subs.forEach(function (s) {
      FY.loadJSON('data/' + s.id + '.json').then(function (d) {
        var cell = $('[data-cnt="' + s.id + '"]'); if (!cell) return;
        var nl = (d && d.lectures && d.lectures.length) || 0;
        var nq = (d && d.questions && d.questions.length) || 0;
        var ns = (d && d.stations && d.stations.length) || 0;
        cell.textContent = nl + ' محاضرة · ' + nq + ' سؤال' + (ns ? ' · ' + ns + ' محطة عملي' : '');
      });
    });
    var chips = $('#hero-chips');
    if (chips) chips.innerHTML = subs.map(function (s) { return '<span class="chip">' + FY.esc(s.ar) + '</span>'; }).join('');
  };

  document.addEventListener('DOMContentLoaded', FY.boot);
})();
