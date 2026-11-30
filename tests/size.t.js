const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const body = fs.readFileSync(process.env.APP || require('path').join(__dirname, '..', 'whole-table.html'), 'utf8'); const PAGE = require('path').join(require('os').tmpdir(), 'lokcve-' + process.pid + '.html'); fs.writeFileSync(PAGE, '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>body{margin:0}[hidden]{display:none!important}</style></head><body>' + body + '</body></html>');
  await p.addInitScript(() => { window.PR = []; const sample = Object.assign(async () => ({ text: '' }), { limits: async () => ({ images: { maxCount: 4, maxInputBytes: 9e6, mediaTypes: ['image/jpeg', 'image/png'] } }), json: async pr => { window.PR.push(pr.slice(0, 60)); if (/Those figures are fixed/.test(pr)) return { protein: 20, fiber: 3, sodium: 600, satFat: 4 }; return { items: [{ who: 'partner', meal: 'lunch', what: '2 eggs', source: 'estimate', calories: 144, protein: 12, fiber: 0, sodium: 140, satFat: 3 }, { who: 'partner', meal: 'lunch', what: '1 slice toast', source: 'estimate', calories: 80, protein: 3, fiber: 2, sodium: 150, satFat: 0 }] }; } }); window.claude = { use: async n => n === 'sample' ? sample : null }; });
  await p.goto('file://' + PAGE); await p.waitForTimeout(900);
  await p.evaluate(() => { const t = TODAY(), N = (c, pr) => ({ calories: c, protein: pr, fiber: 4, sodium: 300, satFat: 2 }); S.profiles = { chase: { name: 'Chase', sex: 'm', age: 30, weightLb: 147, heightFt: 5, heightIn: 10, activity: 'moderate' }, partner: { name: 'Kami', sex: 'f', age: 30, weightLb: 159.6, heightFt: 5, heightIn: 5, activity: 'light', goalWeight: 155 } };
    S.eaten = {}; for (let i = 0; i < 7; i++) { const d = addDays(t, -i); S.eaten[d] = { date: d, entries: [{ id: 'b' + i, who: 'partner', meal: 'breakfast', what: 'Muesli with berries', n: N(320, 10), est: true }, { id: 'l' + i, who: 'partner', meal: 'lunch', what: 'Chicken salad', n: N(480 + i * 40, 35), est: true, pm: 60 }, ...(i ? [{ id: 'd' + i, who: 'both', meal: 'dinner', what: 'Salmon and rice', n: N(620, 40) }] : [])] }; }
    const days = {}; let w = 166; for (let i = 40; i >= 1; i--) { const d = addDays(t, -i); w -= .15; days[d] = { wt: +w.toFixed(1), eat: i > 13 ? 1250 : undefined, burn: 2000 }; }
    S.household = { foods_partner: { list: [{ name: "Banana", serving: "1 medium", cal: 105, p: 1.3 }, { name: "Ezekiel 4:9 cinnamon raisin bread", serving: "1 slice (34 g)", cal: 80, p: 3, c: 18, fib: 2, fat: .5 }, { name: "Kirkland peanuts", serving: "1/4 cup (30 g)", cal: 170, p: 8, c: 6, fib: 3 }] }, kt_partner: { s: { goalWt: 155, goalDate: '2026-12-31', startDate: '2026-11-03', startWt: 166.5, cal: 1200, calFloor: 1000, protein: 60, fiber: 25, water: 80, calMode: 'auto', autoFrom: '2026-11-29', tdeeFrom: '', holidays: {} }, days } };
    ls('setup', 'done'); UI.tab = 'today'; UI.diaryWho = 'partner'; render(true); });
  await p.evaluate(() => { S.recipes = { r1: { title: 'Vegan Mushroom and Potato Goulash', ingredients: ['2 potatoes', '200 g mushrooms', '1 onion'], steps: ['Cook it.'], servings: 4, nutrition: { calories: 320, protein: 9, fiber: 7, sodium: 400, satFat: 1 } } }; S.household.pantry = { items: [{ id: 'p1', name: 'Eggs', qty: '12', section: 'Refrigerated', where: 'fridge', added: TODAY() }] }; const w = UI.week; S.shopping[w] = { items: [{ id: 'a', name: 'Japanese sweet potato', qty: '4', section: 'Produce', est: 6, done: false }] }; render(true); });
  const STATES = [
    ['today-chase', () => { UI.tab = 'today'; UI.diaryWho = 'chase'; }],
    ['today-kami-kt', () => { UI.tab = 'today'; UI.diaryWho = 'partner'; S.profiles.partner.lens = 'kt'; }],
    ['foodlog', () => { UI.tab = 'today'; UI.foodlog = true; UI.logDate = null; }],
    ['foodlog-editor', () => { UI.foodlog = true; UI.editLog = (entriesFor(TODAY(), 'partner')[0] || {}).id; }],
    ['foodlog-typing', () => { UI.foodlog = true; UI.editLog = null; UI.drafts['lg-q'] = 'ban'; }],
    ['trends', () => { UI.foodlog = false; UI.drafts['lg-q'] = ''; UI.trends = 'partner'; }],
    ['moreways', () => { UI.trends = null; UI.logging = { meal: 'lunch' }; }],
    ['plan', () => { UI.logging = null; UI.tab = 'plan'; }],
    ['plan-card', () => { setSlot(TODAY(), 'd', { title: 'Shrimp spaghetti', idea: 'pasta' }, 'both'); openSlot(TODAY() + '_d', 'both'); }],
    ['pantry', () => { UI.pick = null; UI.slot = null; UI.tab = 'pantry'; }],
    ['shop', () => { UI.tab = 'shop'; UI.shopView = 'list'; }],
    ['shop-find', () => { UI.shopView = 'find'; }],
    ['cookbook', () => { UI.shopView = 'list'; UI.tab = 'recipes'; UI.recMode = null; }],
    ['cookbook-import', () => { UI.recMode = 'import'; }],
    ['recipe', () => { UI.recMode = null; UI.recipeId = 'r1'; }],
    ['recipe-form', () => { UI.recipeId = null; UI.recMode = 'hand'; }],
    ['us', () => { UI.recMode = null; UI.tab = 'us'; UI.usOpen = null; }],
    ['us-chase', () => { UI.usOpen = 'who chase'; }],
    ['us-partner', () => { UI.usOpen = 'who partner'; }],
    ['us-week', () => { UI.usOpen = 'week'; }],
    ['us-rules', () => { UI.usOpen = 'rules'; }],
    ['us-kitchen', () => { UI.usOpen = 'kitchen'; }],
    ['us-shared', () => { UI.usOpen = 'shared'; }],
    ['us-phone', () => { UI.usOpen = 'phone'; }],
    ['bmi', () => { UI.usOpen = null; UI.bmi = 'chase'; }],
    ['album', () => { UI.bmi = null; UI.album = true; }],
    ['idealog', () => { UI.album = false; UI.ideaLog = true; }],
  ];
  const out = [];
  for (const W of [390, 360]) {
    await p.setViewportSize({ width: W, height: 800 });
    for (const [name, fn] of STATES) {
      await p.evaluate(`(${fn.toString()})(); render(true);`); await p.waitForTimeout(150);
      const r = await p.evaluate(() => { const vw = innerWidth, sw = document.documentElement.scrollWidth, wide = [], small = [];
        document.querySelectorAll('body *').forEach(el => { const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return; const b = el.getBoundingClientRect(); if (b.width && b.right > vw + 1 && !el.closest('.padwrap') && wide.length < 4) wide.push((el.tagName + '.' + el.className).slice(0, 50) + ' r=' + Math.round(b.right)); });
        document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]), select, textarea').forEach(el => { const b = el.getBoundingClientRect(); if (!b.width) return; const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 16) small.push((el.id || el.dataset.draft || el.dataset.bind || el.tagName) + '=' + fs); });
        return { vw, sw, wide, small }; });
      if (r.sw > r.vw || r.wide.length || r.small.length) out.push([W, name, r]);
    }
  }
  console.log(out.length ? JSON.stringify(out, null, 1) : 'every state: no overflow, every field 16px or more', errs.join('|') || 'no errors'); await b.close(); })();
