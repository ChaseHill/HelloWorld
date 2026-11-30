const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const body = fs.readFileSync(process.env.APP || require('path').join(__dirname, '..', 'whole-table.html'), 'utf8'); const PAGE = require('path').join(require('os').tmpdir(), 'lokcve-' + process.pid + '.html'); fs.writeFileSync(PAGE, '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>body{margin:0}[hidden]{display:none!important}</style></head><body>' + body + '</body></html>');
  await p.addInitScript(() => { window.PR = []; window.Q = []; const sample = Object.assign(async () => ({ text: '' }), { limits: async () => ({ images: { maxCount: 4, maxInputBytes: 9e6, mediaTypes: ['image/jpeg', 'image/png'] } }), json: async pr => { window.PR.push(pr); const r = window.Q.shift(); return typeof r === 'function' ? r() : r || null; } }); window.claude = { use: async n => n === 'sample' ? sample : null }; });
  await p.goto('file://' + PAGE); await p.waitForTimeout(900);
  await p.evaluate(() => { const t = TODAY(), N = (c, pr) => ({ calories: c, protein: pr, fiber: 4, sodium: 300, satFat: 2 }); S.profiles = { chase: { name: 'Chase', sex: 'm', age: 30, weightLb: 147, heightFt: 5, heightIn: 10, activity: 'moderate' }, partner: { name: 'Kami', sex: 'f', age: 30, weightLb: 159.6, heightFt: 5, heightIn: 5, activity: 'light', goalWeight: 155 } };
    S.eaten = {}; for (let i = 0; i < 7; i++) { const d = addDays(t, -i); S.eaten[d] = { date: d, entries: [{ id: 'b' + i, who: 'partner', meal: 'breakfast', what: 'Muesli with berries', n: N(320, 10), est: true }, { id: 'l' + i, who: 'partner', meal: 'lunch', what: 'Chicken salad', n: N(480 + i * 40, 35), est: true, pm: 60 }, ...(i ? [{ id: 'd' + i, who: 'both', meal: 'dinner', what: 'Salmon and rice', n: N(620, 40) }] : [])] }; }
    const days = {}; let w = 166; for (let i = 40; i >= 1; i--) { const d = addDays(t, -i); w -= .15; days[d] = { wt: +w.toFixed(1), eat: i > 13 ? 1250 : undefined, burn: 2000 }; }
    S.household = { foods_partner: { list: [{ name: "Banana", serving: "1 medium", cal: 105, p: 1.3 }, { name: "Ezekiel 4:9 cinnamon raisin bread", serving: "1 slice (34 g)", cal: 80, p: 3, c: 18, fib: 2, fat: .5 }, { name: "Kirkland peanuts", serving: "1/4 cup (30 g)", cal: 170, p: 8, c: 6, fib: 3 }] }, kt_partner: { s: { goalWt: 155, goalDate: '2026-12-31', startDate: '2026-11-03', startWt: 166.5, cal: 1200, calFloor: 1000, protein: 60, fiber: 25, water: 80, calMode: 'auto', autoFrom: '2026-11-29', tdeeFrom: '', holidays: {} }, days } };
    ls('setup', 'done'); UI.tab = 'today'; UI.diaryWho = 'partner'; render(true); });
  const I = t => ({ title: t, how: 'Make ' + t + '.', minutes: 10, why: 'quick', uses: [], calories: 400, protein: 20, fiber: 5, sodium: 300, satFat: 2 });
  const C = n => ({ name: n, qty: '1', section: 'Produce', for: 'both', meal: 'dinner', fills: ['fiber'], why: 'good' });
  const R = await p.evaluate(async ([a, b, c, d, e, f, g, h, z]) => {
    const R = {}, meal = ideaMeal() || 'dinner', doc = () => S.household['ideas_' + meal], titles = () => (ideasFor(meal) || { ideas: [] }).ideas.map(x => x.title), last = () => PR[PR.length - 1];
    let toasts = []; const ot = window.toast; window.toast = (m, u) => { toasts.push(m); return ot(m, u); };
    put('household', 'ideas_log', { list: [{ ...z, n: { calories: 400, protein: 20, fiber: 5, sodium: 300, satFat: 2 }, meal, d: addDays(TODAY(), -1) }] });
    Q.push({ ideas: [a, b, c] }); await mealIdeas(meal, false); R.r1 = titles(); R.p1recent = /Suggested for \w+ on the last few days: Yesterday dish/.test(last()); R.p1seen = /Already suggested today/.test(last());
    ACT.ideasclear({ dataset: { meal } }); R.cleared = [!!doc().cleared, titles().length];
    Q.push({ ideas: [a, d, e] }); await mealIdeas(meal, false); R.r2 = titles(); R.p2 = (last().match(/Already suggested today and turned down: ([^.]*)\./) || [])[1];
    ACT.ideasclear({ dataset: { meal } });
    Q.push({ ideas: [{ ...a, title: 'apple  OATS!' }, b, c] }); await mealIdeas(meal, false); R.r3 = [titles(), !!doc().cleared, toasts.slice(-1)[0]]; R.p3 = (last().match(/turned down: ([^.]*)\./) || [])[1];
    Q.push({ ideas: [f, g, h] }); await mealIdeas(meal, false); R.r4 = titles();
    for (let i = 0; i < 3; i++) { ACT.ideanope({ dataset: { i: '0' } }); window.UNDO = null; }
    R.nope = [titles().length, (doc().ideas || []).length];
    Q.push({ ideas: [I2('Fresh one')] }); await mealIdeas(meal, false); R.p5 = (last().match(/turned down: ([^.]*)\./) || [])[1]; R.r5 = titles();
    function I2(t) { return { ...a, title: t }; }
    // reworded repeats, "not for me" on another day, the other phone, and a card for a meal the clock has moved past
    const meal2 = 'dinner', d2 = () => S.household['ideas_' + meal2], t2 = () => (ideasFor(meal2) || { ideas: [] }).ideas.map(x => x.title);
    put('household', 'nope_chase', { list: [{ t: 'Beef chili', at: 'x' }] });
    Q.push({ ideas: [I2('Spinach Feta Omelette'), I2('Lemon cod')] }); await ACT.morningagain({ dataset: { meal: meal2 } }); R.m1 = t2();
    Q.push({ ideas: [I2('Spinach and Feta Omelette'), I2('Beef Chili'), I2('Lentil soup')] }); await mealIdeas(meal2, false); R.m2 = t2();
    Q.push(() => { put('household', 'ideas_' + meal2, { d: TODAY(), meal: meal2, ideas: [I2('Phone B tacos')].map(x => ({ ...x, n: { calories: 400, protein: 20, fiber: 5, sodium: 300, satFat: 2 } })), seen: [], at: 'phoneB' }); return { ideas: [I2('Phone B tacos'), I2('Tofu stir fry')] }; });
    await mealIdeas(meal2, false); R.m3 = [t2(), d2().seen];
    Q.push(() => { put('household', 'ideas_' + meal2, { ...d2(), ideas: [I2('Other phone pasta')].map(x => ({ ...x, n: { calories: 400, protein: 20, fiber: 5, sodium: 300, satFat: 2 } })), at: 'phoneB2' }); return { ideas: [I2('Auto bowl')] }; });
    await mealIdeas(meal2, true); R.m4 = t2();
    R.card = cardMeal({ dataset: { meal: 'lunch' } }) + '/' + cardMeal({ dataset: {} }) + '/' + ideaMeal();
    // the cart
    UI.week = shopWeek(); const w = UI.week;
    Q.push({ items: [CC('eggs'), CC('kale'), CC('lentils')], note: 'n' }); await suggestCart(); R.c1 = S.household['cart_' + w].items.map(x => x.name);
    ACT.cartclear();
    Q.push({ items: [CC('Eggs'), CC('spinach')], note: 'n' }); await suggestCart(); R.c2 = [S.household['cart_' + w].items.map(x => x.name), S.household['cart_' + w].passed]; R.cp = (last().match(/passed over: ([^.]*)\./) || [])[1];
    Q.push({ items: [CC('kale')], note: 'n' }); await suggestCart(); R.c3 = [S.household['cart_' + w].items.map(x => x.name), toasts.slice(-1)[0]];
    // a plain regenerate (the weekend step) doesn't ban what's showing; "other ideas" does; what was taken never counts
    S.household['cart_' + w] = { w, items: [CC('beets'), CC('pears')], passed: [] };
    Q.push({ items: [CC('figs')], note: 'n' }); await suggestCart(); R.c4 = S.household['cart_' + w].passed;
    const sd = clone(S.shopping[w]) || { items: [] }; sd.items.push({ id: 'x1', name: 'Figs', qty: '1', section: 'Produce', done: true }); put('shopping', w, sd);
    S.household['cart_' + w] = { ...S.household['cart_' + w], items: [CC('figs'), CC('plums')] };
    Q.push({ items: [CC('dates')], note: 'n' }); await ACT.cartgo({ dataset: { reject: '1' } }); R.c5 = S.household['cart_' + w].passed;
    function CC(n) { return { name: n, qty: '1', section: 'Produce', for: 'both', meal: 'dinner', fills: ['fiber'], why: 'good' }; }
    return R;
  }, [I('Apple oats'), I('Egg scramble'), I('Yogurt bowl'), I('Shakshuka'), I('Rice porridge'), I('Miso soup'), I('Tofu toast'), I('Congee'), I('Yesterday dish')]);
  console.log(JSON.stringify(R, null, 1), errs.join('|') || 'no errors'); await b.close(); })();
