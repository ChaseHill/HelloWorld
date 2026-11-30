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
  /* The tracker view is gone: for both people, with the old lens value and the old history still stored, no page shows a view
     switch, a tracker element or the word "tracker", and the app has none of the tracker's code paths left. */
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  await p.evaluate(() => { S.profiles.partner.lens = 'kt'; S.profiles.chase.lens = 'kt'; S.household.kt_chase = { s: { goalWt: 140 }, days: { [addDays(TODAY(), -2)]: { wt: 148, eat: 1700 } } }; render(true); });
  const R = { pages: {} };
  R.code = await p.evaluate(() => ({ acts: ['lens', 'ktstart', 'ktread', 'ktapply', 'ktclear', 'kthol', 'ktholdel', 'trendsopen', 'trendsclose', 'ktrange', 'dpoint'].filter(a => typeof ACT[a] === 'function'),
    fns: ['ktDoc', 'ktOn', 'ktS', 'ktStats', 'ktTarget', 'ktInfo', 'ktTodayHTML', 'ktStartHTML', 'ktTrendsHTML', 'ktSnapshot', 'syncGoal', 'trendsPage', 'goalT'].filter(n => { try { return typeof eval(n) !== 'undefined'; } catch (e) { return false; } }) }));
  ok(!R.code.acts.length && !R.code.fns.length, 'tracker code left: ' + JSON.stringify(R.code));
  const scan = async name => { await p.waitForTimeout(200); const r = await p.evaluate(() => ({ text: (document.body.innerText.match(/[^\n]*(tracker|our view|tracker view)[^\n]*/i) || [null])[0],
      els: [...document.querySelectorAll('[data-act=lens], [data-act=trendsopen], [data-act=ktstart], .kt, .kthero, .ktbar, .bmikt, .ktcard, .ktdaily, .ktstart, .trendspage, .lgkt3, .oldtot, [data-ktburn], [data-ktwt], [data-kts]')].map(e => e.className || e.dataset.act),
      lensrows: [...document.querySelectorAll('.lensrow')].filter(e => e.getAttribute('aria-label') !== 'How far back').length, sw: document.documentElement.scrollWidth })); R.pages[name] = r;
    ok(!r.text, name + ': says "' + r.text + '"'); ok(!r.els.length, name + ': tracker elements ' + r.els.join(', ')); ok(!r.lensrows, name + ': a view switch'); ok(r.sw <= 390, name + ': page is ' + r.sw + ' wide'); };
  for (const k of ['partner', 'chase']) {
    await p.evaluate(k => { UI.tab = 'today'; UI.diaryWho = k; UI.foodlog = false; UI.bmi = null; render(true); }, k); await scan('today-' + k);
    ok(await p.evaluate(() => !!document.querySelector('.hero2 .hsum') && !!document.querySelector('.logarea')), 'today-' + k + ': not the ours Today');
    await p.evaluate(() => { UI.foodlog = 'view'; render(true); }); await scan('foodlog-' + k);
    await p.evaluate(() => { UI.logDate = addDays(TODAY(), -2); render(true); }); await scan('foodlog-past-' + k);
    await p.evaluate(() => { UI.logDate = null; UI.foodlog = 'add'; render(true); }); await scan('fooladd-' + k);
    await p.evaluate(k => { UI.foodlog = false; UI.bmi = k; render(true); }, k); await scan('weight-' + k);
    R['cards_' + k] = await p.evaluate(() => [...document.querySelectorAll('.sheet h3')].map(h => h.innerText));
    await p.evaluate(k => { UI.bmi = null; UI.tab = 'us'; UI.usOpen = 'p-' + k; render(true); }, k); await scan('us-' + k);
    await p.evaluate(() => { UI.tab = 'today'; UI.logging = { meal: 'lunch' }; render(true); }); await scan('moreways-' + k); await p.evaluate(() => { UI.logging = null; });
  }
  ok(R.cards_partner.includes('Trend') && R.cards_partner.includes('Measurements'), 'weight page cards: ' + R.cards_partner);
  // the stored lens value and history are left as they were (nothing migrates them)
  R.kept = await p.evaluate(() => [S.profiles.partner.lens, !!S.household.kt_partner, !!S.household.kt_chase]); ok(R.kept[0] === 'kt' && R.kept[1] && R.kept[2], 'stored data changed: ' + R.kept);
  ok(!errs.length, 'page errors: ' + errs.join(' | '));
  console.log(JSON.stringify({ code: R.code, cards: R.cards_partner }), fails.length ? '\nFAIL\n' + fails.join('\n') : '\nPASS retire: ' + Object.keys(R.pages).length + ' pages, no tracker', errs.join('|') || 'no errors'); if (fails.length) process.exitCode = 1; await b.close(); })();
