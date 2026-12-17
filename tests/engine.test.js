/* اختبارات محرك الحاسبة — تُشغَّل بـ node tests/engine.test.js */
const M = require('../assets/engine.js');
let pass = 0, fail = 0;
function eq(name, input, expected, extra) {
  const r = M.compute(input);
  const got = {};
  r.heirs.forEach(h => { got[h.key] = M.fmt(h.frac); });
  const exp = expected;
  const keys = new Set([...Object.keys(got), ...Object.keys(exp)]);
  let ok = true;
  keys.forEach(k => { if ((got[k] || '0') !== (exp[k] || '0')) ok = false; });
  if (extra) ok = ok && extra(r);
  if (ok) { pass++; console.log('  ok   ' + name + '  ' + JSON.stringify(got)); }
  else { fail++; console.log('  FAIL ' + name + '\n       got ' + JSON.stringify(got) + '\n       exp ' + JSON.stringify(exp)); }
}

console.log('حالات معروفة الإجابة:');
eq('زوجة وأم وأب وبنت', { wives: 1, mother: true, father: true, daughters: 1 },
  { wives: '1/8', mother: '1/6', father: '5/24', daughters: '1/2' });
eq('زوج وأخت شقيقة', { husband: 1, fullSisters: 1 }, { husband: '1/2', fullSisters: '1/2' });
eq('عول: زوج وأم وأخت شقيقة', { husband: 1, mother: true, fullSisters: 1 },
  { husband: '3/8', mother: '1/4', fullSisters: '3/8' }, r => r.state === 'عالت' && r.asl === 6 && r.awlTo === 8);
eq('عول: زوج وأختان شقيقتان وأم', { husband: 1, mother: true, fullSisters: 2 },
  { husband: '3/8', mother: '1/8', fullSisters: '1/2' }, r => r.state === 'عالت' && r.asl === 6 && r.awlTo === 8);
eq('رد: أم وبنت', { mother: true, daughters: 1 }, { mother: '1/4', daughters: '3/4' }, r => r.state === 'ردّت');
eq('رد: زوجة وبنت', { wives: 1, daughters: 1 }, { wives: '1/8', daughters: '7/8' });
eq('حجب: أم وأب وابن', { mother: true, father: true, sons: 1 },
  { mother: '1/6', father: '1/6', sons: '2/3' }, r => r.blocked.length === 0);
eq('حجب: ابن يحجب الأخ والعم', { sons: 1, mother: true, fullBrothers: 2, fullUncles: 1 },
  { sons: '5/6', mother: '1/6' }, r => r.blocked.length >= 2);
eq('حجب: الأب يحجب الجد والإخوة', { father: true, grandfather: true, fullBrothers: 1, mother: true },
  { father: '2/3', mother: '1/3' }, r => r.blocked.some(b => b.key === 'grandfather') && r.blocked.some(b => b.key === 'fullBrothers'));
eq('حجب: الأم تحجب الجدة', { mother: true, grandmothers: 2, daughters: 1 }, { mother: '1/4', daughters: '3/4' },
  r => r.blocked.some(b => b.key === 'grandmothers'));
eq('عمريتان: زوج وأم وأب', { husband: 1, mother: true, father: true },
  { husband: '1/2', mother: '1/6', father: '1/3' });
eq('عمريتان: زوجة وأم وأب', { wives: 1, mother: true, father: true },
  { wives: '1/4', mother: '1/4', father: '1/2' });
eq('بنت وبنت ابن وابن ابن', { daughters: 1, granddaughters: 1, grandsons: 1 },
  { daughters: '1/2', granddaughters: '1/6', grandsons: '1/3' });
eq('بنتان تحجبان بنت الابن', { daughters: 2, granddaughters: 1 }, { daughters: '1' },
  r => r.blocked.some(b => b.key === 'granddaughters'));
eq('شقيقة وأخت لأب', { fullSisters: 1, paternalSisters: 1 }, { fullSisters: '3/4', paternalSisters: '1/4' });
eq('أختان شقيقتان وأخت لأب', { fullSisters: 2, paternalSisters: 1 }, { fullSisters: '1' },
  r => r.blocked.some(b => b.key === 'paternalSisters'));
eq('بنت وأخت شقيقة (عصبة مع الغير)', { daughters: 1, fullSisters: 1 }, { daughters: '1/2', fullSisters: '1/2' });
eq('ابن وبنت وأم', { sons: 1, daughters: 1, mother: true }, { sons: '5/9', daughters: '5/18', mother: '1/6' });
eq('زوج وأخوان لأم وأم', { husband: 1, mother: true, uterine: 2 },
  { husband: '1/2', mother: '1/6', uterine: '1/3' });
eq('الجد يحجب الإخوة (حنفي)', { grandfather: true, fullBrothers: 2, fullSisters: 1 },
  { grandfather: '1' }, r => r.notes.length > 0);
eq('مشركة', { husband: 1, mother: true, uterine: 2, fullBrothers: 2 },
  { husband: '1/2', mother: '1/6', uterine: '1/6', fullBrothers: '1/6' });
eq('جدة وبنت وزوج', { grandmothers: 1, daughters: 1, husband: 1 },
  { grandmothers: '3/16', daughters: '9/16', husband: '1/4' });
eq('بنت وعم شقيق', { daughters: 1, fullUncles: 1 }, { daughters: '1/2', fullUncles: '1/2' });
eq('زوجة فقط', { wives: 1 }, { wives: '1/4' }, r => r.notes.length > 0);
eq('أم فقط', { mother: true }, { mother: '1' });

console.log('\n' + pass + ' ناجح، ' + fail + ' فاشل');
process.exit(fail ? 1 : 0);
