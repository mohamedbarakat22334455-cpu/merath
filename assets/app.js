/* واجهة حاسبة الميراث */
(function () {
  'use strict';
  var M = window.Merath;
  var form = document.getElementById('heirs-form');
  var resultBox = document.getElementById('result');
  var hint = document.getElementById('res-hint');
  var estateInput = document.getElementById('estate');

  var GROUPS = [
    { title: 'الزوجية', ico: '❦', open: true, fields: [
      { key: 'husband', type: 'bool', label: 'الزوج' },
      { key: 'wives', type: 'count', label: 'الزوجة', max: 4, note: 'يقسمن النصيب بالتساوي' }
    ] },
    { title: 'الأصول', ico: '⌂', open: true, fields: [
      { key: 'father', type: 'bool', label: 'الأب' },
      { key: 'mother', type: 'bool', label: 'الأم' },
      { key: 'grandfather', type: 'bool', label: 'الجد (أب الأب)' },
      { key: 'grandmothers', type: 'count', label: 'الجدة', max: 4, note: 'يشتركن في السدس' }
    ] },
    { title: 'الفروع', ico: '❧', open: true, fields: [
      { key: 'sons', type: 'count', label: 'الابن', max: 20 },
      { key: 'daughters', type: 'count', label: 'البنت', max: 20 },
      { key: 'grandsons', type: 'count', label: 'ابن الابن', max: 20 },
      { key: 'granddaughters', type: 'count', label: 'بنت الابن', max: 20 }
    ] },
    { title: 'الإخوة وأبناؤهم', ico: '⇄', fields: [
      { key: 'fullBrothers', type: 'count', label: 'الأخ الشقيق', max: 20 },
      { key: 'fullSisters', type: 'count', label: 'الأخت الشقيقة', max: 20 },
      { key: 'paternalBrothers', type: 'count', label: 'الأخ لأب', max: 20 },
      { key: 'paternalSisters', type: 'count', label: 'الأخت لأب', max: 20 },
      { key: 'uterine', type: 'count', label: 'الأخ/الأخت لأم', max: 20, note: 'الذكر والأنثى سواء' },
      { key: 'fullNephews', type: 'count', label: 'ابن الأخ الشقيق', max: 20 },
      { key: 'paternalNephews', type: 'count', label: 'ابن الأخ لأب', max: 20 }
    ] },
    { title: 'العمومة', ico: '⌘', fields: [
      { key: 'fullUncles', type: 'count', label: 'العم الشقيق', max: 20 },
      { key: 'paternalUncles', type: 'count', label: 'العم لأب', max: 20 },
      { key: 'fullUncleSons', type: 'count', label: 'ابن العم الشقيق', max: 20 },
      { key: 'paternalUncleSons', type: 'count', label: 'ابن العم لأب', max: 20 }
    ] }
  ];

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  /* بناء النموذج */
  GROUPS.forEach(function (g) {
    var d = el('details', { class: 'group' });
    if (g.open) d.setAttribute('open', '');
    var sum = el('summary', null, '<span class="ico">' + g.ico + '</span><span>' + g.title + '</span><span class="count" data-count-for="' + g.title + '">0</span>');
    d.appendChild(sum);
    var body = el('div', { class: 'group-body' });
    g.fields.forEach(function (f) {
      var wrap = el('div', { class: 'field' });
      if (f.type === 'bool') {
        wrap.innerHTML = '<label class="chk"><input type="checkbox" data-key="' + f.key + '"><span>' + f.label + '</span></label>';
      } else {
        wrap.innerHTML = '<span>' + f.label + (f.note ? '<small>' + f.note + '</small>' : '') + '</span>' +
          '<span class="stepper"><button type="button" data-step="-1" aria-label="أنقص">−</button>' +
          '<input type="number" min="0" max="' + f.max + '" value="0" data-key="' + f.key + '" inputmode="numeric" aria-label="' + f.label + '">' +
          '<button type="button" data-step="1" aria-label="أزد">+</button></span>';
      }
      body.appendChild(wrap);
    });
    d.appendChild(body);
    form.appendChild(d);
  });

  function readInput() {
    var o = M.emptyInput();
    form.querySelectorAll('[data-key]').forEach(function (inp) {
      var k = inp.getAttribute('data-key');
      o[k] = inp.type === 'checkbox' ? (inp.checked ? 1 : 0) : Math.max(0, parseInt(inp.value, 10) || 0);
    });
    o.estate = parseFloat(estateInput.value) || 0;
    return o;
  }
  function setInput(o) {
    form.querySelectorAll('[data-key]').forEach(function (inp) {
      var k = inp.getAttribute('data-key');
      if (inp.type === 'checkbox') inp.checked = !!o[k];
      else inp.value = o[k] || 0;
    });
    estateInput.value = o.estate || '';
  }
  function updateCounts() {
    var o = readInput(), total = 0;
    GROUPS.forEach(function (g) {
      var n = 0;
      g.fields.forEach(function (f) { n += (typeof o[f.key] === 'number' ? o[f.key] : 0); });
      total += n;
      var badge = form.querySelector('[data-count-for="' + g.title + '"]');
      if (badge) { badge.textContent = n; badge.className = 'count' + (n ? ' on' : ''); }
    });
    hint.textContent = total ? total + ' وارثًا مُدخلًا' : '';
  }

  /* أمثلة جاهزة */
  var EXAMPLES = [
    { t: 'زوجة وأم وأب وبنت', v: { wives: 1, mother: true, father: true, daughters: 1 } },
    { t: 'زوج وأخت شقيقة', v: { husband: 1, fullSisters: 1 } },
    { t: 'عول: زوج وأم وأخت شقيقة', v: { husband: 1, mother: true, fullSisters: 1 } },
    { t: 'رد: أم وبنت', v: { mother: true, daughters: 1 } },
    { t: 'حجب: ابن وأم وأخوان', v: { sons: 1, mother: true, fullBrothers: 2 } },
    { t: 'ابن وبنت وزوجة', v: { wives: 1, sons: 1, daughters: 1 } }
  ];
  var chips = document.getElementById('examples');
  EXAMPLES.forEach(function (ex) {
    var b = el('button', { type: 'button', class: 'chip' }, ex.t);
    b.addEventListener('click', function () {
      var o = M.emptyInput();
      Object.keys(ex.v).forEach(function (k) { o[k] = ex.v[k]; });
      setInput(o); updateCounts(); calculate();
    });
    chips.appendChild(b);
  });

  function money(n) { return n.toLocaleString('ar-EG', { maximumFractionDigits: 2 }) + ' ج.م'; }

  function calculate() {
    updateCounts();
    var input = readInput();
    var r = M.compute(input);
    var html = '';

    if (!r.hasHeirs) {
      html += '<div class="note">' + esc(r.notes[0] || 'لا يوجد وارث.') + '</div>';
      resultBox.innerHTML = html;
      return;
    }
    var stateText = r.state === 'عالت' ? 'عالت إلى ' + r.awlTo : r.state;
    html += '<div class="summary">' +
      '<div><b>' + r.asl + '</b><span>أصل المسألة</span></div>' +
      '<div><b>' + esc(stateText) + '</b><span>حالة المسألة</span></div>' +
      '<div><b>' + r.heirs.length + '</b><span>عدد الوارثين</span></div>' +
      '</div>';

    html += '<table><thead><tr><th>الوارث</th><th>النصيب</th><th>النسبة</th>' +
      (r.estate > 0 ? '<th>المبلغ</th>' : '') + '<th>الأساس</th></tr></thead><tbody>';
    r.heirs.forEach(function (h) {
      html += '<tr><td><b>' + esc(h.label) + '</b>' + (h.count > 1 ? ' <span class="kind">×' + h.count + '</span>' : '') + '</td>' +
        '<td class="frac">' + M.fmt(h.frac) + '</td>' +
        '<td>' + h.percent + '%</td>' +
        (r.estate > 0 ? '<td>' + money(h.amount) + '</td>' : '') +
        '<td><span class="reason">' + esc(h.why) + '</span> <span class="kind">' + esc(h.kind) + '</span></td></tr>';
    });
    html += '</tbody></table>';
    if (r.estate > 0) {
      html += '<p class="estate-out">قيمة التركة المدخلة: ' + money(r.estate) + ' — الأنصبة محسوبة منها بعد سداد الديون وتنفيذ الوصية.</p>';
    }

    if (r.blocked.length) {
      html += '<h3 class="section-title">المحجوبون</h3><ul class="blocked-list">';
      r.blocked.forEach(function (b) {
        html += '<li><b>' + esc(b.label) + '</b>' + (b.count > 1 ? ' (' + b.count + ')' : '') + ' — ' + esc(b.reason) + '</li>';
      });
      html += '</ul>';
    }

    html += '<h3 class="section-title">خطوات الحل</h3><ol class="steps">';
    r.steps.forEach(function (s) {
      html += '<li><h4>' + esc(s.title) + '</h4><ul>' + s.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></li>';
    });
    html += '</ol>';

    r.notes.forEach(function (n) { html += '<div class="note">' + esc(n) + '</div>'; });
    if (!r.notes.length) {
      html += '<div class="note info">النتيجة على المذهب الحنفي. راجع «عن الحاسبة» لحدود الاستخدام والحالات التي تحتاج قاضيًا أو مفتيًا.</div>';
    }

    html += '<div class="tools-row"><button class="btn btn-ghost" type="button" id="copy-btn">نسخ النتيجة</button>' +
      '<button class="btn btn-ghost" type="button" id="print-btn">طباعة / PDF</button></div>';

    resultBox.innerHTML = html;
    var copyBtn = document.getElementById('copy-btn');
    if (copyBtn) copyBtn.addEventListener('click', function () { copyResult(r); });
    var printBtn = document.getElementById('print-btn');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
  }

  function copyResult(r) {
    var lines = ['حاسبة الميراث الشرعي — النتيجة', 'أصل المسألة: ' + r.asl + ' — ' + r.state + (r.awlTo ? ' إلى ' + r.awlTo : ''), ''];
    r.heirs.forEach(function (h) { lines.push(h.label + (h.count > 1 ? ' (×' + h.count + ')' : '') + ': ' + M.fmt(h.frac) + ' = ' + h.percent + '%' + (r.estate > 0 ? ' = ' + money(h.amount) : '')); });
    if (r.blocked.length) { lines.push('', 'المحجوبون: ' + r.blocked.map(function (b) { return b.label + ' (' + b.reason + ')'; }).join('، ')); }
    var text = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        var b = document.getElementById('copy-btn'); if (b) { b.textContent = 'تم النسخ ✓'; setTimeout(function () { b.textContent = 'نسخ النتيجة'; }, 1800); }
      });
    } else {
      window.prompt('انسخ النتيجة:', text);
    }
  }

  /* أحداث */
  form.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-step]');
    if (!btn) return;
    var input = btn.parentElement.querySelector('input');
    var v = (parseInt(input.value, 10) || 0) + parseInt(btn.getAttribute('data-step'), 10);
    var max = parseInt(input.getAttribute('max'), 10) || 99;
    input.value = Math.min(max, Math.max(0, v));
    calculate();
  });
  form.addEventListener('change', calculate);
  form.addEventListener('input', function (e) { if (e.target.tagName === 'INPUT') calculate(); });
  estateInput.addEventListener('input', calculate);
  document.getElementById('calc-btn').addEventListener('click', calculate);
  document.getElementById('reset-btn').addEventListener('click', function () {
    setInput(M.emptyInput()); updateCounts();
    resultBox.innerHTML = '<div class="placeholder"><p>أدخل الورثة واضغط «احسب الأنصبة» لتظهر النتيجة هنا مع خطوات الحل.</p></div>';
    hint.textContent = '';
  });
  updateCounts();
})();
