/* Medicosis first year - question bank engine */
(function () {
  var FY = window.FY, $ = FY.$, $$ = FY.$$, esc = FY.esc;
  var S = { data: null, sub: null, cfg: null, mode: 'practice', count: 20, lesson: 'all', source: 'all', shuffle: true,
    ids: [], idx: 0, answers: {}, started: false, finished: false, demo: false };

  var DEMO = [
    { id: 'd1', lesson: 'Example', source: 'Sample question', q: 'Which of the following is the powerhouse of the cell?', options: ['Nucleus', 'Mitochondrion', 'Ribosome', 'Golgi apparatus', 'Lysosome'], correct: 1, why: 'The mitochondrion produces most of the cell ATP by oxidative phosphorylation, which is why it is called the powerhouse of the cell.' },
    { id: 'd2', lesson: 'Example', source: 'Sample question', q: 'A cell is placed in a hypertonic solution. What happens to it?', options: ['It swells and bursts', 'It shrinks (crenation)', 'Nothing changes', 'It divides', 'It becomes turgid'], correct: 1, why: 'Water leaves the cell by osmosis towards the higher solute concentration outside, so the cell shrinks. This is crenation in animal cells.' },
    { id: 'd3', lesson: 'Example', source: 'Sample question', q: 'Which tissue type lines the inner surface of blood vessels?', options: ['Simple squamous epithelium', 'Stratified squamous epithelium', 'Skeletal muscle', 'Cartilage', 'Adipose tissue'], correct: 0, why: 'Blood vessels are lined by a single layer of flat cells (simple squamous endothelium) to allow easy diffusion and a smooth surface for blood flow.' },
    { id: 'd4', lesson: 'Example', source: 'Sample question', q: 'The sternum is an example of which type of bone?', options: ['Long bone', 'Short bone', 'Flat bone', 'Irregular bone', 'Sesamoid bone'], correct: 2, why: 'Flat bones are thin and often curved, with two plates of compact bone around spongy bone, as in the sternum and the skull vault.' }
  ];

  function sessKey() { return 'fy-qb-' + (S.sub ? S.sub.id : 'x'); }
  function bmKey() { return 'fy-bm-' + (S.sub ? S.sub.id : 'x'); }
  function save() {
    if (S.demo || !S.started) return;
    FY.store.set(sessKey(), { mode: S.mode, count: S.count, lesson: S.lesson, source: S.source, shuffle: S.shuffle,
      ids: S.ids, idx: S.idx, answers: S.answers, started: S.started, finished: S.finished });
  }
  function clearSave() { FY.store.del(sessKey()); }

  /* ---------- setup ---------- */
  function lessons() {
    var set = {}; (S.data.questions || []).forEach(function (q) { if (q.lesson) set[q.lesson] = 1; });
    return Object.keys(set);
  }
  function sources() {
    var set = {}; (S.data.questions || []).forEach(function (q) { if (q.source) set[q.source] = 1; });
    return Object.keys(set);
  }
  function pool() {
    return (S.data.questions || []).filter(function (q) {
      return (S.lesson === 'all' || q.lesson === S.lesson) && (S.source === 'all' || q.source === S.source);
    });
  }
  function shuffleArr(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function setupHTML() {
    var qs = (S.data.questions || []);
    var saved = FY.store.get(sessKey(), null);
    var resume = (saved && saved.started && !saved.finished && saved.ids && saved.ids.length)
      ? '<div class="resume"><span>You have a saved session · ' + (saved.mode === 'exam' ? 'Exam' : 'Practice') + ' · ' + Object.keys(saved.answers || {}).length + ' / ' + saved.ids.length + '</span><span style="flex:1"></span><button data-resume="1">Resume</button><button class="x" data-drop="1">Start over</button></div>' : '';
    if (!qs.length) {
      return resume + '<div class="empty"><div class="em">❓</div><h3>The question bank is empty for now</h3><p>As soon as the ' + esc(S.sub.ar) + ' questions arrive they will land here with everything:</p><ul><li>MCQ with five options, the right answer and its reason</li><li>A tag on every question: the lecture and the source</li><li>Filter by lecture and by source</li><li>Practice mode (feedback after each) and Exam mode (result at the end)</li><li>10 / 20 / 40 / all · shuffle · question navigator · a saved session that resumes</li><li>A practical section: slide photos with questions on them</li></ul><p>You can also see the whole flow on a small demo without waiting for content.</p><button class="btn go" data-demo="1" style="border:0;cursor:pointer">Try a quick demo (4 questions)</button></div>';
    }
    return resume + '<div class="setup"><div class="seg" id="modeSeg"><button data-mode="practice" class="' + (S.mode === 'practice' ? 'on' : '') + '">Practice<small>Feedback after each question</small></button><button data-mode="exam" class="' + (S.mode === 'exam' ? 'on' : '') + '">Exam<small>Result at the end</small></button></div>' +
      '<div class="fields"><div class="field"><label>Lecture</label><select class="sel2" id="fLesson"><option value="all">All lectures</option>' + lessons().map(function (l) { return '<option' + (S.lesson === l ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>Source</label><select class="sel2" id="fSource"><option value="all">All sources</option>' + sources().map(function (l) { return '<option' + (S.source === l ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>Questions</label><select class="sel2" id="fCount"><option value="10">10</option><option value="20"' + (S.count === 20 ? ' selected' : '') + '>20</option><option value="40">40</option><option value="all">All</option></select></div>' +
      '<div class="field"><label>Order</label><label class="switch"><input type="checkbox" id="fShuffle"' + (S.shuffle ? ' checked' : '') + '> Shuffle</label></div></div>' +
      '<div class="actions"><button id="startBtn">Start ' + (S.mode === 'exam' ? 'exam' : 'practice') + '</button></div>' +
      '<p class="cnt" id="poolInfo" style="color:var(--mut);font-size:13px;margin:8px 0 0">' + qs.length + ' questions available in ' + esc(S.sub.ar) + '</p></div>';
  }

  /* ---------- run ---------- */
  function cur() { return S.byId[S.ids[S.idx]]; }
  function qcardHTML(q, i, total) {
    var picked = S.answers[q.id];
    var done = S.mode === 'practice' && picked != null;
    var cls = 'q' + (done ? ' done' : '');
    var opts = q.options.map(function (o, oi) {
      var c = 'o';
      if (done) { if (oi === q.correct) c += ' ok'; else if (oi === picked) c += ' no'; }
      else if (picked === oi) c += ' pick';
      return '<button class="' + c + '" data-opt="' + oi + '"><b>' + 'ABCDE'[oi] + ')</b> ' + esc(o) + '</button>';
    }).join('');
    return '<div class="' + cls + '"><div class="qh"><span class="qn">Question ' + (i + 1) + ' of ' + total + '</span>' + (q.lesson ? '<span class="tag">' + esc(q.lesson) + '</span>' : '') + (q.source ? '<span class="tag">' + esc(q.source) + '</span>' : '') + '</div>' +
      '<p class="qs">' + esc(q.q) + '</p>' + opts +
      '<div class="exp"><div class="exh">The right answer and why</div><div class="exb" dir="ltr"><b>Answer: ' + 'ABCDE'[q.correct] + '</b> — ' + esc(q.why || '') + '</div></div></div>';
  }
  function navHTML() {
    return '<div class="qnav">' + S.ids.map(function (id, i) {
      var a = S.answers[id], c = '';
      if (S.mode === 'practice' && a != null) c = (a === S.byId[id].correct) ? 'ok' : 'no';
      else if (a != null) c = 'ans';
      if (i === S.idx) c += ' cur';
      return '<button class="' + c + '" data-jump="' + i + '">' + (i + 1) + '</button>';
    }).join('') + '</div>';
  }
  function runHTML() {
    var q = cur(); if (!q) return '';
    var answered = Object.keys(S.answers).length;
    var scoreTxt = S.mode === 'practice'
      ? (function () { var r = 0; S.ids.forEach(function (id) { if (S.answers[id] === S.byId[id].correct) r++; }); return 'Right ' + r + ' of ' + answered; })()
      : answered + ' of ' + S.ids.length + ' answered';
    var pctDone = S.ids.length ? Math.round(answered * 100 / S.ids.length) : 0;
(function () {
  var FY = window.FY, $ = FY.$, $$ = FY.$$, esc = FY.esc;
  var S = { data: null, sub: null, cfg: null, mode: 'practice', count: 20, lesson: 'all', source: 'all', shuffle: true,
    ids: [], idx: 0, answers: {}, started: false, finished: false, demo: false };

  var DEMO = [
    { id: 'd1', lesson: 'Example', source: 'Sample question', q: 'Which of the following is the powerhouse of the cell?', options: ['Nucleus', 'Mitochondrion', 'Ribosome', 'Golgi apparatus', 'Lysosome'], correct: 1, why: 'The mitochondrion produces most of the cell ATP by oxidative phosphorylation, which is why it is called the powerhouse of the cell.' },
    { id: 'd2', lesson: 'Example', source: 'Sample question', q: 'A cell is placed in a hypertonic solution. What happens to it?', options: ['It swells and bursts', 'It shrinks (crenation)', 'Nothing changes', 'It divides', 'It becomes turgid'], correct: 1, why: 'Water leaves the cell by osmosis towards the higher solute concentration outside, so the cell shrinks. This is crenation in animal cells.' },
    { id: 'd3', lesson: 'Example', source: 'Sample question', q: 'Which tissue type lines the inner surface of blood vessels?', options: ['Simple squamous epithelium', 'Stratified squamous epithelium', 'Skeletal muscle', 'Cartilage', 'Adipose tissue'], correct: 0, why: 'Blood vessels are lined by a single layer of flat cells (simple squamous endothelium) to allow easy diffusion and a smooth surface for blood flow.' },
    { id: 'd4', lesson: 'Example', source: 'Sample question', q: 'The sternum is an example of which type of bone?', options: ['Long bone', 'Short bone', 'Flat bone', 'Irregular bone', 'Sesamoid bone'], correct: 2, why: 'Flat bones are thin and often curved, with two plates of compact bone around spongy bone, as in the sternum and the skull vault.' }
  ];

  function sessKey() { return 'fy-qb-' + (S.sub ? S.sub.id : 'x'); }
  function bmKey() { return 'fy-bm-' + (S.sub ? S.sub.id : 'x'); }
  function save() {
    if (S.demo || !S.started) return;
    FY.store.set(sessKey(), { mode: S.mode, count: S.count, lesson: S.lesson, source: S.source, shuffle: S.shuffle,
      ids: S.ids, idx: S.idx, answers: S.answers, started: S.started, finished: S.finished });
  }
  function clearSave() { FY.store.del(sessKey()); }

  /* ---------- setup ---------- */
  function lessons() {
    var set = {}; (S.data.questions || []).forEach(function (q) { if (q.lesson) set[q.lesson] = 1; });
    return Object.keys(set);
  }
  function sources() {
    var set = {}; (S.data.questions || []).forEach(function (q) { if (q.source) set[q.source] = 1; });
    return Object.keys(set);
  }
  function pool() {
    return (S.data.questions || []).filter(function (q) {
      return (S.lesson === 'all' || q.lesson === S.lesson) && (S.source === 'all' || q.source === S.source);
    });
  }
  function shuffleArr(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function setupHTML() {
    var qs = (S.data.questions || []);
    var saved = FY.store.get(sessKey(), null);
    var resume = (saved && saved.started && !saved.finished && saved.ids && saved.ids.length)
      ? '<div class="resume"><span>You have a saved session · ' + (saved.mode === 'exam' ? 'Exam' : 'Practice') + ' · ' + Object.keys(saved.answers || {}).length + ' / ' + saved.ids.length + '</span><span style="flex:1"></span><button data-resume="1">Resume</button><button class="x" data-drop="1">Start over</button></div>' : '';
    if (!qs.length) {
      return resume + '<div class="empty"><div class="em">❓</div><h3>The question bank is empty for now</h3><p>As soon as the ' + esc(S.sub.ar) + ' questions arrive they will land here with everything:</p><ul><li>MCQ with five options, the right answer and its reason</li><li>A tag on every question: the lecture and the source</li><li>Filter by lecture and by source</li><li>Practice mode (feedback after each) and Exam mode (result at the end)</li><li>10 / 20 / 40 / all · shuffle · question navigator · a saved session that resumes</li><li>A practical section: slide photos with questions on them</li></ul><p>You can also see the whole flow on a small demo without waiting for content.</p><button class="btn go" data-demo="1" style="border:0;cursor:pointer">Try a quick demo (4 questions)</button></div>';
    }
    return resume + '<div class="setup"><div class="seg" id="modeSeg"><button data-mode="practice" class="' + (S.mode === 'practice' ? 'on' : '') + '">Practice<small>Feedback after each question</small></button><button data-mode="exam" class="' + (S.mode === 'exam' ? 'on' : '') + '">Exam<small>Result at the end</small></button></div>' +
      '<div class="fields"><div class="field"><label>Lecture</label><select class="sel2" id="fLesson"><option value="all">All lectures</option>' + lessons().map(function (l) { return '<option' + (S.lesson === l ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>Source</label><select class="sel2" id="fSource"><option value="all">All sources</option>' + sources().map(function (l) { return '<option' + (S.source === l ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>Questions</label><select class="sel2" id="fCount"><option value="10">10</option><option value="20"' + (S.count === 20 ? ' selected' : '') + '>20</option><option value="40">40</option><option value="all">All</option></select></div>' +
      '<div class="field"><label>Order</label><label class="switch"><input type="checkbox" id="fShuffle"' + (S.shuffle ? ' checked' : '') + '> Shuffle</label></div></div>' +
      '<div class="actions"><button id="startBtn">Start ' + (S.mode === 'exam' ? 'exam' : 'practice') + '</button></div>' +
      '<p class="cnt" id="poolInfo" style="color:var(--mut);font-size:13px;margin:8px 0 0">' + qs.length + ' questions available in ' + esc(S.sub.ar) + '</p></div>';
  }

  /* ---------- run ---------- */
  function cur() { return S.byId[S.ids[S.idx]]; }
  function qcardHTML(q, i, total) {
    var picked = S.answers[q.id];
    var done = S.mode === 'practice' && picked != null;
    var cls = 'q' + (done ? ' done' : '');
    var opts = q.options.map(function (o, oi) {
      var c = 'o';
      if (done) { if (oi === q.correct) c += ' ok'; else if (oi === picked) c += ' no'; }
      else if (picked === oi) c += ' pick';
      return '<button class="' + c + '" data-opt="' + oi + '"><b>' + 'ABCDE'[oi] + ')</b> ' + esc(o) + '</button>';
    }).join('');
    return '<div class="' + cls + '"><div class="qh"><span class="qn">Question ' + (i + 1) + ' of ' + total + '</span>' + (q.lesson ? '<span class="tag">' + esc(q.lesson) + '</span>' : '') + (q.source ? '<span class="tag">' + esc(q.source) + '</span>' : '') + '</div>' +
      '<p class="qs">' + esc(q.q) + '</p>' + opts +
      '<div class="exp"><div class="exh">The right answer and why</div><div class="exb" dir="ltr"><b>Answer: ' + 'ABCDE'[q.correct] + '</b> — ' + esc(q.why || '') + '</div></div></div>';
  }
  function navHTML() {
    return '<div class="qnav">' + S.ids.map(function (id, i) {
      var a = S.answers[id], c = '';
      if (S.mode === 'practice' && a != null) c = (a === S.byId[id].correct) ? 'ok' : 'no';
      else if (a != null) c = 'ans';
      if (i === S.idx) c += ' cur';
      return '<button class="' + c + '" data-jump="' + i + '">' + (i + 1) + '</button>';
    }).join('') + '</div>';
  }
  function runHTML() {
    var q = cur(); if (!q) return '';
    var answered = Object.keys(S.answers).length;
    var scoreTxt = S.mode === 'practice'
      ? (function () { var r = 0; S.ids.forEach(function (id) { if (S.answers[id] === S.byId[id].correct) r++; }); return 'Right ' + r + ' of ' + answered; })()
      : answered + ' of ' + S.ids.length + ' answered';
    var pctDone = S.ids.length ? Math.round(answered * 100 / S.ids.length) : 0;
    return '<div class="scorebar"><span>' + (S.mode === 'exam' ? 'Exam' : 'Practice') + '</span><span class="sp"></span><span>' + scoreTxt + '</span>' +
      '<button data-finish="1" class="' + (S.mode === 'exam' ? '' : 'rs') + '">' + (S.mode === 'exam' ? 'Submit' : 'Finish') + '</button>' +
      '<div class="pbar" style="width:' + pctDone + '%"></div></div>' +
      navHTML() + '<div id="qbox">' + qcardHTML(q, S.idx, S.ids.length) + '</div>' +
      '<div class="actions"><button class="ghost" data-prev="1"' + (S.idx === 0 ? ' disabled' : '') + '>← Previous</button><button data-next="1">Next →</button></div>';
  }

  function ringSVG(pct) {
    return '<svg class="ring" width="152" height="152" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#561c24"/><stop offset=".55" stop-color="#a8611f"/><stop offset="1" stop-color="#f5cf75"/></linearGradient></defs>' +
      '<circle class="bgc" cx="50" cy="50" r="45"/><circle class="fgc" cx="50" cy="50" r="45"/><text x="50" y="58" text-anchor="middle">' + pct + '%</text></svg>';
  }
  function animateRing() {
    var c = document.querySelector('.ring .fgc'); if (!c) return;
    var pct = S.ids.length ? Math.round(Object.keys(S.answers).filter(function (id) { return S.answers[id] === S.byId[id].correct; }).length * 100 / S.ids.length) : 0;
    requestAnimationFrame(function () { c.style.strokeDashoffset = String(283 * (1 - pct / 100)); });
  }

  /* ---------- result ---------- */
  function resultHTML() {
    var right = 0, wrong = 0, blank = 0, rows = '';
    S.ids.forEach(function (id, i) {
      var q = S.byId[id], a = S.answers[id];
      var cls = a == null ? 'bl' : (a === q.correct ? 'ok' : 'no');
      if (a == null) blank++; else if (a === q.correct) right++; else wrong++;
      rows += '<div class="row ' + cls + '"><b>' + (i + 1) + '</b><span style="flex:1">' + esc(q.q) + '</span><b style="color:' + (cls === 'ok' ? 'var(--ok)' : cls === 'no' ? 'var(--bad)' : 'var(--mut)') + '">' + (a == null ? '—' : 'ABCDE'[a]) + '</b></div>';
    });
    var pct = S.ids.length ? Math.round(right * 100 / S.ids.length) : 0;
    return '<div class="rescard">' + ringSVG(pct) + '<div style="font-weight:800">' + right + ' of ' + S.ids.length + '</div>' +
      '<div class="line"><span class="r">Right ' + right + '</span><span class="w">Wrong ' + wrong + '</span><span class="b">Blank ' + blank + '</span></div>' +
      '<div class="actions" style="justify-content:center"><button data-retry-wrong="1">Review wrong only</button><button class="ghost" data-again="1">New session</button></div></div>' +
      '<h3 style="margin:14px 0 6px">Review</h3><div class="rev">' + rows + '</div>';
  }

  /* ---------- render ---------- */
  function render() {
    var app = $('#app'); if (!app) return;
    if (!S.started) { app.innerHTML = setupHTML(); return; }
    if (S.finished) { app.innerHTML = resultHTML(); animateRing(); return; }
    app.innerHTML = runHTML();
  }

  function startSession(list, demo) {
    S.demo = !!demo;
    var qs = list.slice();
    if (S.shuffle) shuffleArr(qs);
    if (!demo && S.count !== 'all') qs = qs.slice(0, parseInt(S.count, 10) || qs.length);
    S.ids = qs.map(function (q) { return q.id; });
    S.byId = {}; qs.forEach(function (q) { S.byId[q.id] = q; });
    S.idx = 0; S.answers = {}; S.started = true; S.finished = false;
    save(); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function bind() {
    var app = $('#app');
    app.addEventListener('click', function (e) {
      var t = e.target.closest('button, select'); if (!t) return;
      var d = t.getAttribute('data-mode');
      if (d) { S.mode = d; S.started = false; render(); return; }
      if (t.id === 'startBtn') {
        S.lesson = $('#fLesson').value; S.source = $('#fSource').value; S.count = $('#fCount').value; S.shuffle = $('#fShuffle').checked;
        var list = pool(); if (!list.length) { alert('No questions match this selection'); return; }
        startSession(list, false); return;
      }
      if (t.hasAttribute('data-demo')) { S.shuffle = true; startSession(DEMO.slice(), true); return; }
      if (t.hasAttribute('data-resume')) {
        var sv = FY.store.get(sessKey(), null); if (!sv) return;
        S.mode = sv.mode; S.count = sv.count; S.lesson = sv.lesson; S.source = sv.source; S.shuffle = sv.shuffle;
        S.ids = sv.ids; S.idx = sv.idx || 0; S.answers = sv.answers || {}; S.started = true; S.finished = !!sv.finished; S.demo = false;
        S.byId = {}; (S.data.questions || []).forEach(function (q) { S.byId[q.id] = q; });
        render(); return;
      }
      if (t.hasAttribute('data-drop')) { clearSave(); render(); return; }
      if (t.hasAttribute('data-opt')) {
        var q = cur(); if (!q) return;
        FY.ripple(t, e);
        var oi = parseInt(t.getAttribute('data-opt'), 10);
        if (S.mode === 'practice' && S.answers[q.id] != null) return;
        S.answers[q.id] = oi; save(); render(); return;
      }
      if (t.hasAttribute('data-jump')) { S.idx = parseInt(t.getAttribute('data-jump'), 10); save(); render(); return; }
      if (t.hasAttribute('data-next')) { if (S.idx < S.ids.length - 1) { S.idx++; save(); render(); } return; }
      if (t.hasAttribute('data-prev')) { if (S.idx > 0) { S.idx--; save(); render(); } return; }
      if (t.hasAttribute('data-finish')) {
        S.finished = true; save(); render();
        var right = S.ids.filter(function (id) { return S.answers[id] === S.byId[id].correct; }).length;
        if (S.ids.length && right / S.ids.length >= 0.8) FY.confetti();
        window.scrollTo({ top: 0, behavior: 'smooth' }); return;
      }
      if (t.hasAttribute('data-again')) { S.started = false; S.finished = false; clearSave(); render(); return; }
      if (t.hasAttribute('data-retry-wrong')) {
        var wrongList = S.ids.filter(function (id) { return S.answers[id] != null && S.answers[id] !== S.byId[id].correct; });
        if (!wrongList.length) { alert('Nothing wrong 🎉'); return; }
        S.ids = wrongList; S.idx = 0; S.answers = {}; S.finished = false; S.mode = 'practice'; save(); render(); return;
      }
    });
    app.addEventListener('change', function (e) {
      if (e.target.id === 'fLesson') S.lesson = e.target.value;
      if (e.target.id === 'fSource') S.source = e.target.value;
      if (e.target.id === 'fCount') S.count = e.target.value;
      if (e.target.id === 'fShuffle') S.shuffle = e.target.checked;
    });
  }

  /* ---------- stations ---------- */
  function stationsHTML() {
    var st = (S.data.stations || []);
    var bm = FY.store.get(bmKey(), []);
    var onlyBm = S.onlyBm;
    var list = onlyBm ? st.filter(function (s) { return bm.indexOf(s.id) >= 0; }) : st.slice();
    if (S.stShuffle) shuffleArr(list);
    var head = '<div class="actions" style="margin:6px 0 4px"><button class="ghost" id="stShuffle">Shuffle stations</button>' +
      '<button class="ghost" id="stHide">' + (S.hideSlide ? 'Show slide numbers' : 'Hide slide numbers') + '</button>' +
      '<button class="ghost" id="stBm">' + (onlyBm ? 'Show all' : 'Bookmarked (' + bm.length + ')') + '</button></div>';
    if (!st.length) {
      return head + '<div class="empty"><div class="em">✍️</div><h3>No stations yet</h3><p>Each station is a slide photo with numbered questions and a reveal button.</p></div>';
    }
    return head + list.map(function (s) {
      var marked = bm.indexOf(s.id) >= 0;
      return '<section class="stn"><div class="hd"><span class="nm">' + esc(s.title || 'Station') + '</span>' + (S.hideSlide ? '' : (s.slide ? '<span class="sl">Slide ' + esc(s.slide) + '</span>' : '')) +
        '<span class="sp"></span><button class="bm' + (marked ? ' on' : '') + '" data-bm="' + esc(s.id) + '">' + (marked ? '★ Saved' : '☆ Save') + '</button></div>' +
        '<div class="cap">' + (S.hideSlide ? 'Slide photo' : 'Slide photo · ' + (s.slide ? esc(s.slide) : '1')) + '</div>' +
        '<div class="img">' + (s.image ? '<img src="' + esc(s.image) + '" alt="' + esc(s.title || '') + '" loading="lazy">' : '<div style="color:#94a3b8;padding:26px 10px;font-size:13.5px">The image goes here</div>') + '</div>' +
        '<div class="qs2">' + (s.questions || []).map(function (q, i) {
          return '<div class="item"><div class="qtext"><span class="num2">' + (i + 1) + '</span><span dir="auto">' + esc(q.q) + '</span></div><button class="rv-btn" data-rev="1">Reveal answer</button><div class="ans">' + esc(q.a) + '</div></div>';
        }).join('') + '</div></section>';
    }).join('');
  }
  function bindStations() {
    var box = $('#stations'); if (!box) return;
    box.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.id === 'stShuffle') { S.stShuffle = true; box.innerHTML = stationsHTML(); return; }
      if (t.id === 'stHide') { S.hideSlide = !S.hideSlide; box.innerHTML = stationsHTML(); return; }
      if (t.id === 'stBm') { S.onlyBm = !S.onlyBm; box.innerHTML = stationsHTML(); return; }
      if (t.hasAttribute('data-bm')) {
        var id = t.getAttribute('data-bm'), bm = FY.store.get(bmKey(), []), i = bm.indexOf(id);
        if (i >= 0) bm.splice(i, 1); else bm.push(id);
        FY.store.set(bmKey(), bm); box.innerHTML = stationsHTML(); return;
      }
      if (t.hasAttribute('data-rev')) {
        var item = t.closest('.item'); item.classList.toggle('open');
        t.textContent = item.classList.contains('open') ? 'Hide answer' : 'Reveal answer';
      }
    });
  }

  FY.initBank = function (subjectId) {
    FY.loadJSON('data/subjects.json').then(function (cfg) {
      S.cfg = cfg;
      S.sub = ((cfg && cfg.subjects) || []).filter(function (s) { return s.id === subjectId; })[0] || { id: subjectId, ar: subjectId, en: subjectId, color: '#0f766e' };
      document.documentElement.style.setProperty('--ac', S.sub.color || '#0f766e');
      var t = $('#subjTitle'); if (t) t.textContent = S.sub.ar;
      var e2 = $('#subjEn'); if (e2) e2.textContent = S.sub.sub || S.sub.en;
      var ex = $('#toExplain'); if (ex) ex.href = S.sub.explain;
      return FY.loadJSON('data/' + subjectId + '.json');
    }).then(function (d) {
      S.data = { lectures: [], questions: [], stations: [] };
      if (d) { S.data = { lectures: d.lectures || [], questions: d.questions || [], stations: d.stations || [] }; }
      S.byId = {}; (S.data.questions || []).forEach(function (q) { S.byId[q.id] = q; });
      bind(); render();
      $('#stations').innerHTML = stationsHTML(); bindStations();
      FY.reveal(); FY.quickNav(S.sub);
    });
  };
})();
