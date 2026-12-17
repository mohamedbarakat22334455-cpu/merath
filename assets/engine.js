/* No calculation engine while paused. */
if (typeof window !== "undefined") delete window.Merath;
/* Disable controls and remove old results for visitors with an older HTML page. */
(function () {
  'use strict';
  function pause() {
    var calc = document.getElementById('calc');
    if (!calc || calc.hasAttribute('data-calculation-paused')) return;
    calc.setAttribute('data-calculation-paused', '');
    calc.className = 'wrap wizard';
    calc.replaceChildren();
    var section = document.createElement('section');
    section.className = 'card';
    var body = document.createElement('div');
    body.className = 'card-body';
    var title = document.createElement('h2');
    title.textContent = 'حساب الميراث متوقف مؤقتًا';
    var notice = document.createElement('p');
    notice.textContent = 'وقفنا الحساب مؤقتًا عشان نراجع دقة النتائج. الشرح والمراجع لسه متاحين. دلوقتي مفيش حساب للأنصبة أو نسخ أو طباعة للنتائج. لو عندك تركة فعلية، ما تعتمدش على أي نتيجة قديمة من الموقع؛ راجع دار الإفتاء أو المحكمة المختصة قبل القسمة.';
    var link = document.createElement('a');
    link.href = 'about.html';
    link.textContent = 'المراجع وحدود الاستخدام';
    body.append(title, notice, link);
    section.appendChild(body);
    calc.appendChild(section);
    var chip = document.querySelector('.hero .pill');
    if (chip) chip.textContent = 'شرح تعليمي';
    var heroTitle = document.querySelector('.hero h1');
    if (heroTitle) heroTitle.textContent = 'حاسبة الميراث';
    var intro = document.querySelector('.hero p');
    if (intro) intro.textContent = 'الشرح والمراجع متاحان. الحساب متوقف مؤقتًا للمراجعة.';
    var article = document.querySelector('.guide');
    if (article) article.hidden = true;
    var footer = document.querySelector('.site-footer span');
    if (footer) footer.textContent = 'حساب الأنصبة متوقف مؤقتًا للمراجعة.';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pause, { once: true });
  else pause();
})();
