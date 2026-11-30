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
  /* "Ours" numbers, for both people, on the shared seed plus: Chase walked 90 minutes two days ago, Kami has 12,000 steps
     today, and the old history holds a day total three days ago. Every surface agrees with targets() and calOn(), past days use
     their own movement, nothing from the old history is counted as eaten, and the deficit line matches a hand calculation. */
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  await p.evaluate(() => { const t = TODAY(), N = (c, pr) => ({ calories: c, protein: pr, fiber: 4, sodium: 300, satFat: 2 });
    S.profiles.chase.goalWeight = 142; S.profiles.partner.lens = 'kt'; S.profiles.partner.weights = [{ d: addDays(t, -1), lb: 160.2, t: 'am' }, { d: t, lb: 159.6, t: 'am' }];
    for (let i = 0; i < 7; i++) { const d = addDays(t, -i); S.eaten[d].entries.push({ id: 'c' + i, who: 'chase', meal: 'lunch', what: 'Bowl', n: N(900, 50) }); }
    S.activity = { [addDays(t, -2) + '_chase']: { date: addDays(t, -2), who: 'chase', minutes: 90, log: [{ kind: 'Walk', min: 90 }] }, [t + '_partner']: { date: t, who: 'partner', minutes: 0, steps: 12000, log: [] } };
    S.household.kt_partner.days[addDays(t, -3)] = { eat: 1400, burn: 2100 }; S.household.kt_chase = { s: { goalWt: 142 }, days: {} }; render(true); });
  const R = await p.evaluate(() => { const t = TODAY(), out = {};
    for (const k of PEOPLE) { const T = targets(k), o = out[k] = { cal: T.calories, calBase: T.calBase, water: T.water, days: [] };
      for (let j = 0; j <= 6; j++) { const d = addDays(t, -j), mb = moveBonus(k, d).kcal, items = sumN(entriesFor(d, k)).calories;
        o.days.push({ d, mb, calOn: calOn(k, d), logGoal: logGoal(k, d).cal, dayGoal: dayGoal(k, d), dayGoals: dayGoals(k, d).cal, mealDay: mealGoals(k, 'd', d).day, eaten: logEaten(k, d).calories, items }); }
      o.goals = goalsFor(k).map(g => g[0]); o.gapsWant = (({ protein, fiber }) => ({ protein, fiber }))((gapsOf(k) || {}).want || {});
      /* the deficit line by hand: burn = body formula + that day's movement; a day counts once half its goal is logged */
      const b = tdee(effProf(k)).total, used = []; for (let j = 7; j >= 1; j--) { const d = addDays(t, -j), c = entriesFor(d, k).filter(e => e.n).reduce((a, e) => a + e.n.calories, 0); if (c >= (T.calBase + moveBonus(k, d).kcal) * .5) used.push(b + moveBonus(k, d).kcal - c); }
      const avg = used.length ? used.reduce((a, v) => a + v, 0) / used.length : null, plan = b - T.calBase;
      o.deficitWant = avg == null ? '' : `deficit: ~${fmtK(avg)} a day this week` + (plan > 0 ? ` · ${used.filter(v => v >= plan - 25).length} of ${used.length} on target` : '') + ' >';
      UI.tab = 'today'; UI.diaryWho = k; UI.foodlog = false; UI.bmi = null; render(true); o.deficitShown = (document.querySelector('.hero2 .defl') || {}).innerText || '';
      o.waterToday = (document.querySelector('.waterl .wcount') || {}).innerText;
      o.oldWeighIns = allWeights(k).filter(w => w.old).length; o.weighIns = allWeights(k).length; o.weightNow = effProf(k).weightLb; }
    return out; });
  for (const k of ['partner', 'chase']) { const o = R[k];
    o.days.forEach((x, j) => { ok(x.calOn === x.logGoal && x.logGoal === x.dayGoal && x.dayGoal === x.dayGoals && x.dayGoals === x.mealDay, k + ' ' + x.d + ': goals disagree ' + JSON.stringify(x));
      ok(x.calOn === (j === 0 ? o.cal : o.calBase + x.mb), k + ' ' + x.d + ': the day goal is not that day\'s own movement on the base ' + JSON.stringify([x.calOn, o.calBase, x.mb]));
      ok(x.eaten === x.items, k + ' ' + x.d + ': eaten counts something other than the entries ' + JSON.stringify([x.eaten, x.items])); });
    ok(o.cal === o.calBase + o.days[0].mb, k + ': today = base + today\'s movement');
    ok(o.deficitShown === o.deficitWant, k + ': deficit line "' + o.deficitShown + '" by hand "' + o.deficitWant + '"');
    ok(o.waterToday && o.waterToday.endsWith('/' + o.water), k + ': Today water ' + o.waterToday + ' against ' + o.water);
    ok(o.goals.includes('cal') && o.goals.includes('protein'), k + ': goals row ' + o.goals); }
  ok(R.chase.days[2].mb > 0 && R.chase.days[2].calOn === R.chase.calBase + R.chase.days[2].mb && R.chase.days[1].calOn === R.chase.calBase, 'chase: the walk two days ago belongs to that day only');
  ok(R.partner.days[0].mb > 0 && R.partner.days[1].calOn === R.partner.calBase, 'kami: today\'s steps stay on today');
  ok(R.partner.days[3].eaten === 1540, 'kami: the old day total three days ago is counted: ' + R.partner.days[3].eaten);
  ok(R.partner.weighIns === 40 && R.partner.oldWeighIns === 38 && R.partner.weightNow === 159.6, 'kami: weigh-ins from the old history ' + JSON.stringify([R.partner.weighIns, R.partner.oldWeighIns, R.partner.weightNow]));
  // the food log for a past day shows that day's goal, tile and strip alike
  R.flPast = await p.evaluate(() => { const d = addDays(TODAY(), -2); UI.diaryWho = 'chase'; UI.foodlog = 'view'; UI.logDate = d; render(true); return { goal: calOn('chase', d), tile: [...document.querySelectorAll('.fltiles .wt')].map(x => x.innerText.replace(/\s+/g, ' ')).find(x => /goal/.test(x)), water: document.querySelector('.flwater')?.innerText, wgoal: targets('chase').water }; });
  ok(R.flPast.tile === R.flPast.goal.toLocaleString() + ' goal', 'food log past-day goal tile ' + JSON.stringify(R.flPast));
  ok(new RegExp('/' + R.flPast.wgoal + ' glasses').test(R.flPast.water || ''), 'food log water goal ' + JSON.stringify(R.flPast));
  ok(!errs.length, 'page errors: ' + errs.join(' | '));
  console.log(JSON.stringify({ partner: { cal: R.partner.cal, deficit: R.partner.deficitShown, days: R.partner.days.map(x => x.logGoal + '/' + x.eaten) }, chase: { cal: R.chase.cal, deficit: R.chase.deficitShown, days: R.chase.days.map(x => x.logGoal + '/' + x.eaten) }, flPast: R.flPast }), fails.length ? '\nFAIL\n' + fails.join('\n') : '\nPASS numbers', errs.join('|') || 'no errors'); if (fails.length) process.exitCode = 1; await b.close(); })();
