/* واجهة حاسبة الميراث — مسار من ثلاث خطوات */
(function () {
  'use strict';
  var M = window.Merath;
  var calc = document.getElementById('calc');
  var grid = document.getElementById('heir-grid');
  var counts = document.getElementById('counts');
  var resultBox = document.getElementById('result');
  var hint = document.getElementById('res-hint');
  var estateInput = document.getElementById('estate');
  var summaryLine = document.getElementById('selected-summary');
  var panels = { 1: document.getElementById('panel-1'), 2: document.getElementById('panel-2'), 3: document.getElementById('panel-3') };
  var tabs = [].slice.call(document.querySelectorAll('.step-tab'));
  var st = M.emptyInput();
  var lastResult = null;
  var step = 1;

  var GROUPS = [
    { title: 'الزوجية', items: [
      { key: 'husband', label: 'الزوج', type: 'bool' },
      { key: 'wives', label: 'الزوجة', type: 'count', max: 4 }
    ] },
    { title: 'الأصول', items: [
      { key: 'father', label: 'الأب', type: 'bool' },
      { key: 'mother', label: 'الأم', type: 'bool' },
      { key: 'grandfather', label: 'الجد', type: 'bool' },
      { key: 'grandmothers', label: 'الجدة', type: 'count', max: 4 }
    ] },
    { title: 'الفروع', items: [
      { key: 'sons', label: 'الابن', type: 'count' },
      { key: 'daughters', label: 'البنت', type: 'count' },
      { key: 'grandsons', label: 'ابن الابن', type: 'count' },
      { key: 'granddaughters', label: 'بنت الابن', type: 'count' }
    ] },
    { title: 'الإخوة', items: [
      { key: 'fullBrothers', label: 'الأخ الشقيق', type: 'count' },
      { key: 'fullSisters', label: 'الأخت الشقيقة', type: 'count' },
      { key: 'paternalBrothers', label: 'الأخ لأب', type: 'count' },
      { key: 'paternalSisters', label: 'الأخت لأب', type: 'count' },
      { key: 'uterine', label: 'الأخ/الأخت لأم', type: 'count' },
      { key: 'fullNephews', label: 'ابن الأخ الشقيق', type: 'count' },
      { key: 'paternalNephews', label: 'ابن الأخ لأب', type: 'count' }
    ] },
    { title: 'العمومة', items: [
      { key: 'fullUncles', label: 'العم الشقيق', type: 'count' },
      { key: 'paternalUncles', label: 'العم لأب', type: 'count' },
      { key: 'fullUncleSons', label: 'ابن العم الشقيق', type: 'count' },
      { key: 'paternalUncleSons', label: 'ابن العم لأب', type: 'count' }
    ] }
  ];
  var META = {};
  GROUPS.forEach(function (g) { g.items.forEach(function (it) { META[it.key] = it; }); });

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function money(n) { return n.toLocaleString('ar-EG', { maximumFractionDigits: 2 }) + ' ج.م'; }
  function selectedKeys() { return Object.keys(META).filter(function (k) { return st[k] > 0; }); }
  function bump(key, d) {
    var it = META[key], max = it.max || 20;
    var v = (parseInt(st[key], 10) || 0) + d;
    st[key] = Math.min(max, Math.max(0, v));
  }

  /* ===== الخطوة ١: اختيار الورثة ===== */
  function renderGrid() {
    grid.innerHTML = '';
    GROUPS.forEach(function (g) {
      var sec = el('div', { class: 'heir-group' });
      sec.appendChild(el('h3', { class: 'heir-group-title' }, g.title));
      var row = el('div', { class: 'heir-btns' });
      g.items.forEach(function (it) {
        var on = st[it.key] > 0;
        var b = el('button', { type: 'button', class: 'heir-btn' + (on ? ' on' : ''), 'data-key': it.key, 'aria-pressed': on ? 'true' : 'false' });
        var inner = '<span class="hb-label">' + it.label + '</span>';
        if (on) {
          inner += it.type === 'count'
            ? '<span class="hb-count">' + st[it.key] + '</span><span class="hb-dec" data-dec="' + it.key + '" role="button" aria-label="أنقص">−</span>'
            : '<span class="hb-check">✓</span>';
        }
        b.innerHTML = inner;
        row.appendChild(b);
      });
      sec.appendChild(row);
      grid.appendChild(sec);
    });
    renderSummary();
  }
  function renderSummary() {
    var keys = selectedKeys();
    if (!keys.length) { summaryLine.textContent = 'لسه مختارتش حد. اضغط على الورثة الموجودين.'; summaryLine.className = 'selected-summary empty'; return; }
    summaryLine.className = 'selected-summary';
    summaryLine.innerHTML = '<b>الورثة (' + keys.length + '):</b> ' + keys.map(function (k) {
      return META[k].label + (st[k] > 1 ? ' ×' + st[k] : '');
    }).join('، ');
  }

  /* ===== الخطوة ٢: الأعداد ===== */
  function renderCounts() {
    counts.innerHTML = '';
    var keys = selectedKeys();
    if (!keys.length) {
      counts.innerHTML = '<p class="empty">مفيش ورثة مختارين. ارجع للخطوة الأولى واختار.</p>';
      return;
    }
    keys.forEach(function (k) {
      var it = META[k];
      var row = el('div', { class: 'count-row' });
      if (it.type === 'bool') {
        row.innerHTML = '<span class="cr-label">' + it.label + '</span><button type="button" class="cr-remove" data-remove="' + k + '">إزالة</button>';
      } else {
        row.innerHTML = '<span class="cr-label">' + it.label + '</span>' +
          '<span class="big-stepper"><button type="button" data-dec="' + k + '" aria-label="أنقص">−</button>' +
          '<b aria-live="polite">' + st[k] + '</b>' +
          '<button type="button" data-inc="' + k + '" aria-label="أزد">+</button></span>';
      }
      counts.appendChild(row);
    });
  }

  /* ===== التنقل ===== */
  function go(n) {
    if (n > 1 && !selectedKeys().length) {
      summaryLine.className = 'selected-summary warn';
      summaryLine.textContent = 'اختار وارث واحد على الأقل الأول.';
      return;
    }
    step = n;
    Object.keys(panels).forEach(function (k) { panels[k].hidden = (parseInt(k, 10) !== n); });
    tabs.forEach(function (t) {
      var on = parseInt(t.getAttribute('data-goto'), 10) === n;
      t.classList.toggle('active', on);
      t.setAttribute('aria-current', on ? 'step' : 'false');
    });
    if (n === 1) renderGrid();
    if (n === 2) renderCounts();
    if (n === 3) { lastResult = M.compute(st); renderResult(lastResult); }
    try { calc.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { window.scrollTo(0, 0); }
  }

  /* ===== الخطوة ٣: النتيجة ===== */
  function renderResult(r) {
    hint.textContent = r.hasHeirs ? r.heirs.length + ' وارثًا' : '';
    if (!r.hasHeirs) {
      resultBox.innerHTML = '<div class="note">' + esc(r.notes[0] || 'لا يوجد وارث.') + '</div>';
      return;
    }
    var stateText = r.state === 'عالت' ? 'عالت إلى ' + r.awlTo : r.state;
    var h = '<div class="summary">' +
      '<div><b>' + r.asl + '</b><span>أصل المسألة</span></div>' +
      '<div><b>' + esc(stateText) + '</b><span>حالة المسألة</span></div>' +
      '<div><b>' + r.heirs.length + '</b><span>عدد الوارثين</span></div>' +
      '</div>';

    h += '<div class="heir-cards">';
    r.heirs.forEach(function (x) {
      h += '<article class="heir-card">' +
        '<div class="hc-top"><h3>' + esc(x.label) + (x.count > 1 ? ' <span class="hc-x">×' + x.count + '</span>' : '') + '</h3>' +
        '<span class="hc-frac">' + M.fmt(x.frac) + '</span></div>' +
        '<div class="hc-meta"><span class="hc-pct">' + x.percent + '%</span>' +
        (r.estate > 0 ? '<span class="hc-amt">' + money(x.amount) + '</span>' : '') +
        '<span class="hc-kind">' + esc(x.kind) + '</span></div>' +
        '<p class="hc-why">' + esc(x.why) + '</p></article>';
    });
    h += '</div>';
    if (r.estate > 0) h += '<p class="estate-out">من تركة قدرها ' + money(r.estate) + '، بعد سداد الديون وتنفيذ الوصية.</p>';

    if (r.blocked.length) {
      h += '<h3 class="section-title">المحجوبون (' + r.blocked.length + ')</h3><ul class="blocked-list">';
      r.blocked.forEach(function (b) {
        h += '<li><b>' + esc(b.label) + '</b>' + (b.count > 1 ? ' (' + b.count + ')' : '') + ' — ' + esc(b.reason) + '</li>';
      });
      h += '</ul>';
    }

    h += '<details class="steps-wrap" open><summary>خطوات الحل</summary><ol class="steps">';
    r.steps.forEach(function (s) {
      h += '<li><h4>' + esc(s.title) + '</h4><ul>' + s.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></li>';
    });
    h += '</ol></details>';

    r.notes.forEach(function (n) { h += '<div class="note">' + esc(n) + '</div>'; });
    if (!r.notes.length) h += '<div class="note info">النتيجة على المذهب الحنفي. راجع «عن الحاسبة» لحدود الاستخدام.</div>';
    resultBox.innerHTML = h;
  }

  function copyResult() {
    var r = lastResult;
    if (!r) return;
    var lines = ['حاسبة الميراث — النتيجة', 'أصل المسألة: ' + r.asl + ' — ' + r.state + (r.awlTo ? ' إلى ' + r.awlTo : ''), ''];
    r.heirs.forEach(function (x) {
      lines.push(x.label + (x.count > 1 ? ' (×' + x.count + ')' : '') + ': ' + M.fmt(x.frac) + ' = ' + x.percent + '%' + (r.estate > 0 ? ' = ' + money(x.amount) : ''));
    });
    if (r.blocked.length) lines.push('', 'المحجوبون: ' + r.blocked.map(function (b) { return b.label + ' (' + b.reason + ')'; }).join('، '));
    var text = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        var b = document.getElementById('copy-btn');
        if (b) { b.textContent = 'تم النسخ ✓'; setTimeout(function () { b.textContent = 'نسخ النتيجة'; }, 1800); }
      });
    } else { window.prompt('انسخ النتيجة:', text); }
  }

  /* ===== الأمثلة ===== */
  var EXAMPLES = [
    { t: 'زوجة وأم وأب وبنت', v: { wives: 1, mother: true, father: true, daughters: 1 } },
    { t: 'زوج وأخت شقيقة', v: { husband: 1, fullSisters: 1 } },
    { t: 'زوج وأم وأخت شقيقة (عول)', v: { husband: 1, mother: true, fullSisters: 1 } },
    { t: 'أم وبنت (رد)', v: { mother: true, daughters: 1 } },
    { t: 'ابن وأم وأخوان (حجب)', v: { sons: 1, mother: true, fullBrothers: 2 } },
    { t: 'ابن وبنت وزوجة', v: { wives: 1, sons: 1, daughters: 1 } }
  ];
  var chips = document.getElementById('examples');
  EXAMPLES.forEach(function (ex) {
    var b = el('button', { type: 'button', class: 'chip' }, ex.t);
    b.addEventListener('click', function () {
      st = M.emptyInput();
      st.estate = parseFloat(estateInput.value) || 0;
      Object.keys(ex.v).forEach(function (k) { st[k] = ex.v[k]; });
      go(3);
    });
    chips.appendChild(b);
  });

  /* ===== الأحداث ===== */
  function gotoFrom(n) {
    if (n === 1) { go(1); return; }
    if (!selectedKeys().length) {
      go(1);
      summaryLine.className = 'selected-summary warn';
      summaryLine.textContent = 'اختار وارث واحد على الأقل الأول.';
      return;
    }
    go(n);
  }
  [].slice.call(document.querySelectorAll('[data-goto]')).forEach(function (b) {
    b.addEventListener('click', function () { gotoFrom(parseInt(b.getAttribute('data-goto'), 10)); });
  });

  grid.addEventListener('click', function (e) {
    var dec = e.target.closest('[data-dec]');
    if (dec) { e.stopPropagation(); bump(dec.getAttribute('data-dec'), -1); renderGrid(); return; }
    var btn = e.target.closest('.heir-btn');
    if (!btn) return;
    var key = btn.getAttribute('data-key'), it = META[key];
    if (it.type === 'bool') st[key] = st[key] ? 0 : 1;
    else bump(key, 1);
    renderGrid();
  });

  counts.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-inc')) { bump(b.getAttribute('data-inc'), 1); renderCounts(); renderSummary(); }
    else if (b.hasAttribute('data-dec')) { bump(b.getAttribute('data-dec'), -1); renderCounts(); renderSummary(); }
    else if (b.hasAttribute('data-remove')) { st[b.getAttribute('data-remove')] = 0; renderCounts(); renderSummary(); }
  });

  estateInput.addEventListener('input', function () { st.estate = parseFloat(estateInput.value) || 0; });
  document.getElementById('calc-btn').addEventListener('click', function () { go(3); });
  document.getElementById('copy-btn').addEventListener('click', copyResult);
  document.getElementById('print-btn').addEventListener('click', function () { window.print(); });
  document.getElementById('new-btn').addEventListener('click', function () {
    var est = parseFloat(estateInput.value) || 0;
    st = M.emptyInput(); st.estate = est;
    estateInput.value = est || '';
    go(1);
  });

  renderGrid();
  go(1);
})();
