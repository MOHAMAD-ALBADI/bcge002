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
