/* حاسبة الميراث الشرعي — محرك الحساب (المذهب الحنفي)
   الفروض، العصبة، الحجب، العول، الرد، الجدات، الجد، العمريتان.
   كل الأنصبة كسور دقيقة (أعداد صحيحة). */
(function (root) {
  'use strict';

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function F(n, d) { if (d === undefined) d = 1; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
  function add(a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); }
  function sub(a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); }
  function mul(a, b) { return F(a.n * b.n, a.d * b.d); }
  function div(a, b) { return F(a.n * b.d, a.d * b.n); }
  function cmp(a, b) { var x = a.n * b.d, y = b.n * a.d; return x === y ? 0 : (x > y ? 1 : -1); }
  function isZero(a) { return a.n === 0; }
  var ZERO = F(0, 1), ONE = F(1, 1);

  function fmt(f) { return f.d === 1 ? String(f.n) : f.n + '/' + f.d; }
  function pct(f) { var v = (f.n / f.d) * 100; return (Math.round(v * 100) / 100); }
  function lcm(a, b) { return a / gcd(a, b) * b; }

  var LABELS = {
    husband: 'الزوج', wives: 'الزوجة', father: 'الأب', mother: 'الأم',
    grandfather: 'الجد (أب الأب)', grandmothers: 'الجدة',
    sons: 'الابن', daughters: 'البنت', grandsons: 'ابن الابن', granddaughters: 'بنت الابن',
    fullBrothers: 'الأخ الشقيق', fullSisters: 'الأخت الشقيقة',
    paternalBrothers: 'الأخ لأب', paternalSisters: 'الأخت لأب',
    uterine: 'الأخ/الأخت لأم',
    fullNephews: 'ابن الأخ الشقيق', paternalNephews: 'ابن الأخ لأب',
    fullUncles: 'العم الشقيق', paternalUncles: 'العم لأب',
    fullUncleSons: 'ابن العم الشقيق', paternalUncleSons: 'ابن العم لأب'
  };

  function emptyInput() {
    var o = { husband: 0, wives: 0, father: false, mother: false, grandfather: false, grandmothers: 0,
      sons: 0, daughters: 0, grandsons: 0, granddaughters: 0,
      fullBrothers: 0, fullSisters: 0, paternalBrothers: 0, paternalSisters: 0, uterine: 0,
      fullNephews: 0, paternalNephews: 0, fullUncles: 0, paternalUncles: 0,
      fullUncleSons: 0, paternalUncleSons: 0, estate: 0 };
    return o;
  }
  function num(v) { var n = parseInt(v, 10); return isNaN(n) || n < 0 ? 0 : n; }
  function norm(inp) {
    var o = emptyInput();
    o.husband = num(inp.husband) ? 1 : 0;
    o.wives = Math.min(4, num(inp.wives));
    o.father = !!inp.father; o.mother = !!inp.mother; o.grandfather = !!inp.grandfather;
    o.grandmothers = Math.min(6, num(inp.grandmothers));
    ['sons', 'daughters', 'grandsons', 'granddaughters', 'fullBrothers', 'fullSisters',
      'paternalBrothers', 'paternalSisters', 'uterine', 'fullNephews', 'paternalNephews',
      'fullUncles', 'paternalUncles', 'fullUncleSons', 'paternalUncleSons'].forEach(function (k) {
      o[k] = num(inp[k]);
    });
    o.estate = Math.max(0, parseFloat(inp.estate) || 0);
    return o;
  }

  function compute(input) {
    var h = norm(input);
    var s = {}, blocked = [], steps = [], notes = [];
    Object.keys(h).forEach(function (k) { s[k] = h[k]; });

    function blk(key, reason) {
      if (!s[key]) return;
      blocked.push({ key: key, label: LABELS[key], count: (typeof s[key] === 'number' ? s[key] : 1), reason: reason });
      s[key] = 0;
    }

    /* ============ 1) الحجب ============ */
    if (s.sons > 0) { blk('grandsons', 'محجوب بالابن'); blk('granddaughters', 'محجوبة بالابن'); }
    if (s.daughters >= 2 && s.granddaughters > 0 && s.grandsons === 0) {
      blk('granddaughters', 'محجوبة باستيفاء البنات للثلثين');
    }
    if (s.father) blk('grandfather', 'محجوب بالأب');
    if (s.mother) blk('grandmothers', 'محجوبة بالأم');

    var maleDesc = s.sons > 0 || s.grandsons > 0;
    var anyDesc = maleDesc || s.daughters > 0 || s.granddaughters > 0;

    var umeBlock = anyDesc ? 'محجوب بالفرع الوارث' : (s.father ? 'محجوب بالأب' : (s.grandfather ? 'محجوب بالجد' : null));
    if (umeBlock) blk('uterine', umeBlock);

    var sibBlock = s.sons > 0 ? 'محجوب بالابن'
      : s.grandsons > 0 ? 'محجوب بابن الابن'
      : s.father ? 'محجوب بالأب'
      : s.grandfather ? 'محجوب بالجد على المذهب الحنفي' : null;
    if (sibBlock) { ['fullBrothers', 'fullSisters', 'paternalBrothers', 'paternalSisters'].forEach(function (k) { blk(k, sibBlock); }); }

    if (s.fullBrothers > 0) { blk('paternalBrothers', 'محجوب بالأخ الشقيق'); blk('paternalSisters', 'محجوبة بالأخ الشقيق'); }
    else if (s.fullSisters >= 2 && s.paternalBrothers === 0) { blk('paternalSisters', 'محجوبة باستيفاء الأختين الشقيقتين للثلثين'); }

    var asabaBlock = s.sons > 0 ? 'محجوب بالابن'
      : s.grandsons > 0 ? 'محجوب بابن الابن'
      : s.father ? 'محجوب بالأب'
      : s.grandfather ? 'محجوب بالجد'
      : s.fullBrothers > 0 ? 'محجوب بالأخ الشقيق'
      : s.paternalBrothers > 0 ? 'محجوب بالأخ لأب' : null;
    if (asabaBlock) {
      ['fullNephews', 'paternalNephews', 'fullUncles', 'paternalUncles', 'fullUncleSons', 'paternalUncleSons'].forEach(function (k) { blk(k, asabaBlock); });
    } else {
      if (s.fullNephews > 0) blk('paternalNephews', 'محجوب بابن الأخ الشقيق');
      if (s.fullNephews > 0 || s.paternalNephews > 0) {
        ['fullUncles', 'paternalUncles', 'fullUncleSons', 'paternalUncleSons'].forEach(function (k) { blk(k, 'محجوب بابن الأخ'); });
      } else {
        if (s.fullUncles > 0) blk('paternalUncles', 'محجوب بالعم الشقيق');
        if (s.fullUncles > 0 || s.paternalUncles > 0) {
          ['fullUncleSons', 'paternalUncleSons'].forEach(function (k) { blk(k, 'محجوب بالعم'); });
        } else if (s.fullUncleSons > 0) { blk('paternalUncleSons', 'محجوب بابن العم الشقيق'); }
      }
    }

    if (blocked.length) {
      steps.push({ title: 'الحجب', lines: blocked.map(function (b) {
        return b.label + (b.count > 1 ? ' (' + b.count + ')' : '') + ': ' + b.reason;
      }) });
    }

    /* ============ 2) الفروض ============ */
    var fard = {}, shares = {}, total = ZERO, rem = ZERO;
    function setF(key, frac, why) { fard[key] = { f: frac, why: why }; }
    var spouseShare = s.husband ? (anyDesc ? F(1, 4) : F(1, 2)) : (s.wives ? (anyDesc ? F(1, 8) : F(1, 4)) : ZERO);
    var spousePresent = !!(s.husband || s.wives);

    if (s.husband) setF('husband', anyDesc ? F(1, 4) : F(1, 2), anyDesc ? 'الربع لوجود الفرع الوارث' : 'النصف لعدم الفرع الوارث');
    if (s.wives) setF('wives', anyDesc ? F(1, 8) : F(1, 4), anyDesc ? 'الثمن لوجود الفرع الوارث' : 'الربع لعدم الفرع الوارث');
    if (s.father && anyDesc) setF('father', F(1, 6), maleDesc ? 'السدس مع الفرع الوارث الذكر' : 'السدس مع الفرع الوارث الأنثى، والباقي تعصيبًا');
    if (s.grandfather && anyDesc) setF('grandfather', F(1, 6), maleDesc ? 'السدس مع الفرع الوارث الذكر، والجد كالأب عند عدمه' : 'السدس مع الفرع الوارث الأنثى، والباقي تعصيبًا، والجد كالأب عند عدمه');
    if (s.grandmothers) setF('grandmothers', F(1, 6), 'السدس للجدة أو الجدات عند عدم الأم، يقسم بينهن بالتساوي');

    var sibCount = s.fullBrothers + s.fullSisters + s.paternalBrothers + s.paternalSisters + s.uterine;
    var allSibInput = h.fullBrothers + h.fullSisters + h.paternalBrothers + h.paternalSisters + h.uterine;
    if (s.mother) {
      var others = ['grandfather', 'grandmothers', 'sons', 'daughters', 'grandsons', 'granddaughters',
        'fullBrothers', 'fullSisters', 'paternalBrothers', 'paternalSisters', 'uterine',
        'fullNephews', 'paternalNephews', 'fullUncles', 'paternalUncles', 'fullUncleSons', 'paternalUncleSons'
      ].filter(function (k) { return s[k] > 0; });
      if (anyDesc) setF('mother', F(1, 6), 'السدس لوجود الفرع الوارث');
      else if (sibCount >= 2) setF('mother', F(1, 6), 'السدس لوجود اثنين من الإخوة أو أكثر');
      else if (s.father && spousePresent && others.length === 0) {
        setF('mother', mul(F(1, 3), sub(ONE, spouseShare)), 'ثلث الباقي بعد فرض الزوجية (مسألة العمريتين)');
        steps.push({ title: 'مسألة العمريتين', lines: ['الأم هنا تأخذ ثلث الباقي بعد فرض الزوجية، لا ثلث التركة كلها.'] });
      } else setF('mother', F(1, 3), 'الثلث لعدم الفرع الوارث وعدم الاثنين من الإخوة');
      if (!anyDesc && s.father && allSibInput >= 2 && sibCount === 0) {
        notes.push('الأخوان أو أكثر موجودون لكنهم محجوبون بالأب. الحنفية يحجبون الأم إلى السدس لوجودهم، والجمهور على أن المحجوب بالأب لا يؤثر فتبقى الأم على الثلث. اعرض المسألة على مفتٍ.');
      }
    }

    if (s.daughters > 0 && s.sons === 0) {
      if (s.daughters === 1) setF('daughters', F(1, 2), 'النصف للبنت الواحدة');
      else setF('daughters', F(2, 3), 'الثلثان للبنتين فأكثر');
    }
    if (s.granddaughters > 0 && s.grandsons === 0) {
      if (s.daughters === 0) {
        if (s.granddaughters === 1) setF('granddaughters', F(1, 2), 'النصف لبنت الابن الواحدة');
        else setF('granddaughters', F(2, 3), 'الثلثان لبنات الابن');
      } else if (s.daughters === 1) setF('granddaughters', F(1, 6), 'السدس تكملة الثلثين مع بنت الصلب الواحدة');
    }
    var withDaughters = s.daughters > 0 || s.granddaughters > 0;
    if (s.fullSisters > 0 && s.fullBrothers === 0 && !withDaughters) {
      if (s.fullSisters === 1) setF('fullSisters', F(1, 2), 'النصف للأخت الشقيقة الواحدة');
      else setF('fullSisters', F(2, 3), 'الثلثان للأختين الشقيقتين فأكثر');
    }
    if (s.paternalSisters > 0 && s.paternalBrothers === 0 && s.fullBrothers === 0) {
      if (s.fullSisters === 1 && !withDaughters) setF('paternalSisters', F(1, 6), 'السدس تكملة الثلثين مع الشقيقة الواحدة');
      else if (s.fullSisters === 0 && !withDaughters) {
        if (s.paternalSisters === 1) setF('paternalSisters', F(1, 2), 'النصف للأخت لأب الواحدة');
        else setF('paternalSisters', F(2, 3), 'الثلثان للأختين لأب فأكثر');
      }
    }
    if (s.uterine > 0) {
      if (s.uterine === 1) setF('uterine', F(1, 6), 'السدس للواحد من الإخوة لأم');
      else setF('uterine', F(1, 3), 'الثلث للاثنين فأكثر من الإخوة لأم يقسم بينهم بالتساوي');
    }
    Object.keys(fard).forEach(function (k) { shares[k] = { f: fard[k].f, kind: 'فرض', why: fard[k].why }; total = add(total, fard[k].f); });
    rem = sub(ONE, total);

    /* ============ 3) العصبة ============ */
    var zeroAsaba = [];
    function addAsaba(key, frac, why) {
      if (cmp(frac, ZERO) <= 0) { return; }
      if (!shares[key]) shares[key] = { f: ZERO, kind: 'تعصيب', why: why };
      shares[key].f = add(shares[key].f, frac);
      shares[key].kind = shares[key].kind === 'فرض' ? 'فرض وتعصيب' : 'تعصيب';
      shares[key].why = shares[key].kind === 'فرض وتعصيب' ? (fard[key].why + ' + الباقي تعصيبًا') : why;
      total = add(total, frac);
      rem = sub(rem, frac);
    }
    function split(mKey, fKey, males, females, base) {
      var units = males * 2 + females;
      if (males > 0) addAsaba(mKey, mul(base, F(males * 2, units)), 'الباقي تعصيبًا، للذكر مثل حظ الأنثيين');
      if (females > 0) addAsaba(fKey, mul(base, F(females, units)), 'الباقي تعصيبًا مع الأخ، للذكر مثل حظ الأنثيين');
    }
    if (cmp(rem, ZERO) > 0) {
      if (s.sons > 0) split('sons', 'daughters', s.sons, s.daughters, rem);
      else if (s.grandsons > 0) split('grandsons', 'granddaughters', s.grandsons, s.granddaughters, rem);
      else if (s.father) addAsaba('father', rem, 'الباقي تعصيبًا للأب');
      else if (s.grandfather) addAsaba('grandfather', rem, 'الباقي تعصيبًا للجد');
      else if (s.fullBrothers > 0) split('fullBrothers', 'fullSisters', s.fullBrothers, s.fullSisters, rem);
      else if (s.fullSisters > 0 && withDaughters) addAsaba('fullSisters', rem, 'الباقي تعصيبًا للأخوات الشقيقات مع البنات (عصبة مع الغير)');
      else if (s.paternalBrothers > 0) split('paternalBrothers', 'paternalSisters', s.paternalBrothers, s.paternalSisters, rem);
      else if (s.paternalSisters > 0 && withDaughters) addAsaba('paternalSisters', rem, 'الباقي تعصيبًا للأخوات لأب مع البنات (عصبة مع الغير)');
      else if (s.fullNephews > 0) addAsaba('fullNephews', rem, 'الباقي تعصيبًا لابن الأخ الشقيق');
      else if (s.paternalNephews > 0) addAsaba('paternalNephews', rem, 'الباقي تعصيبًا لابن الأخ لأب');
      else if (s.fullUncles > 0) addAsaba('fullUncles', rem, 'الباقي تعصيبًا للعم الشقيق');
      else if (s.paternalUncles > 0) addAsaba('paternalUncles', rem, 'الباقي تعصيبًا للعم لأب');
      else if (s.fullUncleSons > 0) addAsaba('fullUncleSons', rem, 'الباقي تعصيبًا لابن العم الشقيق');
      else if (s.paternalUncleSons > 0) addAsaba('paternalUncleSons', rem, 'الباقي تعصيبًا لابن العم لأب');
    }
    ['fullBrothers', 'fullSisters', 'paternalBrothers', 'paternalSisters', 'fullNephews', 'paternalNephews',
      'fullUncles', 'paternalUncles', 'fullUncleSons', 'paternalUncleSons', 'daughters', 'granddaughters', 'sons', 'grandsons'
    ].forEach(function (k) { if (s[k] > 0 && !shares[k]) zeroAsaba.push({ key: k, label: LABELS[k], count: s[k] }); });

    /* ============ 4) أصل المسألة والعول والرد ============ */
    var asl = 1;
    Object.keys(shares).forEach(function (k) { asl = lcm(asl, shares[k].f.d); });
    var sumNum = 0;
    Object.keys(shares).forEach(function (k) { sumNum += shares[k].f.n * (asl / shares[k].f.d); });
    var state = 'مستقيمة', awlTo = 0, raddApplied = false;
    if (sumNum > asl) {
      state = 'عالت'; awlTo = sumNum;
      Object.keys(shares).forEach(function (k) { shares[k].f = F(shares[k].f.n * (asl / shares[k].f.d), awlTo); });
      total = ONE; rem = ZERO;
      steps.push({ title: 'العول', lines: ['مجموع الفروض أكبر من أصل المسألة، فعالت المسألة من ' + asl + ' إلى ' + awlTo + '، ونقص نصيب كل وارث بنسبة واحدة.'] });
    } else if (cmp(total, ONE) < 0) {
      var nonSpouse = Object.keys(shares).filter(function (k) { return k !== 'husband' && k !== 'wives' && cmp(shares[k].f, ZERO) > 0; });
      var leftover = sub(ONE, total);
      if (nonSpouse.length > 0) {
        var sumNS = nonSpouse.reduce(function (a, k) { return add(a, shares[k].f); }, ZERO);
        nonSpouse.forEach(function (k) { shares[k].f = add(shares[k].f, mul(leftover, div(shares[k].f, sumNS))); });
        total = ONE; rem = ZERO; raddApplied = true; state = 'ردّت';
        steps.push({ title: 'الرد', lines: ['بقي بعد الفروض ' + fmt(leftover) + ' من التركة ولا عصبة، فيُرَد الباقي على أصحاب الفروض غير الزوجية بنسبة فروضهم (المذهب الحنفي).'] });
      } else {
        state = 'باقٍ لذوي الأرحام';
        notes.push('لا يوجد وارث إلا الزوجية، والباقي (' + fmt(leftover) + ') لذوي الأرحام أو بيت المال. المسألة تحتاج مراجعة.');
      }
    }

    /* مسألة المشركة (الحمارية) على المذهب الحنفي */
    var isMusharrika = s.husband === 1 && (s.mother || s.grandmothers > 0) && s.uterine >= 2 &&
      s.fullBrothers >= 1 && s.fullSisters === 0 && !anyDesc && !s.father && !s.grandfather &&
      !s.fullNephews && !s.paternalNephews && !s.fullUncles && !s.paternalUncles && !s.fullUncleSons && !s.paternalUncleSons && !s.paternalBrothers && !s.paternalSisters;
    if (isMusharrika) {
      var heads = s.uterine + s.fullBrothers;
      shares['uterine'] = { f: F(s.uterine, 3 * heads), kind: 'فرض', why: 'يقاسم الإخوة لأم الإخوة الأشقاء في ثلث التركة بالتساوي (مسألة المشركة)' };
      shares['fullBrothers'] = { f: F(s.fullBrothers, 3 * heads), kind: 'تعصيب', why: 'مقاسمة الإخوة لأم في الثلث (مسألة المشركة على المذهب الحنفي)' };
      total = ONE; rem = ZERO; raddApplied = false; state = 'مستقيمة';
      steps.push({ title: 'مسألة المشركة', lines: ['الثلث الباقي بعد الزوج والأم يقسم بالتساوي بين الإخوة لأم والإخوة الأشقاء رؤوسًا، وهو قول علي رضي الله عنه والمعمول به عند الحنفية.'] });
    }

    /* ============ 5) تجميع النتيجة ============ */
    var heirs = Object.keys(shares).filter(function (k) { return cmp(shares[k].f, ZERO) > 0; }).map(function (k) {
      var cnt = typeof s[k] === 'number' ? s[k] : 1;
      return { key: k, label: LABELS[k], count: cnt, frac: shares[k].f, kind: shares[k].kind, why: shares[k].why,
        percent: pct(shares[k].f), amount: h.estate > 0 ? Math.round(shares[k].f.n / shares[k].f.d * h.estate * 100) / 100 : 0 };
    });
    heirs.sort(function (a, b) { return cmp(b.frac, a.frac); });

    if (zeroAsaba.length && heirs.length) {
      notes.push('عصبة موجودون لكن لم يبقَ لهم شيء لأن الفروض استغرقت التركة: ' + zeroAsaba.map(function (z) { return z.label; }).join('، ') + '.');
    }
    if (!heirs.length) {
      notes.push('لا يوجد وارث من الأصول والفروع والإخوة المدخلين. التركة في هذه الحالة لذوي الأرحام ثم بيت المال، والمسألة تحتاج مراجعة.');
    }
    if (s.husband && s.uterine >= 2 && s.fullBrothers > 0 && !anyDesc && !s.father && !s.grandfather && s.fullSisters > 0) {
      notes.push('هذه صورة مسألة المشركة (الحمارية): الحنفية يقاسمون الإخوة الأشقاء الإخوة لأم في الثلث، والجمهور على أن الأشقاء لا شيء لهم. النتيجة المعروضة على ظاهر الترتيب العام، فاعرض المسألة على مفتٍ.');
    }
    if (s.grandfather && (h.fullBrothers || h.fullSisters || h.paternalBrothers || h.paternalSisters)) {
      notes.push('الجد مع الإخوة: على المذهب الحنفي (المعمول به في مصر) الجد يحجب الإخوة. وعند المالكية والشافعية يقاسمهم، وعند الحنابلة يأخذ الأفضل له. المسألة تحتاج مراجعة إذا أردت مذهبًا آخر.');
    }
    if (h.wives > 4) notes.push('أكثر من أربع زوجات غير ممكن شرعًا، فحُسبت أربع فقط.');

    if (state === 'عالت') {
      steps.push({ title: 'أصل المسألة', lines: ['أصل المسألة ' + asl + '، ومجموع الأنصبة ' + awlTo + ' سهمًا، فعالت إلى ' + awlTo + '.'] });
    } else if (raddApplied) {
      steps.push({ title: 'أصل المسألة', lines: ['أصل المسألة ' + asl + '، ثم رُدّ الباقي على أصحاب الفروض.'] });
    } else if (heirs.length) {
      steps.push({ title: 'أصل المسألة', lines: ['أصل المسألة ' + asl + '.'] });
    }
    steps.push({ title: 'توزيع الأنصبة', lines: heirs.map(function (x) {
      return x.label + (x.count > 1 ? ' (' + x.count + ')' : '') + ': ' + fmt(x.frac) + ' — ' + x.percent + '% (' + x.kind + ')';
    }) });

    return {
      input: h, heirs: heirs, blocked: blocked, zeroAsaba: zeroAsaba, steps: steps, notes: notes,
      asl: asl, awlTo: awlTo, state: state, estate: h.estate,
      total: heirs.reduce(function (a, x) { return add(a, x.frac); }, ZERO),
      hasHeirs: heirs.length > 0
    };
  }

  var api = { compute: compute, emptyInput: emptyInput, labels: LABELS, fmt: fmt, F: F };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Merath = api;
})(typeof window !== 'undefined' ? window : this);
