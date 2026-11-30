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
  /* ---------- D2 / R85: nutrition per ingredient ---------- */
  const R = {}, fail = [], ok = (name, cond, info) => { R[name] = cond ? 'ok' : ['FAIL', info]; if (!cond) fail.push(name); };
  const clk = async sel => { try { await p.click(sel, { timeout: 4000 }); } catch (e) { fail.push('click ' + sel); R['click ' + sel] = 'FAIL: not there'; } };
  await p.evaluate(() => {
    const F = (calories, protein, fiber, sodium, satFat) => ({ calories, protein, fiber, sodium, satFat });
    window.FX = { oil2: F(240, 0, 0, 0, 3.8), chick: F(545, 102, 0, 330, 3.4), broc: F(62, 5, 4.8, 60, .1), onion: F(44, 1.2, 1.9, 4, 0), lemon: F(17, .6, 1.6, 1, 0), garlic: F(9, .4, .1, 1, 0), spin: F(7, .9, .7, 24, 0), butter: F(204, .2, 0, 3, 14.6), oats: F(307, 10.7, 8.2, 5, 1.1), milk: F(244, 16, 0, 214, 3), banana: F(105, 1.3, 3.1, 1, .1) };
    const X = window.FX, BUILD = { title: 'Lemon chicken with broccoli', servings: 4, servingsStated: true, prepMinutes: 10, cookMinutes: 20, timeMinutes: 30, cuisine: 'mediterranean', tags: ['chicken', 'dinner'], ingredients: ['2 tbsp olive oil', '1 lb chicken breast', '2 cups broccoli florets', '1 onion, diced', '## Sauce', '1 lemon, juiced', '2 cloves garlic, minced'], steps: ['Cook the chicken.', 'Add the broccoli.'], nutrition: F(250, 30, 3, 120, 2), nutritionFrom: 'estimate', notes: '', ingredientNutrition: [X.oil2, X.chick, X.broc, X.onion, null, X.lemon, X.garlic] };
    window.CALLS = []; window.GATES = []; window.GATE = 'works'; window.BUILD = BUILD;
    sample.json = async pr => { if (/strict test-kitchen editor/.test(pr)) { window.GATES.push(pr); const g = window.GATE; window.GATE = 'works'; return typeof g === 'object' ? g : { verdict: 'works', problems: [], recipe: null, instead: null, flagNotes: 'It cooks as written.' }; }
      window.CALLS.push(pr);
      if (/This failed when the household cooked it/.test(pr)) return { type: 'recipe', recipe: { ...JSON.parse(JSON.stringify(BUILD)), ingredients: ['2 tbsp olive oil', '1 lb chicken breast', '2 cups broccoli florets', '1 onion, diced', '## Sauce', '1 lemon, juiced', '4 cloves garlic, minced'], ingredientNutrition: [F(250, 0, 0, 0, 4), F(600, 110, 0, 340, 4), X.broc, X.onion, null, X.lemon, F(20, 1, .2, 2, 0)], notes: 'More garlic.' } };
      if (/Task: the user describes a dish/.test(pr) && /PERSERV/.test(pr)) return { type: 'recipe', recipe: { ...JSON.parse(JSON.stringify(BUILD)), nutrition: F(229, 27, 2, 99, 2), ingredientNutrition: BUILD.ingredientNutrition.map(n => n && F(n.calories / 4, n.protein / 4, n.fiber / 4, n.sodium / 4, n.satFat / 4)) } };
      if (/Task: the user describes a dish/.test(pr)) return { type: 'recipe', recipe: JSON.parse(JSON.stringify(/CAKE2/.test(pr) ? { ...BUILD, title: 'Olive oil cake', servings: 2, tags: ['cake'], ingredients: ['3 cups almond flour', '1 cup olive oil'], nutrition: F(1900, 36, 18, 0, 20), ingredientNutrition: [F(1920, 72, 36, 0, 10), F(1909, 0, 0, 0, 30)] } : BUILD)) };
      if (/Task: the user pasted a recipe/.test(pr)) { const src = /IMPORT-SOURCE/.test(pr); return { type: 'recipe', recipe: { title: src ? 'Banana oats (stated)' : 'Banana oats', servings: 2, servingsStated: true, ingredients: ['1 cup rolled oats', '2 cups milk', '1 banana'], steps: ['Soak.'], nutrition: src ? F(300, 12, 5, 110, 2) : null, nutritionFrom: src ? 'source' : null, notes: '', ingredientNutrition: [X.oats, X.milk, X.banana] } }; }
      if (/Task: the household wants changes/.test(pr)) return { type: 'recipe', recipe: { ...JSON.parse(JSON.stringify(BUILD)), ingredients: ['1 tbsp olive oil', '1 lb chicken breast', '2 cups broccoli florets', '1 onion, diced', '1 cup spinach', '## Sauce', '1 lemon, juiced', '2 cloves garlic, minced'], ingredientNutrition: [F(120, 0, 0, 0, 1.9), F(600, 110, 0, 340, 4), X.broc, X.onion, X.spin, null, X.lemon, X.garlic], nutrition: F(210, 30, 3, 120, 2), notes: 'Less oil, added spinach.' } };
      if (/Rewrite this household recipe so it fully fits/.test(pr)) return { ingredients: ['2 tbsp olive oil', '2 cups broccoli florets', '1 onion, diced'], steps: ['Roast.'], nutrition: F(180, 3, 3, 30, 1), changes: ['Butter became olive oil.'], ingredientNutrition: [X.oil2, F(70, 5, 5, 60, .1), X.onion] };
      if (/A household cooked this recipe/.test(pr)) return F(111, 5, 2, 100, 1);
      if (/Estimate nutrition PER SERVING for this recipe/.test(pr)) return { servings: 2, ...F(222, 9, 3, 200, 2) };
      return null; };
  });
  const sum = (arr, f) => arr.filter(Boolean).reduce((a, n) => a + n[f], 0);
  /* 1. prompts ask for per-line figures in the same call */
  await p.evaluate(async () => { UI.tab = 'recipes'; UI.recMode = 'build'; UI.drafts['ask-build'] = 'lemon chicken'; render(true); await askClaude('build', 'build'); render(true); });
  const b1 = await p.evaluate(() => ({ prompt: CALLS[CALLS.length - 1], n: CALLS.length, g: GATES.length, r: UI.res.build && UI.res.build.recipe }));
  ok('build prompt asks for ingredientNutrition', /"ingredientNutrition":\[/.test(b1.prompt) && /for the amount written on that line, for the whole batch/.test(b1.prompt), b1.prompt.slice(-600));
  ok('build: no extra call (the recipe, then the gate, as before)', b1.n === 1 && b1.g === 1, [b1.n, b1.g]);
  ok('build: the gate ran and kept it', b1.r && b1.r.check && b1.r.check.v === 'works', b1.r && b1.r.check);
  ok('build: figures stored aligned (heading null)', b1.r && b1.r.ingN && b1.r.ingN.length === 7 && b1.r.ingN[4] === null && b1.r.ingN[0].calories === 240 && typeof b1.r.ingSig === 'string', b1.r && b1.r.ingN);
  const want229 = Math.round(917 / 4);
  ok('build: per-serving nutrition is the sum of the lines, not the separate guess', b1.r && b1.r.nutrition.calories === want229 && b1.r.nutrition.protein === Math.round(109.2 / 4 * 10) / 10 && b1.r.nutritionFrom === 'estimate', b1.r && b1.r.nutrition);
  await clk('[data-act=saveres][data-where=build]'); await p.waitForTimeout(200);
  const B = await p.evaluate(() => { const id = UI.recipeId, r = S.recipes[id]; return { id, r }; });
  ok('build saved with figures', B.r && B.r.ingN && B.r.ingN.length === B.r.ingredients.length && B.r.nutrition.calories === want229, B.r);
  /* clones for separate scenarios */
  await p.evaluate(id => { const r = S.recipes[id]; ['b1', 'b2', 'b3', 'b4', 'b5'].forEach(k => S.recipes[k] = JSON.parse(JSON.stringify({ ...r, title: r.title + ' ' + k }))); }, B.id);
  /* 2. Two plates says where the estimate comes from */
  await p.evaluate(() => { UI.recipeId = 'b1'; UI.rpanel = { id: 'b1', v: 'plates' }; UI.serv.b1 = 4; render(true); });
  const pl = await p.evaluate(() => { const t = [...document.querySelectorAll('.rpanel .term')].find(b => /added up from each ingredient/.test(b.textContent)); return t ? t.dataset.tip : null; });
  { const t = await p.$('.rpanel .term'); if (t) { await t.scrollIntoViewIfNeeded(); await t.click(); await p.waitForTimeout(200); await p.screenshot({ path: 'd2-plates.png' }); await t.click(); } }
  ok('plates: dotted reveal of where a serving comes from', pl && /^One serving: chicken breast 136 kcal, olive oil 60 kcal/.test(pl), pl);
  /* 3. as cooked, f = 1: more olive oil; instant, no Claude */
  const n0 = await p.evaluate(() => CALLS.length);
  await clk('[data-act=adjmode][data-id=b1]'); await p.waitForTimeout(100);
  await clk('[data-act=adj][data-id=b1][data-i="0"][data-n="1"]'); await p.waitForTimeout(150);
  const liveTxt = await p.evaluate(() => [...document.querySelectorAll('.small.num')].map(e => e.textContent).find(t => /kcal a serving, instead of/.test(t)) || '');
  const exp1 = Math.round((917 / 4 /* stored, rounded */) ) + 240 * .25 / 4;
  ok('as cooked: live numbers shown before saving', liveTxt === `About ${Math.round(want229 + 240 * .25 / 4)} kcal a serving, instead of ${want229}.`, liveTxt);
  await p.evaluate(() => { const e = [...document.querySelectorAll('.lbl')].find(x => /As cooked today/i.test(x.textContent)); if (e) e.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(100); await p.screenshot({ path: 'd2-live.png' });
  await clk('[data-act=adjsave][data-id=b1]'); await p.waitForTimeout(200);
  const ac1 = await p.evaluate(() => ({ ac: S.recipes.b1.asCooked, n: CALLS.length }));
  ok('as cooked: saved without a Claude call', ac1.n === n0 && ac1.ac && ac1.ac.nutrition.calories === Math.round(want229 + 15) && Math.abs(ac1.ac.nutrition.satFat - Math.round((B.r.nutrition.satFat + 3.8 * .25 / 4) * 10) / 10) < .051, ac1);
  const dup = await p.evaluate(() => [...document.querySelectorAll('p')].filter(e => /kcal a serving/.test(e.textContent)).length);
  ok('as cooked: saved numbers shown once, not twice', dup === 1, dup);
  /* 3b. f = 0.5, "left it out" on the chicken */
  await p.evaluate(() => { delete UI.adj.b2; UI.recipeId = 'b2'; UI.serv.b2 = 2; render(true); });
  await clk('[data-act=adjmode][data-id=b2]'); await p.waitForTimeout(100);
  const oilShown = await p.evaluate(() => document.querySelectorAll('[data-act=tick][data-id=b2]')[0].innerText);
  await clk('[data-act=adj][data-id=b2][data-i="0"][data-n="1"]'); await p.waitForTimeout(80);
  await clk('[data-act=adj][data-id=b2][data-i="1"][data-n="0"]'); await p.waitForTimeout(80);
  await clk('[data-act=adjsave][data-id=b2]'); await p.waitForTimeout(150);
  const ac2 = await p.evaluate(() => S.recipes.b2.asCooked);
  /* at half the batch: oil 1 tbsp -> 1.5 tbsp (0.75 of the written 2), chicken out. per serving = base + (240*(.75-.5) - 545*.5) / 2 */
  const exp2 = Math.round(want229 + (240 * .25 - 545 * .5) / 2);
  ok('as cooked at half a batch: oil up, chicken left out', /1 tbsp/.test(oilShown) && ac2 && ac2.nutrition.calories === exp2 && Math.abs(ac2.nutrition.protein - Math.round((B.r.nutrition.protein - 102 * .5 / 2) * 10) / 10) < .051, [oilShown, ac2, exp2]);
  /* 4. cooking lowers the pantry by what really went in */
  await p.evaluate(() => { S.pantry = { main: { items: [{ id: 'po', name: 'Olive oil', qty: '500 ml', section: 'Pantry', added: TODAY(), level: 1 }, { id: 'pc', name: 'Chicken breast', section: 'Meat & Fish', added: TODAY() }, { id: 'pb', name: 'Broccoli florets', section: 'Produce', added: TODAY(), level: 0 }] } }; UI.recipeId = 'b2'; render(true); });
  /* cooked, then logged from the recipe page (the "add to my food log" line): the pantry drops by what really went in */
  const lg = await p.evaluate(() => { ACT.logrecipe({ dataset: { id: 'b2', who: 'chase', meal: 'dinner' } }); render(true); return { toast: ($('#toast') || {}).textContent || '', items: S.pantry.main.items.map(i => [i.id, i.level]) }; });
  /* 1.5 tbsp of a 500 ml bottle: 1 - 1.5*14.8/500 = .9556 -> .96 (unchanged recipe would be 1 tbsp: .97) */
  ok('cooking: pantry lowered by the amount really used, left-out chicken untouched', lg.items[0][1] === .96 && lg.items[1][1] === undefined && /pantry is lowered/.test(lg.toast), lg);
  /* 5. an empty pantry item isn't "have"; the list buys it */
  const pc = await p.evaluate(() => ({ have: inPantry('2 cups broccoli florets'), oil: inPantry('2 tbsp olive oil'), miss: pantryCheck(S.recipes.b3).missing }));
  ok('pantry: empty item counts as missing', pc.have === false && pc.oil === true && pc.miss.includes('2 cups broccoli florets'), pc);
  const cx = await p.evaluate(() => ctx().split('\n').find(l => /In their pantry/.test(l)));
  ok('prompts see how much is left, and not the empty item', /Olive oil \(about three quarters left\)/.test(cx) && !/Broccoli/.test(cx), cx);
  /* 6. always make it this way: figures follow, no clearing */
  await p.evaluate(() => { delete UI.adj.b3; UI.recipeId = 'b3'; UI.serv.b3 = 4; render(true); });
  await clk('[data-act=adjmode][data-id=b3]'); await p.waitForTimeout(80);
  await clk('[data-act=adj][data-id=b3][data-i="0"][data-n="-1"]'); await p.waitForTimeout(80);
  await clk('[data-act=adj][data-id=b3][data-i="5"][data-n="0"]'); await p.waitForTimeout(80);
  await clk('[data-act=adjkeep][data-id=b3]'); await p.waitForTimeout(80); await clk('[data-act=adjkeep][data-id=b3]'); await p.waitForTimeout(150);
  const k3 = await p.evaluate(() => ({ r: S.recipes.b3, ok: ingOk(S.recipes.b3) }));
  /* oil 2 -> 1.5 tbsp (-60 kcal), lemon out (-17): (916 - 60 - 17) / 4 */
  ok('always make it this way: lines, figures and numbers follow', k3.ok && k3.r.ingredients[0] === '1½ tbsp olive oil' && k3.r.ingredients.length === 6 && k3.r.ingN[0].calories === 180 && k3.r.nutrition.calories === Math.round((want229 * 4 - 60 - 17) / 4) && k3.r.nutritionFrom === 'estimate', k3);
  /* 7. hand edit: an amount change keeps the figure scaled; a new line has none; nutrition follows only when it can */
  await p.evaluate(() => { UI.recipeId = null; UI.editId = 'b4'; UI.tab = 'recipes'; render(true); });
  await p.evaluate(() => { const t = document.getElementById('rf-ing'); t.value = t.value.replace('2 tbsp olive oil', '3 tbsp olive oil'); });
  await clk('[data-act=saveform]'); await p.waitForTimeout(150);
  const e4 = await p.evaluate(() => ({ r: S.recipes.b4, ok: ingOk(S.recipes.b4) }));
  ok('hand edit of an amount: figure scaled, numbers follow', e4.ok && e4.r.ingN[0].calories === 360 && e4.r.nutrition.calories === Math.round((want229 * 4 + 120) / 4), e4.r.ingN && [e4.r.ingN[0], e4.r.nutrition]);
  await p.evaluate(() => { UI.recipeId = null; UI.editId = 'b4'; render(true); });
  await p.evaluate(() => { const t = document.getElementById('rf-ing'); t.value = t.value.replace('1 onion, diced', '1 leek, sliced'); });
  await clk('[data-act=saveform]'); await p.waitForTimeout(150);
  const e4b = await p.evaluate(() => ({ r: S.recipes.b4, ok: ingOk(S.recipes.b4), f: ingFigs(S.recipes.b4) }));
  ok('hand edit of a food: that line has no figure, others kept, numbers left as they were', !e4b.ok && e4b.f && e4b.f[3] === null && e4b.f[0].calories === 360 && e4b.r.nutrition.calories === e4.r.nutrition.calories, e4b);
  /* 8. tweak: lines left alone keep their figures; numbers move only by the change */
  await p.evaluate(async () => { UI.editId = null; UI.recipeId = 'b5'; UI.serv.b5 = 4; UI.rpanel = { id: 'b5', v: 'tweak' }; render(true); UI.drafts['ask-tweak'] = 'less oil, add spinach'; await askClaude('tweak', 'tweak'); render(true); });
  const t5 = await p.evaluate(() => UI.res.tweak && UI.res.tweak.recipe);
  ok('tweak: unchanged lines keep the saved figure (Claude\'s different guess ignored)', t5 && t5.ingN[1].calories === 545 && t5.ingN[0].calories === 120 && t5.ingN[4].calories === 7, t5 && t5.ingN);
  ok('tweak: numbers = saved numbers moved by the change', t5 && t5.nutrition.calories === Math.round((want229 * 4 - 240 + 120 + 7) / 4), t5 && t5.nutrition);
  await clk('[data-act=saveres][data-where=tweak][data-replace="1"]'); await p.waitForTimeout(150);
  const t5s = await p.evaluate(() => ({ r: S.recipes.b5, ok: ingOk(S.recipes.b5) }));
  ok('tweak saved over the recipe with its figures', t5s.ok && t5s.r.ingredients.length === 8 && t5s.r.nutrition.calories === t5.nutrition.calories, t5s.r.nutrition);
  /* 9. imports */
  await p.evaluate(async () => { UI.recipeId = null; UI.recMode = 'import'; UI.drafts['ask-import'] = 'IMPORT-PLAIN banana oats'; render(true); await askClaude('import', 'import'); render(true); });
  const i1 = await p.evaluate(() => ({ r: UI.res.import && UI.res.import.recipe, pr: CALLS[CALLS.length - 1] }));
  ok('import prompt: figures always, labelled as estimate; source numbers still never invented', /"ingredientNutrition" is the one exception/.test(i1.pr) && /Never invent nutrition numbers/.test(i1.pr), i1.pr.slice(0, 200));
  ok('import without stated numbers: added up, marked estimate', i1.r && i1.r.nutrition.calories === Math.round(656 / 2) && i1.r.nutritionFrom === 'estimate', i1.r && i1.r.nutrition);
  /* typing a different serving count at save divides the same lines again */
  await p.evaluate(() => { UI.drafts['sv-import'] = '4'; }); await clk('[data-act=saveres][data-where=import]'); await p.waitForTimeout(150);
  const i1s = await p.evaluate(() => S.recipes[UI.recipeId]);
  ok('import saved at a typed serving count: numbers follow it', i1s.servings === 4 && i1s.nutrition.calories === Math.round(656 / 4), [i1s.servings, i1s.nutrition]);
  await p.evaluate(async () => { UI.recipeId = null; UI.recMode = 'import'; UI.drafts['ask-import'] = 'IMPORT-SOURCE banana oats'; render(true); await askClaude('import', 'import'); render(true); });
  const i2 = await p.evaluate(() => UI.res.import && UI.res.import.recipe);
  ok('import with stated numbers: the source numbers are kept', i2 && i2.nutrition.calories === 300 && i2.nutritionFrom === 'source' && i2.ingN.length === 3, i2);
  await clk('[data-act=saveres][data-where=import]'); await p.waitForTimeout(150);
  const sid = await p.evaluate(() => UI.recipeId);
  await p.evaluate(id => { UI.serv[id] = 2; delete UI.adj[id]; render(true); }, sid);
  const n9 = await p.evaluate(() => CALLS.length);
  await clk(`[data-act=adjmode][data-id="${sid}"]`); await p.waitForTimeout(80);
  await clk(`[data-act=adj][data-id="${sid}"][data-i="2"][data-n="0"]`); await p.waitForTimeout(80);
  await clk(`[data-act=adjsave][data-id="${sid}"]`); await p.waitForTimeout(150);
  const i2c = await p.evaluate(id => ({ ac: S.recipes[id].asCooked, n: CALLS.length }), sid);
  ok('as cooked on a source recipe: source numbers moved by the change, no call', i2c.n === n9 && i2c.ac && i2c.ac.nutrition.calories === Math.round(300 - 105 / 2), i2c);
  /* 10. the Whole30* version */
  await p.evaluate(() => { const X = FX, r = { title: 'Buttered broccoli', servings: 2, kind: 'side', ingredients: ['2 tbsp butter', '2 cups broccoli florets', '1 onion, diced'], steps: ['Cook.'], nutritionFrom: 'estimate' }; r.ingN = [X.butter, X.broc, X.onion]; r.ingSig = ingSig(r.ingredients); r.nutrition = sumServ(r); S.recipes.fit1 = r; UI.recMode = null; UI.recipeId = 'fit1'; render(true); });
  await p.evaluate(async () => { await ACT.makefit({ dataset: { id: 'fit1' } }); render(true); });
  const f1 = await p.evaluate(() => ({ r: S.recipes.fit1, pr: CALLS.find(c => /Rewrite this household recipe/.test(c)), fo: fitOf(S.recipes.fit1), ok: ingOk(fitOf(S.recipes.fit1)) }));
  ok('Whole30* prompt asks for figures in the same call', /"ingredientNutrition":\[/.test(f1.pr || ''), (f1.pr || '').slice(-300));
  ok('Whole30*: kept lines keep their figures, numbers move only by the swap', f1.ok && f1.r.fit.ingN[1].calories === 62 && f1.r.fit.nutrition.calories === Math.round((204 + 62 + 44 - 204 + 240) / 2) && f1.r.nutrition.calories === Math.round(310 / 2), f1.r.fit);
  ok('Whole30* view uses its own figures, never the original\'s', f1.fo.ingN === f1.r.fit.ingN && f1.fo.ingredients[0] === '2 tbsp olive oil', f1.fo.ingN);
  await p.evaluate(() => { UI.ver.fit1 = 'fit'; UI.serv.fit1 = 2; delete UI.adj.fit1; render(true); });
  const n10 = await p.evaluate(() => CALLS.length);
  await clk('[data-act=adjmode][data-id=fit1]'); await p.waitForTimeout(80);
  await clk('[data-act=adj][data-id=fit1][data-i="0"][data-n="0"]'); await p.waitForTimeout(80);
  await clk('[data-act=adjsave][data-id=fit1]'); await p.waitForTimeout(150);
  const f1c = await p.evaluate(() => ({ ac: S.recipes.fit1.asCooked, n: CALLS.length }));
  ok('as cooked on the Whole30* version: local, from its own figures', f1c.n === n10 && f1c.ac && f1c.ac.fit === true && f1c.ac.nutrition.calories === Math.round(f1.r.fit.nutrition.calories - 240 / 2), f1c);
  /* 11. serving fixes */
  await p.evaluate(async () => { UI.recipeId = null; UI.recMode = 'build'; UI.drafts['ask-build'] = 'CAKE2'; render(true); await askClaude('build', 'build'); render(true); });
  await p.evaluate(() => { const r = UI.res.build.recipe; delete r.id; S.recipes.cake = { ...r }; UI.recipeId = 'cake'; UI.rpanel = { id: 'cake', v: 'plates' }; render(true); });
  const ck = await p.evaluate(() => ({ big: batchLike(S.recipes.cake), cal: S.recipes.cake.nutrition.calories }));
  await p.evaluate(() => { UI.drafts.fixserv = '12'; }); await clk('[data-act=fixserv][data-id=cake]'); await p.waitForTimeout(150);
  const ck2 = await p.evaluate(() => S.recipes.cake);
  ok('fixing a serving count divides the whole batch (not the old per-serving)', ck.big && ck.cal === Math.round(3829 / 2) && ck2.servings === 12 && ck2.nutrition.calories === Math.round(3829 / 12), [ck, ck2.servings, ck2.nutrition]);
  /* 11b. figures given per serving by mistake are dropped, Claude's own per-serving number kept */
  await p.evaluate(async () => { UI.recipeId = null; UI.recMode = 'build'; UI.drafts['ask-build'] = 'PERSERV'; render(true); await askClaude('build', 'build'); render(true); });
  const ps = await p.evaluate(() => UI.res.build.recipe);
  ok('figures that look per-serving are dropped, the number kept', ps && ps.ingN === undefined && ps.nutrition.calories === 229, ps && [ps.ingN, ps.nutrition]);
  await p.evaluate(() => { delete UI.res.build; UI.recMode = null; });
  /* 12. old recipes keep working exactly as before */
  await p.evaluate(() => { S.recipes.old = { title: 'Old soup', servings: 2, ingredients: ['2 tbsp olive oil', '1 onion'], steps: ['Cook.'], nutrition: { calories: 200, protein: 5, fiber: 3, sodium: 300, satFat: 1 }, nutritionFrom: 'estimate' }; UI.recipeId = 'old'; UI.serv.old = 2; delete UI.adj.old; render(true); });
  const n12 = await p.evaluate(() => CALLS.length);
  await clk('[data-act=adjmode][data-id=old]'); await p.waitForTimeout(80);
  await clk('[data-act=adj][data-id=old][data-i="0"][data-n="1"]'); await p.waitForTimeout(80);
  const oldLive = await p.evaluate(() => [...document.querySelectorAll('.small.num')].some(e => /instead of/.test(e.textContent)));
  await clk('[data-act=adjsave][data-id=old]'); await p.waitForTimeout(200);
  const o12 = await p.evaluate(() => ({ ac: S.recipes.old.asCooked, n: CALLS.length, last: CALLS[CALLS.length - 1] }));
  ok('old recipe: as cooked still asks Claude, no live line', !oldLive && o12.n === n12 + 1 && /A household cooked this recipe/.test(o12.last) && o12.ac.nutrition.calories === 111, o12.ac);
  await clk('[data-act=adjkeep][data-id=old]'); await p.waitForTimeout(80); await clk('[data-act=adjkeep][data-id=old]'); await p.waitForTimeout(150);
  const o12k = await p.evaluate(() => S.recipes.old);
  ok('old recipe: always-this-way keeps the as-cooked numbers as before, gains no figures', o12k.nutrition.calories === 111 && o12k.ingN === undefined && o12k.ingSig === undefined && o12k.ingredients[0] === '2½ tbsp olive oil', o12k);
  /* 13. figures that don't match the lines are never used */
  await p.evaluate(() => { const X = FX; S.recipes.bad = { title: 'Mismatched', servings: 2, ingredients: ['3 tbsp olive oil', '1 onion'], steps: ['x'], nutrition: { calories: 200, protein: 1, fiber: 1, sodium: 1, satFat: 1 }, nutritionFrom: 'estimate', ingN: [X.oil2, X.onion], ingSig: ingSig(['2 tbsp olive oil', '1 onion']) }; });
  const bad = await p.evaluate(() => ({ figs: ingFigs(S.recipes.bad), local: cookedNut(S.recipes.bad, [{ i: 0, was: '3 tbsp olive oil', now: '', ratio: 0 }], 1) }));
  ok('figures for other lines are ignored', bad.figs === null && bad.local === null, bad);
  /* 14. estimate button adds up the lines when it can */
  await p.evaluate(() => { const r = JSON.parse(JSON.stringify(S.recipes.b1)); r.nutrition = null; r.nutritionFrom = null; delete r.asCooked; S.recipes.est = r; });
  const n14 = await p.evaluate(() => CALLS.length);
  await p.evaluate(async () => { await ACT.estimate({ dataset: { id: 'est' } }); render(true); });
  const e14 = await p.evaluate(() => ({ r: S.recipes.est, n: CALLS.length }));
  ok('estimate: added up from the lines without a call', e14.n === n14 && e14.r.nutrition.calories === want229 && e14.r.nutritionFrom === 'estimate', e14.r.nutrition);
  /* 15. shopping prompt asks for the shortfall */
  ok('week list prompt buys only the shortfall', await p.evaluate(() => /list only the shortfall as the qty/.test(buildShopping.toString())), '');
  /* 17. the test-kitchen gate's corrected recipe: figures in the same reply; lines it left alone keep the preview's */
  await p.evaluate(async () => { const X = FX, F = (calories, protein, fiber, sodium, satFat) => ({ calories, protein, fiber, sodium, satFat });
    const fix = { ...JSON.parse(JSON.stringify(BUILD)), ingredients: ['2 tbsp olive oil', '1 lb chicken breast', '2 cups broccoli florets', '1 onion, diced', '## Sauce', '1 lemon, juiced', '3 cloves garlic, minced', '1/2 cup water'], steps: ['Sear the chicken in a 12-inch skillet over medium-high, 6 minutes a side, until it reaches 165°F.', 'Add the broccoli and water, cover and cook 4 minutes until bright green and tender.'], nutrition: F(240, 28, 2, 100, 2), ingredientNutrition: [F(250, 0, 0, 0, 4), F(600, 110, 0, 340, 4), X.broc, X.onion, null, X.lemon, F(15, .6, .2, 2, 0), F(0, 0, 0, 5, 0)] };
    window.GATE = { verdict: 'fixed', problems: ['The chicken needs a safe temperature and a doneness cue.'], recipe: fix, instead: null, flagNotes: null };
    CALLS.length = 0; GATES.length = 0; UI.recipeId = null; UI.rpanel = null; UI.recMode = 'build'; UI.drafts['ask-build'] = 'lemon chicken again'; render(true); await askClaude('build', 'build'); render(true); });
  const gx = await p.evaluate(() => { const r = UI.res.build && UI.res.build.recipe; return { n: CALLS.length, g: GATES.length, gp: GATES[0] || '', type: UI.res.build && UI.res.build.type, r, ok: !!r && ingOk(r), sig: !!r && r.ingSig === ingSig(r.ingredients) }; });
  ok('gate prompt: the corrected recipe brings its figures in the same reply', /"ingredientNutrition" for every line/.test(gx.gp) && /"ingredientNutrition":\[/.test(gx.gp), gx.gp.slice(-500));
  ok('gate fixed: no extra call (the build, then the gate)', gx.n === 1 && gx.g === 1, [gx.n, gx.g]);
  /* kept lines keep the preview's figures (the reply's new guesses for them ignored); 3 cloves garlic = the 2-clove figure x 1.5; the water from the reply */
  ok('gate fixed: figures kept, scaled or taken from the reply', gx.type === 'recipe' && gx.ok && gx.sig && gx.r.check.v === 'fixed' && gx.r.ingN[0].calories === 240 && gx.r.ingN[1].calories === 545 && gx.r.ingN[6].calories === 13.5 && gx.r.ingN[7].sodium === 5, gx.r ? [gx.r.check, gx.r.ingN] : gx.type);
  ok('gate fixed: numbers = the preview\'s, moved only by the fix', gx.r && gx.r.nutrition.calories === Math.round((want229 * 4 + 13.5 - 9) / 4) && gx.r.nutritionFrom === 'estimate', gx.r && gx.r.nutrition);
  await clk('[data-act=saveres][data-where=build]'); await p.waitForTimeout(150);
  const gs = await p.evaluate(() => { const r = S.recipes[UI.recipeId]; return { ok: ingOk(r), n: r.nutrition.calories, check: r.check && r.check.v, len: r.ingN.length }; });
  ok('gate fixed: saved with its figures', gs.ok && gs.n === gx.r.nutrition.calories && gs.check === 'fixed' && gs.len === 8, gs);
  /* 18. "fix this recipe" (it didn't work): one call plus the gate; lines left alone keep their figures, and Replace keeps them */
  await p.evaluate(async () => { const r = JSON.parse(JSON.stringify(S.recipes.b1)); delete r.asCooked; r.title = 'Lemon chicken that flopped'; r.flop = { d: TODAY(), what: 'too bland', who: 'chase' }; S.recipes.fl = r; delete UI.res.flop; CALLS.length = 0; GATES.length = 0; UI.recipeId = 'fl'; UI.rpanel = null; UI.serv.fl = 4; render(true); await flopFix('fl'); render(true); });
  const fl = await p.evaluate(() => { const r = UI.res.flop && UI.res.flop.recipe; return { n: CALLS.length, g: GATES.length, r, ok: !!r && ingOk(r) }; });
  ok('fix this recipe: one call plus the gate; figures kept or scaled', fl.n === 1 && fl.g === 1 && fl.ok && fl.r.ingN[0].calories === 240 && fl.r.ingN[1].calories === 545 && fl.r.ingN[6].calories === 18 && fl.r.nutrition.calories === Math.round((want229 * 4 + 18 - 9) / 4), fl.r ? [fl.n, fl.g, fl.r.ingN, fl.r.nutrition] : [fl.n, fl.g]);
  await clk('[data-act=saveres][data-where=flop][data-replace="1"]'); await p.waitForTimeout(150);
  const fls = await p.evaluate(() => ({ ok: ingOk(S.recipes.fl), n: S.recipes.fl.nutrition.calories, garlic: S.recipes.fl.ingredients[6] }));
  ok('fix this recipe: Replace keeps the figures', fls.ok && fls.n === fl.r.nutrition.calories && fls.garlic === '4 cloves garlic, minced', fls);
  /* 19. the Whole30* version through the gate: a correction keeps the swapped figures and adds the reply's for new lines */
  await p.evaluate(async () => { const X = FX, F = (calories, protein, fiber, sodium, satFat) => ({ calories, protein, fiber, sodium, satFat }), r = { title: 'Buttered broccoli again', servings: 2, kind: 'side', ingredients: ['2 tbsp butter', '2 cups broccoli florets', '1 onion, diced'], steps: ['Cook.'], nutritionFrom: 'estimate' }; r.ingN = [X.butter, X.broc, X.onion]; r.ingSig = ingSig(r.ingredients); r.nutrition = sumServ(r); S.recipes.fit2 = r;
    window.GATE = { verdict: 'fixed', problems: ['Roast it so it browns.'], recipe: { title: 'Buttered broccoli again', servings: 2, ingredients: ['2 tbsp olive oil', '2 cups broccoli florets', '1 onion, diced', '1 tsp lemon zest'], steps: ['Roast at 425°F on a rimmed sheet pan in one layer for 20 minutes, until browned at the edges.'], nutrition: F(190, 3, 3, 30, 2), nutritionFrom: 'estimate', notes: '', ingredientNutrition: [F(250, 0, 0, 0, 4), F(70, 5, 5, 60, .1), X.onion, F(3, .1, .2, 0, 0)] }, instead: null, flagNotes: null };
    CALLS.length = 0; GATES.length = 0; UI.recipeId = 'fit2'; UI.rpanel = null; render(true); await ACT.makefit({ dataset: { id: 'fit2' } }); render(true); });
  const f2 = await p.evaluate(() => ({ n: CALLS.length, g: GATES.length, fit: S.recipes.fit2.fit, ok: !!S.recipes.fit2.fit && ingOk(fitOf(S.recipes.fit2)) }));
  /* the rewrite: butter -> 2 tbsp olive oil (240, from its reply), broccoli and onion kept (62, 44): (155*2 - 204 + 240) / 2 = 173; the gate adds the zest (3): (173*2 + 3) / 2 */
  ok('Whole30* through the gate: one rewrite, one check, figures carried', f2.n === 1 && f2.g === 1 && f2.ok && f2.fit.check.v === 'fixed' && f2.fit.ingN.map(x => x.calories).join() === '240,62,44,3' && f2.fit.nutrition.calories === Math.round((173 * 2 + 3) / 2), f2.fit ? [f2.n, f2.g, f2.fit.ingN, f2.fit.nutrition, f2.fit.check] : [f2.n, f2.g]);
  /* 20. an idea written out without a serving count is saved as 2, its figures added up for 2 */
  await p.evaluate(async () => { const X = FX; sample.json0 = sample.json; sample.json = async pr => { if (/Write this dish out as a full recipe/.test(pr)) { CALLS.push(pr); return { type: 'recipe', recipe: { title: 'Garlic broccoli and onion', servings: null, ingredients: ['2 cups broccoli florets', '1 onion, diced', '2 cloves garlic, minced'], steps: ['Roast at 425°F on a rimmed sheet pan in one layer for 20 minutes, until browned at the edges.'], nutrition: null, nutritionFrom: null, notes: '', ingredientNutrition: [X.broc, X.onion, X.garlic] } }; } return sample.json0(pr); };
    CALLS.length = 0; GATES.length = 0; UI.recipeId = null; UI.tab = 'today'; render(true); await cookIdea({ title: 'Garlic broccoli and onion', how: 'roast broccoli with onion and garlic', uses: ['broccoli', 'onion', 'garlic'], n: { calories: 150, protein: 5, fiber: 5, sodium: 60, satFat: 0 } }, 'dinner'); sample.json = sample.json0; render(true); });
  const ci = await p.evaluate(() => { const e = Object.entries(S.recipes).find(([, r]) => r.fromIdea === 'Garlic broccoli and onion'); return e ? { n: CALLS.length, g: GATES.length, r: e[1], ok: ingOk(e[1]) } : { n: CALLS.length, g: GATES.length }; });
  ok('idea written out: saved as 2 servings, its figures added up for 2', ci.r && ci.n === 1 && ci.g === 1 && ci.ok && ci.r.servings === 2 && ci.r.nutrition.calories === Math.round((62 + 44 + 9) / 2), ci.r ? [ci.n, ci.g, ci.r.servings, ci.r.nutrition] : ci);
  /* 21. part 2: a counted pantry item that holds less than the recipe takes adds only the shortfall */
  await p.evaluate(() => { S.pantry = { main: { items: [{ id: 'pe', name: 'Eggs', section: 'Dairy & Eggs', added: TODAY(), total: 12, left: 2, unit: 'pieces' }, { id: 'po', name: 'Olive oil', qty: '500 ml', section: 'Pantry', added: TODAY(), level: 1 }, { id: 'pk', name: 'Chickpeas', qty: '15 oz can', section: 'Pantry', added: TODAY(), total: 3.5, left: 1 }] } };
    S.recipes.om = { title: 'Spinach omelet and chickpeas', servings: 2, ingredients: ['4 eggs', '1 tbsp olive oil', '1 cup spinach', '1 can chickpeas'], steps: ['Cook.'], nutrition: { calories: 300, protein: 20, fiber: 5, sodium: 200, satFat: 3 }, nutritionFrom: 'estimate' };
    const w = monday(TODAY()); S.shopping[w] = { items: [] }; UI.tab = 'recipes'; UI.recipeId = 'om'; UI.serv.om = 2; UI.rpanel = null; render(true); });
  const pc2 = await p.evaluate(() => ({ one: pantryCheck(S.recipes.om).missing, two: pantryCheck(S.recipes.om, 2).missing, line: [...document.querySelectorAll('p.small')].map(e => e.textContent).find(t => /^Pantry:/.test(t)) || '' }));
  ok('shortfall: 2 of 4 eggs bought, a whole can, nothing for the oil', pc2.one.join('|') === '2 eggs|1 cup spinach|1 can chickpeas' && pc2.two.join('|') === '6 eggs|2 cups spinach|2 cans chickpeas' && /you have 1 of 4/.test(pc2.line), pc2);
  await clk('[data-act=buymissing][data-id=om]'); await p.waitForTimeout(150);
  const bm = await p.evaluate(() => (S.shopping[monday(TODAY())].items || []).map(i => i.name));
  ok('shortfall: added to the list with its amount', bm.join('|') === '2 eggs|1 cup spinach|1 can chickpeas', bm);
  /* 16. every recipe screen still renders for every recipe, both versions, with no page error */
  const scr = await p.evaluate(() => { const out = []; Object.keys(S.recipes).forEach(id => ['orig', 'fit'].forEach(v => { UI.recipeId = id; UI.ver[id] = v; UI.rpanel = { id, v: 'plates' }; try { render(true); } catch (e) { out.push(id + ' ' + e.message); } })); UI.recipeId = null; render(true); return out; });
  ok('every recipe renders', !scr.length, scr);
  await p.screenshot({ path: 'd2-cook.png' });
  await p.evaluate(() => { UI.recipeId = 'b1'; UI.ver.b1 = 'orig'; UI.rpanel = { id: 'b1', v: 'plates' }; render(true); window.scrollTo(0, 0); }); await p.waitForTimeout(150);
  await p.evaluate(() => { const e = [...document.querySelectorAll('.lbl')].find(x => /As cooked today/.test(x.textContent)); if (e) e.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(100);
  await p.screenshot({ path: 'd2-ascooked.png' });
  R.sw = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log(JSON.stringify(R, null, 1)); console.log(fail.length ? 'FAILED: ' + fail.join(', ') : 'all checks passed'); console.log(errs.join('|') || 'no errors'); await b.close(); })();
