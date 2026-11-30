const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const body = fs.readFileSync(process.env.APP || '/home/user/HelloWorld/whole-table.html', 'utf8'); fs.writeFileSync('page.html', '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>body{margin:0}[hidden]{display:none!important}</style></head><body>' + body + '</body></html>');
  await p.addInitScript(() => { window.PR = []; const sample = Object.assign(async () => ({ text: '' }), { limits: async () => ({ images: { maxCount: 4, maxInputBytes: 9e6, mediaTypes: ['image/jpeg', 'image/png'] } }), json: async pr => { window.PR.push(pr.slice(0, 60)); if (/Those figures are fixed/.test(pr)) return { protein: 20, fiber: 3, sodium: 600, satFat: 4 }; return { items: [{ who: 'partner', meal: 'lunch', what: '2 eggs', source: 'estimate', calories: 144, protein: 12, fiber: 0, sodium: 140, satFat: 3 }, { who: 'partner', meal: 'lunch', what: '1 slice toast', source: 'estimate', calories: 80, protein: 3, fiber: 2, sodium: 150, satFat: 0 }] }; } }); window.claude = { use: async n => n === 'sample' ? sample : null }; });
  await p.goto('file://' + process.cwd() + '/page.html'); await p.waitForTimeout(900);
  await p.evaluate(() => { const t = TODAY(), N = (c, pr) => ({ calories: c, protein: pr, fiber: 4, sodium: 300, satFat: 2 }); S.profiles = { chase: { name: 'Chase', sex: 'm', age: 30, weightLb: 147, heightFt: 5, heightIn: 10, activity: 'moderate' }, partner: { name: 'Kami', sex: 'f', age: 30, weightLb: 159.6, heightFt: 5, heightIn: 5, activity: 'light', goalWeight: 155 } };
    S.eaten = {}; for (let i = 0; i < 7; i++) { const d = addDays(t, -i); S.eaten[d] = { date: d, entries: [{ id: 'b' + i, who: 'partner', meal: 'breakfast', what: 'Muesli with berries', n: N(320, 10), est: true }, { id: 'l' + i, who: 'partner', meal: 'lunch', what: 'Chicken salad', n: N(480 + i * 40, 35), est: true, pm: 60 }, ...(i ? [{ id: 'd' + i, who: 'both', meal: 'dinner', what: 'Salmon and rice', n: N(620, 40) }] : [])] }; }
    const days = {}; let w = 166; for (let i = 40; i >= 1; i--) { const d = addDays(t, -i); w -= .15; days[d] = { wt: +w.toFixed(1), eat: i > 13 ? 1250 : undefined, burn: 2000 }; }
    S.household = { foods_partner: { list: [{ name: "Banana", serving: "1 medium", cal: 105, p: 1.3 }, { name: "Ezekiel 4:9 cinnamon raisin bread", serving: "1 slice (34 g)", cal: 80, p: 3, c: 18, fib: 2, fat: .5 }, { name: "Kirkland peanuts", serving: "1/4 cup (30 g)", cal: 170, p: 8, c: 6, fib: 3 }] }, kt_partner: { s: { goalWt: 155, goalDate: '2026-12-31', startDate: '2026-11-03', startWt: 166.5, cal: 1200, calFloor: 1000, protein: 60, fiber: 25, water: 80, calMode: 'auto', autoFrom: '2026-11-29', tdeeFrom: '', holidays: {} }, days } };
    ls('setup', 'done'); UI.tab = 'today'; UI.diaryWho = 'partner'; render(true); });
  /* Nothing writes the old history (household kt_<k>) over a whole session: Today and a wait, the food log, the weight page,
     Us, a goal-weight change three ways, a weigh-in and its removal, an import of a daily summary and its undo. */
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  await p.evaluate(() => { S.profiles.partner.lens = 'kt'; S.household.kt_chase = { s: { goalWt: 140 }, days: {} }; render(true);
    window.__w = []; const P0 = put, D0 = del; try { put = function (c, k) { window.__w.push(c + '/' + k); return P0.apply(this, arguments); }; del = function (c, k) { window.__w.push('del ' + c + '/' + k); return D0.apply(this, arguments); }; } catch (e) { }
    window.__kt0 = JSON.stringify([S.household.kt_partner, S.household.kt_chase]); });
  const step = async (name, fn, wait) => { await p.evaluate(fn); await p.waitForTimeout(wait || 250); };
  for (const k of ['partner', 'chase']) await step('today ' + k, `UI.tab = 'today'; UI.diaryWho = '${k}'; UI.foodlog = false; UI.bmi = null; render(true);`, 2000);
  await step('food log', () => { UI.foodlog = 'view'; render(true); }); await step('add', () => { UI.foodlog = 'add'; render(true); });
  await step('weight', () => { UI.foodlog = false; UI.bmi = 'partner'; render(true); });
  await step('goal 1', () => ACT.idealgoal({ dataset: { who: 'partner', v: '152' } }));
  await step('goal 2', () => { UI.bmi = null; UI.tab = 'us'; UI.usOpen = 'p-partner'; render(true); });
  const R0 = await p.evaluate(() => { const i = document.querySelector('[data-bind="profiles/partner/goalWeight"]'); if (!i) return 'no goal field'; i.value = '150'; i.dispatchEvent(new Event('change', { bubbles: true })); return prof('partner').goalWeight; });
  await step('weigh in', () => { UI.drafts['wt-chase'] = '146'; UI.wtT = { chase: 'am' }; ACT.weigh({ dataset: { who: 'chase' } }); });
  await step('unweigh', () => ACT.unweigh({ dataset: { who: 'chase', d: TODAY(), t: 'am' } }));
  const csv = 'Date,Weight (lb),Calories eaten,Calories burned,How calories were logged\n' + [3, 4, 5].map(i => `${new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)},16${i}.4,1500,2100,Items`).join('\n');
  const imp = await p.evaluate(async csv => { UI.tab = 'us'; UI.imp = { who: 'partner', name: 'daily.csv', text: csv, res: null }; await runImport(); const r = UI.imp.res; ACT.impapply(); const rec = S.household.imports.list[0]; const w = prof('partner').weights.length; ACT.impundo({ dataset: { id: rec.id } }); ACT.impundo({ dataset: { id: rec.id } }); return { w: r.weights.length, totals: r.totals, kt: 'kt' in r, before: w, after: prof('partner').weights.length }; }, csv);
  const W = await p.evaluate(() => ({ kt: window.__w.filter(x => /household\/kt_/.test(x)), same: JSON.stringify([S.household.kt_partner, S.household.kt_chase]) === window.__kt0, n: window.__w.length }));
  ok(R0 === 150, 'goal field: ' + R0);
  ok(imp.w === 3 && imp.totals === 3 && !imp.kt && imp.before - imp.after === 3, 'import and undo: ' + JSON.stringify(imp));
  ok(!W.kt.length && W.same, 'the old history was written: ' + JSON.stringify(W));
  ok(!errs.length, 'page errors: ' + errs.join(' | '));
  console.log(JSON.stringify({ writes: W.n, kt: W.kt, import: imp }), fails.length ? '\nFAIL\n' + fails.join('\n') : '\nPASS no kt_ writes over the session', errs.join('|') || 'no errors'); if (fails.length) process.exitCode = 1; await b.close(); })();
