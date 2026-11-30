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
  /* fixes from the earlier review, on "ours" only (the tracker-view cases H1, H2, H5, H17, H18 went with the tracker view) */
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  const R = {};
  R.t = await p.evaluate(async () => { const R = {}, T = [], ot = window.toast; window.toast = (m, u) => { T.push(m); return ot(m, u); }; const wait = ms => new Promise(r => setTimeout(r, ms)), last = () => T[T.length - 1];
    const puts = [], P0 = put; try { put = function (c, k) { puts.push(c + '/' + k); return P0.apply(this, arguments); }; } catch (e) { }
    // H4 a goal weight is set in one place only: the profile. The old history is never written
    const kt0 = JSON.stringify(S.household.kt_partner); ACT.idealgoal({ dataset: { who: 'partner', v: '152' } }); R.h4 = [prof('partner').goalWeight, prof('partner').goalSetOn === TODAY(), JSON.stringify(S.household.kt_partner) === kt0, puts.filter(x => /^household\/kt_/.test(x))];
    ACT.idealgoal({ dataset: { who: 'partner', v: '155' } });
    // H7 removing the only weigh-in restores the earlier weight
    const t = TODAY(); put('profiles', 'chase', { ...prof('chase'), weights: [], weightLb: 147 }); UI.drafts['wt-chase'] = '150'; UI.wtT = { chase: 'am' }; ACT.weigh({ dataset: { who: 'chase' } }); R.h7a = prof('chase').weightLb; ACT.unweigh({ dataset: { who: 'chase', d: t, t: 'am' } }); R.h7 = prof('chase').weightLb;
    // H22 + H23 toasts
    UI.diaryWho = 'partner'; roomToast(t, 'snack', 'partner', '100 kcal added'); await wait(60); R.h23 = last();
    roomToast(addDays(t, -2), 'snack', 'partner', '150 kcal added'); await wait(60); R.h26 = last();
    // H31 weight once
    const ed = clone(S.eaten[t]); ed.entries[0] = { ...ed.entries[0], what: 'Muesli with berries 85 g', g: 85 }; put('eaten', t, ed); render(true);
    // H25 delete during a pending clear-day still has undo
    UI.confirm = 'daypartner'; UNDO = null; ACT.delate({ dataset: { id: 'l0', date: t } }); R.h25 = !!UNDO;
    R.ktPuts = puts.filter(x => /^household\/kt_/.test(x)); try { put = P0; } catch (e) { }
    window.toast = ot; return R; });
  ok(R.t.h4[0] === 152 && R.t.h4[1] && R.t.h4[2] && !R.t.h4[3].length, 'H4 goal weight: ' + JSON.stringify(R.t.h4));
  ok(R.t.h7a === 150 && R.t.h7 === 147, 'H7 removing the only weigh-in: ' + R.t.h7a + ' ' + R.t.h7);
  ok(R.t.h25 === true, 'H25 undo after delete');
  ok(!R.t.ktPuts.length, 'a write reached the old history: ' + R.t.ktPuts.join(' '));
  // H34 back from adding goes to the food log; H29 fits at 320; H30 long name
  await p.evaluate(() => { UI.diaryWho = 'partner'; render(true); }); await p.click('.flline [data-act=logopen]'); await p.waitForTimeout(150); await p.click('.flview [data-act=logopen][data-add]'); await p.waitForTimeout(150); await p.click('[data-act=foodlogclose]'); await p.waitForTimeout(150);
  R.h34 = await p.evaluate(() => UI.foodlog);
  R.h31 = await p.evaluate(() => [...document.querySelectorAll('.diary .rowbtn')].map(b => b.innerText.replace(/\s+/g, ' ')).find(x => /Muesli/.test(x)));
  ok(R.h31 && (R.h31.match(/85 g/g) || []).length <= 1, 'H31 the weight shows once: ' + R.h31);
  await p.evaluate(() => { const t = TODAY(), d = clone(S.eaten[t]); d.entries.push({ id: 'long1', who: 'partner', meal: 'snack', what: 'https://example.com/a-very-long-unbroken-product-code-1234567890abcdefghijklmnopqrstuvwxyz', n: { calories: 100, protein: 1, fiber: 0, sodium: 0, satFat: 0 } }); put('eaten', t, d); render(true); });
  await p.setViewportSize({ width: 320, height: 700 }); await p.waitForTimeout(200);
  R.h30 = await p.evaluate(() => document.documentElement.scrollWidth); ok(R.h30 <= 320, 'H30 long name widens the page: ' + R.h30);
  await p.click('.flview [data-act=logopen][data-add]'); await p.waitForTimeout(200); await p.evaluate(() => { if (!document.querySelector('#lg-q')) document.querySelector('[data-act=lgway][data-v=ask]')?.click(); }); await p.waitForTimeout(150); R.h29 = await p.evaluate(() => [document.documentElement.scrollWidth, Math.round(document.querySelector('#lg-q').getBoundingClientRect().right)]);
  ok(R.h29[0] <= 320 && R.h29[1] <= 320, 'H29 the add box fits at 320: ' + R.h29);
  ok(!errs.length, 'page errors: ' + errs.join(' | '));
  console.log(JSON.stringify(R, null, 1), fails.length ? '\nFAIL\n' + fails.join('\n') : '\nPASS fix', errs.join('|') || 'no errors'); if (fails.length) process.exitCode = 1; await b.close(); })();
