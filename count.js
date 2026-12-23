// عدّاد مجهول: أرقام فقط، بدون أسماء أو إجابات. مستقل عن الاختبار، وأي خطأ هنا لا يؤثر عليه.
(() => {
  const API = 'https://abacus.jasoncameron.dev/hit/mohamad-albadi-bcge002/', K = 'bcge002.';
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(K + k)) ?? d; } catch { return d; } };
  const write = c => localStorage.setItem(K + 'count', JSON.stringify(c));
  const hit = async key => { const r = await fetch(API + key, { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw 0; };
  let wait = 6000;
  const run = async () => {
    try {
      const c = read('count', {});
      write(c); // إذا كان التخزين غير متاح نتوقف هنا، حتى لا يتكرر العد
      if (c.skip) return;
      if (!c.visitor) { await hit('visitors'); c.visitor = 1; write(c); }
      const done = read('hist', []).filter(h => !h.redo && h.t > (c.last || 0));
      if (!c.starter && (read('exam3', null) || done.length)) { await hit('starters'); c.starter = 1; write(c); }
      if (!c.tester && done.length) { await hit('testers'); c.tester = 1; write(c); }
      for (const h of done.slice(-5)) { await hit('exams'); c.last = h.t; write(c); }
      wait = 6000;
    } catch { wait = Math.min(wait * 1.5, 30000); } // الخدمة مشغولة: نهدّي ونعيد لاحقًا
    finally { setTimeout(run, wait * (1 + Math.random())); }
  };
  setTimeout(run, 1500 + Math.random() * 2000);
})();

// أرقام الصفحة الرئيسية: من العدّاد الفعلي. إذا تعذّر جلبها ما يظهر شيء.
(() => {
  const K = 'bcge002.live', box = document.getElementById('live');
  if (!box) return;
  const word = (n, one, two, few, many, hundred) => { const m = n % 100; return n === 1 ? one : n === 2 ? two : m >= 3 && m <= 10 ? few : m >= 11 ? many : hundred; };
  const draw = d => {
    if (!(d.visitors > 0)) return;
    const cell = (n, t) => { const e = document.createElement('div'), b = document.createElement('b'); b.textContent = n; e.append(b, t); return e; };
    box.replaceChildren(cell(d.visitors, word(d.visitors, 'جهاز', 'جهازان', 'أجهزة', 'جهازًا', 'جهاز') + ' دخل الموقع'.replace('دخل', d.visitors % 100 >= 3 && d.visitors % 100 <= 10 ? 'دخلت' : 'دخل')),
      cell(d.exams, word(d.exams, 'اختبار مكتمل', 'اختباران مكتملان', 'اختبارات مكتملة', 'اختبارًا مكتملًا', 'اختبار مكتمل')));
  };
  const get = async k => { const r = await fetch('https://abacus.jasoncameron.dev/get/mohamad-albadi-bcge002/' + k, { cache: 'no-store', signal: AbortSignal.timeout(8000) }); if (r.status === 404) return 0; if (!r.ok) throw 0; return +(await r.json()).value; };
  let old = {};
  try { old = JSON.parse(localStorage.getItem(K)) || {}; } catch {}
  draw(old);
  const load = async tries => {
    try {
      const d = { visitors: await get('visitors'), exams: await get('exams'), t: Date.now() };
      draw(d);
      try { localStorage.setItem(K, JSON.stringify(d)); } catch {}
    } catch { if (tries) setTimeout(() => load(tries - 1), 12000 + Math.random() * 10000); }
  };
  if (!(Date.now() - old.t < 60000)) setTimeout(() => load(3), 3500);
})();
