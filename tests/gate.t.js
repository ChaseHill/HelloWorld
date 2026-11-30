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
  /* ---------- F1 recipe quality (M244): the standard, the gate, the checks with no Claude, flops ---------- */
  const out = []; const ok = (name, cond, extra) => out.push(`${cond ? 'PASS' : 'FAIL'} ${name}${extra !== undefined ? ' :: ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 400) : ''}`);
  const wait = ms => p.waitForTimeout(ms || 250);
  try {
  await p.evaluate(() => {
    window.PRF = []; window.GP = []; window.GATE = 'works'; window.GQ = []; window.LOAD = [];
    const R = (title, ing, steps, extra) => ({ title, servings: 2, servingsStated: true, prepMinutes: 5, cookMinutes: 10, timeMinutes: 15, cuisine: 'american', tags: ['breakfast'], ingredients: ing, steps, nutrition: { calories: 300, protein: 10, fiber: 5, sodium: 100, satFat: 1 }, nutritionFrom: 'estimate', notes: '', ...(extra || {}) });
    window.R = R;
    window.BAD = R('Banana Oat Skillet Cake', ['1 ripe banana', '1/2 cup rolled oats', '1/4 cup almond milk'], ['Mash the banana and stir in the oats and almond milk.', 'Cook in a skillet until done.']);
    window.GOOD = R('Banana Oat Pancakes', ['1 ripe banana', '1 egg', '1/2 cup rolled oats, blended to a flour', '3 tbsp almond milk'], ['Blend the oats, banana, egg and milk; rest 10 minutes.', 'Cook small rounds in an oiled 10-inch skillet over medium-low heat, about 2 minutes a side, flipping once the edges set.'], { notes: 'The egg binds it.' });
    window.COOKIES = R('Banana Oat Cookies', ['2 ripe bananas, mashed', '1 cup rolled oats', '1/2 tsp cinnamon'], ['Heat the oven to 350°F and line a sheet pan.', 'Mix, scoop 2 tbsp mounds, flatten, and bake 12 to 15 minutes until set and golden at the edges.']);
    window.FLOURY = R('Banana Oat Cookies', ['2 ripe bananas, mashed', '1 cup rolled oats', '2 tbsp all-purpose flour', '1/2 tsp cinnamon'], COOKIES.steps);
    window.CHICK = R('Lemon chicken traybake', ['1 lb chicken thighs', '2 lemons', '1 lb potatoes, cubed', '2 tbsp olive oil'], ['Heat the oven to 425°F.', 'Roast on a sheet pan 25 minutes until golden.'], { tags: ['dinner'] });
    window.WRITE = BAD; window.FIX = GOOD;
    const idea = (title, how, base, keyStep, needs, uses) => ({ title, how, minutes: 15, uses: uses || ['Bananas', 'Rolled oats'], why: 'uses the bananas', base, keyStep, needs, calories: 300, protein: 9, fiber: 5, sodium: 80, satFat: 1 });
    window.IDEAS = [idea('Banana oat skillet cake', 'Mash 1 banana with 1/2 cup oats and 2 tbsp almond milk; cook in a skillet.', 'banana-oat pancakes', 'cook it through', null),
      idea('Banana milk porridge', 'Simmer 1/2 cup oats in 1 cup milk with 1 sliced banana, 5 minutes.', 'stovetop oatmeal', 'simmer 5 minutes', null, ['Rolled oats', 'Milk', 'Bananas']),
      idea('Banana egg pancakes', 'Blend 1 banana, 1 egg and 1/2 cup oats; rest 10 minutes; cook 3-inch rounds over medium-low until set.', 'classic banana-oat pancakes', 'rest the batter 10 minutes', '1 egg'),
      idea('Stovetop banana oatmeal', 'Simmer 1/2 cup oats in 1 cup water 5 minutes, stirring, with a drop of cooking oil; top with half a sliced banana and cinnamon.', 'stovetop oatmeal', 'simmer 5 minutes, stirring', null),
      idea('Overnight oats with lemon', 'Stir 1/2 cup oats into 1/2 cup almond milk with half a mashed banana; chill 6 hours; finish with lemon zest.', 'overnight oats', 'soak at least 6 hours', '1 lemon', ['Rolled oats', 'Almond milk', 'Bananas']),
      idea('Banana oat cookies', 'Mash 1 banana into 1/2 cup oats; bake 2 tbsp mounds at 350°F for 12 to 15 minutes until set.', 'two-ingredient banana oat cookies', 'flatten the mounds', 'none')];
    window.gate = pr => { GP.push(pr); const g = GQ.length ? GQ.shift() : GATE; if (typeof g === 'function') return g(pr);
      if (g === 'fails') return { verdict: 'fails', problems: ['There is no egg, so nothing binds the oats: it stays oatmeal in the pan.'], recipe: null, instead: 'Stovetop banana oatmeal', flagNotes: null };
      if (g === 'fixed') return { verdict: 'fixed', problems: ['Added 1 egg to bind the batter.', 'The oats are blended and the batter rests 10 minutes.'], recipe: FIX, instead: null, flagNotes: null };
      if (g === 'noted') return { verdict: 'works', problems: [], recipe: null, instead: null, flagNotes: 'The banana binds these at this ratio; it is a proven two-ingredient bake.' };
      if (g === 'junk') return { items: [] }; return { verdict: 'works', problems: [], recipe: null, instead: null, flagNotes: null }; };
    sample.json = async pr => { PRF.push(pr); if (UI.busy) LOAD.push([UI.busy.where, UI.busy.label, (document.querySelector('.thinking') || {}).textContent || '']);
      if (/strict test-kitchen editor/.test(pr)) return gate(pr);
      if (/Suggest up to 3 different/.test(pr)) return { ideas: IDEAS };
      if (/Write this dish out as a full recipe/.test(pr)) return { type: 'recipe', recipe: WRITE };
      if (/This failed when the household cooked it/.test(pr)) return { type: 'recipe', recipe: FIX };
      if (/Rewrite this household recipe so it fully fits/.test(pr)) return { ingredients: ['1 ripe banana', '1/2 cup almond flour', '1/4 cup almond milk'], steps: ['Mix.', 'Bake.'], nutrition: { calories: 280, protein: 8, fiber: 4, sodium: 90, satFat: 1 }, changes: ['Flour became almond flour.'], ...(window.FITW || {}) };
      if (/Task: the user describes a dish/.test(pr)) return { type: 'recipe', recipe: WRITE };
      if (/Task: the user pasted a recipe/.test(pr)) return { type: 'recipe', recipe: R('Grandma Banana Bread', ['3 bananas', '2 cups whole wheat flour', '1/3 cup olive oil', '1 egg'], ['Mix.', 'Bake at 350F for 55 minutes.']) };
      if (/Task: the household wants changes/.test(pr)) return { type: 'recipe', recipe: { ...WRITE } };
      if (/Plan ONE/.test(pr)) return window.SLOT || { title: 'Shakshuka', idea: 'Eggs poached in spiced tomato', base: 'classic shakshuka', keyStep: 'cover so the whites set', needs: null, portions: '', uses: [], kcal: { chase: 500, partner: 400 }, nutrition: { calories: 450, protein: 25, fiber: 6, sodium: 500, satFat: 4 } };
      const meal = (title, ideaTxt, base, keyStep) => ({ recipeId: null, title, idea: ideaTxt, base, keyStep, because: '', uses: [], portions: '', kcal: { chase: 600, partner: 500 }, nutrition: { calories: 550, protein: 40, fiber: 6, sodium: 500, satFat: 3 } });
      if (/Some meals in this household's plan/.test(pr)) return { days: [{ date: addDays(TODAY(), 1), breakfast: meal('Stovetop banana oatmeal', 'oats simmered in water with banana', 'stovetop oatmeal', 'simmer 5 minutes') }] };
      if (/Plan meals for this household/.test(pr)) return { taste: 'x', days: [{ date: addDays(TODAY(), 1), breakfast: meal('Banana oat pancakes', 'banana and oats mashed and fried in a skillet', 'banana pancakes', 'cook it through'), dinner: meal('Lemon chicken traybake', 'Chicken thighs roasted with lemon', 'classic sheet-pan lemon chicken', 'roast at 425F until 165F inside') }], tips: [] };
      if (/Two people have just logged/.test(pr)) return { people: [] };
      return {}; };
    savePantry([{ id: 'p1', name: 'Bananas', where: 'cupboard', added: TODAY() }, { id: 'p2', name: 'Rolled oats', where: 'cupboard', added: TODAY() }, { id: 'p3', name: 'Milk', where: 'fridge', added: TODAY() }, { id: 'p4', name: 'Almond milk', where: 'fridge', added: TODAY() }, { id: 'p5', name: 'Cinnamon', where: 'cupboard', added: TODAY() }, { id: 'p7', name: 'Peanut butter', where: 'cupboard', added: TODAY() }]);
    S.recipes = {}; render(true); });

  /* 4. the structural backstop, no Claude */
  const sc = await p.evaluate(() => { const T = (title, ing, steps, o) => structCheck({ title, ingredients: ing, steps: steps || ['Cook.'] }, o);
    return { bad: structCheck(BAD), good: structCheck(GOOD), goodBuilt: structCheck(GOOD, { built: true }), bread: T('Banana bread', ['3 bananas', '2 cups flour', '1 egg', '1/3 cup oil']), toast: T('Ezekiel toast with egg', ['1 slice Ezekiel bread', '1 egg']), burger: T('Turkey burgers', ['1 lb ground turkey', '1 tsp ground cumin']), fritter: T('Zucchini fritters', ['2 cups grated zucchini', '1 egg', '1/4 cup flour'], ['Mix and fry.']), cookie: T('Peanut butter oat cookies', ['1 cup oats', '1/2 cup peanut butter', '2 tbsp maple syrup']), quiche: T('Spinach quiche', ['1 crust', '1 cup spinach', '1 cup milk']), beanpatty: T('Black bean patties', ['1 can black beans', '1 tsp ground cumin']), flourpancake: T('Pancakes', ['1 cup flour', '1 cup milk', '2 tsp baking powder']), bakedoat: T('Baked oatmeal', ['2 cups oats', '2 cups milk', '2 bananas']),
      bakedOrder: T('Baked Blueberry Oatmeal', ['1 cup rolled oats', '1 banana, mashed', '1 cup almond milk'], ['Bake at 375F 30 minutes.']), dryBake: T('Blueberry Baked Oatmeal', ['2 cups rolled oats', '1 egg', '1/2 cup almond milk'], ['Bake at 375F 30 minutes.']),
      bananaCookies: T('Banana Oat Breakfast Cookies', ['2 ripe bananas, mashed', '1 cup rolled oats'], ['Bake at 350F 12 to 15 minutes until set.']), wetBatter: T('Banana Oat Pancakes', ['2 ripe bananas', '1 egg', '1 cup rolled oats, blended', '1 cup milk'], ['Blend, rest 10 minutes, cook 3-inch rounds.']),
      noBlend: T('Banana Oat Pancakes', ['1 banana', '1 egg', '1/2 cup rolled oats', '3 tbsp water'], ['Do not blend; stir together and cook rounds.']), postGrated: T('Zucchini fritters', ['2 medium zucchini, coarsely grated', '2 eggs', '1/2 cup almond flour'], ['Mix and fry, then drain on a paper towel-lined plate.']),
      frittata: structIssues({ title: 'Zucchini Dill Frittata', ingredients: ['6 eggs', '2 zucchini, grated', '2 tbsp dill'], steps: ['Whisk everything, pour into a skillet, cook covered.'] }),
      built: T('Banana Oat Pancakes', ['1 banana', '1 egg', '1/2 cup oat flour', '3 tbsp water'], ['Whisk together.', 'Cook rounds over medium-high heat for 2 minutes a side.'], { built: true }),
      temp: T('Turkey Spinach Meatballs', ['1 lb ground turkey', '2 cups fresh spinach, chopped', '1 (28 oz) can crushed tomatoes'], ['Brown the meatballs in a 12-inch skillet over medium heat until browned on all sides, 6 minutes.', 'Simmer in the sauce, covered, 12 minutes until tender.'], { built: true }) }; });
  ok('rule check: oats blended to a flour count as oats (allowed)', await p.evaluate(() => house({ title: 'a', ingredients: ['1/2 cup oat flour', '1/2 cup rolled oats, blended to a flour'], steps: ['x'] }).n === 0));
  ok('backstop flags the oat + banana + almond milk skillet cake: no binder, oats not blended, one big cake on the stove', sc.bad.length === 3 && /nothing to bind it; add 1 egg or 1 flax egg/.test(sc.bad[0]) && /Blend the oats/.test(sc.bad[1]) && /won't cook through on the stove/.test(sc.bad[2]), sc.bad);
  ok('backstop passes the proven version (egg, blended oats, rested, medium-low, a doneness cue), as written and as Claude-built', !sc.good.length && !sc.goodBuilt.length, [sc.good, sc.goodBuilt]);
  ok('backstop: quick bread with no leavening', sc.bread.length === 1 && /rise/.test(sc.bread[0]), sc.bread);
  ok('backstop: no false flags on toast, ground-meat burgers, cookies bound by nut butter, flour pancakes', !sc.toast.length && !sc.burger.length && !sc.cookie.length && !sc.flourpancake.length, [sc.toast, sc.burger, sc.cookie, sc.flourpancake]);
  ok('backstop: unsqueezed zucchini fritters, eggless quiche, unbound bean patties, eggless baked oatmeal', /Squeeze/.test(sc.fritter.join()) && /eggs/.test(sc.quiche.join()) && /binds/.test(sc.beanpatty.join()) && /bind/.test(sc.bakedoat.join()), [sc.fritter, sc.quiche, sc.beanpatty, sc.bakedoat]);
  ok('backstop: "Baked Blueberry Oatmeal" with no egg is caught (either word order); too little liquid in a baked oatmeal is caught', /nothing to bind/.test(sc.bakedOrder.join()) && /Too little liquid/.test(sc.dryBake.join()), [sc.bakedOrder, sc.dryBake]);
  ok('backstop: 2-ingredient banana oat cookies pass (banana binds a cookie)', !sc.bananaCookies.length, sc.bananaCookies);
  ok('backstop: too much liquid in a banana-oat batter; "do not blend" is not blending', /Too much liquid/.test(sc.wetBatter.join()) && /Blend the oats/.test(sc.noBlend.join()), [sc.wetBatter, sc.noBlend]);
  ok('backstop: "2 medium zucchini, coarsely grated" with only a paper-towel drain is caught', /Squeeze/.test(sc.postGrated.join()), sc.postGrated);
  ok('backstop: a frittata with raw grated zucchini gets a soft note', sc.frittata.length === 1 && !sc.frittata[0].hard && /water is gone/.test(sc.frittata[0].t), sc.frittata);
  ok('Claude-built recipes also get the rest, the heat, safe temperatures and doneness cues', /Rest the batter/.test(sc.built.join()) && /medium-low/.test(sc.built.join()) && sc.temp.join() === 'Cook the turkey to 165°F inside.', [sc.built, sc.temp]);
  const proven = await p.evaluate(() => [['Classic diner hash browns', ['2 large russet potatoes, peeled and shredded', '3 tbsp olive oil'], ['Squeeze the shredded potatoes dry in a towel.', 'Fry 5 minutes a side until golden.']], ['Swiss rösti', ['1 1/2 lb Yukon gold potatoes, parboiled and grated', '2 tbsp butter'], ['Press into a hot pan and cook 10 minutes a side.']], ['Classic falafel', ['1 cup dried chickpeas, soaked overnight', '1 small onion', '1 cup parsley', '1/2 tsp baking powder'], ['Pulse in a food processor.', 'Fry at 350F 3 to 4 minutes.']], ['Grilled portobello burgers', ['4 portobello caps', '2 tbsp balsamic vinegar'], ['Grill 4 to 5 minutes a side.']], ['Classic smash burgers', ['1 lb ground chuck (80/20)', 'salt'], ['Smash on a hot griddle.']], ['Pistachio crust salmon', ['4 salmon fillets', '1/2 cup pistachios'], ['Bake at 400F 12 minutes.']], ['Raw date-nut pie crust', ['1 1/2 cups walnuts', '1 cup Medjool dates, pitted'], ['Pulse until it sticks together.']], ['Lentil loaf', ['2 cups cooked lentils', '1 cup rolled oats', '2 flax eggs'], ['Bake at 350F 45 minutes until firm.']], ['Turkey meat loaf', ['1 1/2 lb lean ground turkey', '1/2 cup quick oats', '1 egg'], ['Bake at 375F to 165F inside.']], ['Chickpea flour omelette', ['1/2 cup chickpea flour', '1/2 cup water'], ['Cook 3 minutes a side.']], ['Tofu frittata', ['1 block firm tofu', '1 cup spinach'], ['Bake at 375F 30 minutes until set.']], ['Salmon with herb crust', ['2 salmon fillets', '1/4 cup parsley', '2 tbsp almond meal'], ['Roast 12 minutes at 425F.']]].map(([t, i, s]) => [t, structCheck({ title: t, ingredients: i, steps: s })]).filter(x => x[1].length));
  ok('backstop: no false flags on 12 proven recipes (hash browns, rösti, falafel, portobello and smash burgers, nut-crust salmon, date-nut crust, lentil and turkey loaf, chickpea-flour omelette, tofu frittata)', !proven.length, proven);
  const pw = await p.evaluate(() => structCheck({ title: 'Sweet Potato Chickpea Patties', ingredients: ['1 can chickpeas', '1 cup mashed sweet potato', '2 tbsp tahini'], steps: ['Form 6 patties and pan-fry 3 minutes a side.'] }, { pantry: true }));
  ok('from the kitchen with no egg or flax, the binder note says so instead of "add 1 egg"', pw.length === 1 && /no egg or flax in the kitchen; bake them/.test(pw[0]), pw);

  /* 2. meal ideas: up to 3, the kitchen standard, off-rule pantry items marked, and unsound ideas never shown */
  await p.evaluate(() => { PRF.length = 0; return mealIdeas('breakfast'); }); await wait();
  let st = await p.evaluate(() => { const pr = PRF[PRF.length - 1], m = S.household.ideas_breakfast; return { pr, ideas: m && m.ideas.map(x => [x.title, x.base || '', x.keyStep || '', x.needs || '']) }; });
  ok('meal ideas prompt: "up to 3", never pad, COOKRULES with the kitchen line, targets that can\'t be met said in "why"', /Suggest up to 3 different breakfasts/.test(st.pr) && /never pad the list/.test(st.pr) && st.pr.includes('Make food that works the first time') && /They are cooking from what is in their kitchen right now\. Never build a dish whose binder, leavening or setting agent/.test(st.pr) && /If their targets can't be met from what is allowed here, say so in "why"/.test(st.pr));
  ok('meal ideas prompt: neutral examples, and "needs" only for a flavour or garnish', /"base":string \(the proven, widely cooked dish it follows, such as "stovetop oatmeal"\)/.test(st.pr) && /"needs":string\|null \(only a flavour or garnish/.test(st.pr) && !/with egg\)/.test(st.pr) && !/such as "1 egg"/.test(st.pr.split('In the kitchen:')[1] || ''));
  ok('meal ideas prompt: pantry items that break the house rules are marked (milk, peanut butter)', /Milk \[fridge\] \(off the house rules: dairy; don't use\)/.test(st.pr) && /Peanut butter \[cupboard\] \(off the house rules: peanuts; don't use\)/.test(st.pr) && /Almond milk \[fridge\]\n/.test(st.pr), (st.pr.match(/Milk \[fridge\][^\n]*/) || [''])[0]);
  ok('ideas that won\'t hold together, use an off-rule item, or need an egg the kitchen lacks are never shown (a swap-only rule like cooking oil doesn\'t hide one)', st.ideas && st.ideas.map(x => x[0]).join('|') === 'Stovetop banana oatmeal|Overnight oats with lemon|Banana oat cookies', st.ideas && st.ideas.map(x => x[0]));
  ok('ideas keep base, keyStep and needs ("none" is dropped)', st.ideas && st.ideas[1][3] === '1 lemon' && st.ideas[2][3] === '' && st.ideas[0][1] === 'stovetop oatmeal', st.ideas);
  await p.evaluate(() => { S.household.ideas_lunch = { ...S.household.ideas_breakfast, meal: 'lunch' }; S.household.ideas_dinner = { ...S.household.ideas_breakfast, meal: 'dinner' }; UI.tab = 'today'; render(true); });
  st = await p.evaluate(() => { const c = document.querySelectorAll('.choices .idea')[1]; return c ? { base: (c.querySelector('.ibase') || {}).textContent, needs: (c.querySelector('.ineeds') || {}).textContent, muted: (c.querySelector('.ineeds') || { classList: { contains: () => true } }).classList.contains('muted') } : null; });
  ok('an idea shows "based on · key step" muted, and "needs" as its own plain line', st && st.base === 'based on overnight oats · key step: soak at least 6 hours' && st.needs === 'needs 1 lemon, not in your kitchen' && !st.muted, st);
  await p.screenshot({ path: 'f1-ideas.png', fullPage: true });
  await p.evaluate(() => { window.IDEAS0 = IDEAS; IDEAS = IDEAS.slice(0, 3); PRF.length = 0; $('#toast').hidden = true; return mealIdeas('lunch'); }); await wait();
  st = await p.evaluate(() => ({ toast: $('#toast').hidden ? '' : $('#toast').innerText, kept: (S.household.ideas_lunch.ideas || []).map(x => x.title) }));
  ok('when nothing that came back would cook from the kitchen, it says so', /Nothing that came back would cook from what's here/.test(st.toast), st);
  await p.evaluate(() => { IDEAS = IDEAS0; });

  /* 3. cook this, from the kitchen: the write-out, the gate, then the checks with no Claude */
  const cook = (setup, x) => p.evaluate(async ([setup, x]) => { go('today'); render(true); PRF.length = 0; GP.length = 0; LOAD.length = 0; $('#toast').hidden = true; delete UI.res.ideas; eval(setup); const n0 = Object.keys(S.recipes).length;
    await cookIdea(x, 'breakfast', TODAY()); render(true); const id = Object.keys(S.recipes).length > n0 ? Object.keys(S.recipes).pop() : null, r = id ? S.recipes[id] : null;
    return { n: PRF.length, gates: GP.length, write: PRF[0] || '', gate: GP[0] || '', gate2: GP[1] || '', saved: !!r, title: r && r.title, check: r && r.check, notes: r && r.notes, tab: UI.tab, rid: UI.recipeId, res: UI.res.ideas && UI.res.ideas.type, fail: (UI.res.ideas || {}).problems, toast: $('#toast').hidden ? '' : $('#toast').innerText, load: LOAD.map(l => l[1]) }; }, [setup, x]);
  const CK = { title: 'Banana oat cookies', how: 'Mash 1 banana into 1/2 cup oats; bake 2 tbsp mounds at 350°F for 12 to 15 minutes until set.', base: 'two-ingredient banana oat cookies', keyStep: 'flatten the mounds', n: { calories: 300, protein: 9, fiber: 5, sodium: 80, satFat: 1 } };
  st = await cook("WRITE = BAD; GATE = 'fails';", CK);
  ok('cook this: the write-out asks for the smallest batch that works and carries the kitchen standard', /Write it for 2 servings, or for the smallest batch the method works at/.test(st.write) && /They are cooking from what is in their kitchen right now/.test(st.write) && /It follows this proven recipe: two-ingredient banana oat cookies\./.test(st.write), st.write.slice(0, 200));
  ok('the gate, from the kitchen: "fixed" only with what is there, "fails" for a missing binder, never fixed by adding one; cook it in your head; no rule-breaking fixes', /using ONLY what is in their kitchen \(listed above\), water, salt, pepper, cooking oil and dried spices/.test(st.gate) && /never fix a recipe by adding one of those/.test(st.gate) && /Cook it in your head step by step/.test(st.gate) && /Never add an ingredient the house rules exclude/.test(st.gate) && /"flagNotes":string\|null/.test(st.gate));
  ok('the gate is told the app\'s flags as a rough hint that can be wrong', /A rough keyword check in the app suggested \(it can be wrong\): This batter has nothing to bind it/.test(st.gate));
  ok('"fails": nothing saved, stays on Today, says why, offers a proven dish', !st.saved && st.res === 'fails' && st.tab === 'today' && /There is no egg/.test(st.fail.join()), st);
  let html = await p.evaluate(() => (document.querySelector('.gatefail') || {}).textContent || '');
  ok('the failure shows where the ideas are, with "make … instead >"', /wouldn't cook as written, so it wasn't saved\. There is no egg/.test(html) && /make stovetop banana oatmeal instead >/.test(html), html);
  await p.screenshot({ path: 'f1-fails.png', fullPage: true });
  st = await cook("WRITE = BAD; GATE = 'fixed'; FIX = GOOD;", CK);
  ok('"fixed" that adds an egg the kitchen doesn\'t have fails: it needs 1 egg, and that isn\'t in your kitchen', !st.saved && st.res === 'fails' && /^It needs 1 egg, and that isn't in your kitchen\.$/.test(st.fail.join()), st.fail);
  st = await cook("WRITE = BAD; GATE = 'fixed'; FIX = GOOD; savePantry([...pantryItems(), { id: 'p6', name: 'Eggs', where: 'fridge', added: TODAY() }]);", CK);
  ok('"fixed" with an egg that is in the kitchen saves the corrected recipe, opens it and says what changed', st.saved && st.title === 'Banana Oat Pancakes' && st.check.v === 'fixed' && /Checked before saving and fixed so it cooks: Added 1 egg/.test(st.notes) && st.tab === 'recipes', st);
  html = await p.evaluate(() => [(document.querySelector('.ineedln') || {}).textContent || '', (document.querySelector('#view') || {}).innerText.includes('nothing to bind')]);
  ok('no "needs" line and no backstop note on it (the egg is in the kitchen)', !html[0] && !html[1], html);
  st = await cook("savePantry(pantryItems().filter(i => i.name !== 'Eggs')); WRITE = GOOD; GATE = 'works';", { ...CK, title: 'Banana egg pancakes', how: 'Blend 1 banana, 1 egg and 1/2 cup oats; cook rounds.', needs: '1 egg' });
  ok('an idea that named the egg it needs: the write-out and gate are told it was agreed, and it saves', st.saved && st.check.v === 'works' && /apart from 1 egg, which they have agreed to get/.test(st.write) && /plus 1 egg, which they have agreed to get/.test(st.gate), st.check);
  html = await p.evaluate(() => (document.querySelector('.ineedln') || {}).textContent || '');
  ok('its recipe page leads with a plain line: needs 1 egg (not in your kitchen)', html === 'needs 1 egg (not in your kitchen)', html);
  await p.evaluate(() => { openSlot(TODAY() + '_b', 'both'); render(true); });
  html = await p.evaluate(() => (document.querySelector('.mealcard .ineedln') || {}).textContent || '');
  ok('and so does its planned meal', html === 'needs 1 egg (not in your kitchen)', html);
  await p.evaluate(() => { UI.pick = null; UI.slot = null; });
  st = await cook("WRITE = COOKIES; GQ = ['works'];", { ...CK, title: 'Cookies A' });
  ok('a recipe with no flags the gate calls fine is not asked again', st.gates === 1 && st.saved && st.check.v === 'works', st.gates);
  st = await cook("WRITE = BAD; GQ = ['works', 'noted'];", { ...CK, title: 'Cookies B' });
  html = await p.evaluate(() => (document.querySelector('#view') || {}).innerText.includes('nothing to bind'));
  ok('"works" over a flag with no reason: asked once more ("You said works"); with a reason it saves and the flag is set aside', st.gates === 2 && /You said "works", but the app's check flagged/.test(st.gate2) && st.saved && st.check.v === 'works' && st.check.ok.includes('bind') && /banana binds/.test(st.check.note) && !html, st);
  st = await cook("WRITE = BAD; GQ = ['works', 'works'];", { ...CK, title: 'Cookies C' });
  ok('still "works" with no reason: the hard flags fail it', !st.saved && st.res === 'fails' && /nothing to bind it/.test(st.fail.join()), st.fail);
  st = await cook("WRITE = BAD; GQ = ['junk'];", { ...CK, title: 'Cookies D' });
  ok('the check couldn\'t run and the app\'s own check finds a hard problem: shown as the failure, not saved "unchecked"', !st.saved && st.res === 'fails' && /nothing to bind it/.test(st.fail.join()), st.fail);
  st = await cook("WRITE = COOKIES; GQ = ['junk'];", { ...CK, title: 'Cookies E' });
  ok('the check couldn\'t run on a sound recipe: saved, marked unchecked, and it says so', st.saved && st.check.v === 'unchecked' && /couldn't run/.test(st.toast), st);
  st = await cook("WRITE = COOKIES; FIX = FLOURY; GQ = ['fixed'];", { ...CK, title: 'Cookies F' });
  ok('a "fixed" that adds a house-rule break (all-purpose flour) is turned down; the recipe is kept as written, unchecked', st.saved && st.check.v === 'unchecked' && !/all-purpose/.test(JSON.stringify(st)), st.check);
  st = await cook("WRITE = COOKIES; GQ = [pr => { abortCtl.abort(); throw { code: 'cancelled' }; }];", { ...CK, title: 'Cookies G' });
  ok('Stop during "Checking it will cook": what was written is kept, unchecked, and it says so without leaving the page', st.saved && st.check.v === 'unchecked' && st.check.stopped && st.tab === 'today' && /is in the cookbook, not checked\./.test(st.toast), st);
  st = await cook("WRITE = BAD; GQ = [async () => { await new Promise(r => setTimeout(r, 300)); return gate('x'); }]; GATE = 'fails'; setTimeout(() => { go('plan'); render(true); }, 60);", { ...CK, title: 'Cookies H' });
  ok('"fails" after they\'ve moved to another page: a toast says so', !st.saved && st.tab === 'plan' && /wouldn't cook as written, so it wasn't saved\. Today's ideas say why\./.test(st.toast), st.toast);
  /* the loader, on the ideas line, through the real button */
  await p.evaluate(() => { WRITE = BAD; GATE = 'fails'; GQ.length = 0; go('today'); delete UI.res.ideas; LOAD.length = 0; render(true); });
  await p.click('.choices .idea [data-act=ideacook] >> nth=0', { timeout: 4000 }); await wait(400);
  st = await p.evaluate(() => LOAD);
  ok('the swirl loader says "Checking it will cook" during the gate, on the ideas line', st[1] && st[1][0] === 'ideas' && st[1][1] === 'Checking it will cook' && /Checking it will cook/.test(st[1][2]), st);

  /* build mode: they shop for what's missing; "fails" blocks; a reason keeps the preview clean; Stop keeps the preview */
  await p.evaluate(() => { delete UI.res.ideas; WRITE = BAD; GATE = 'fails'; GQ.length = 0; PRF.length = 0; GP.length = 0; go('recipes'); UI.recipeId = null; UI.recMode = 'build'; UI.drafts['ask-build'] = 'a banana oat skillet cake'; render(true); });
  await p.click('[data-act=ask][data-where=build]', { timeout: 4000 }); await wait(400);
  st = await p.evaluate(() => ({ n: PRF.length, std: PRF[0].includes('Make food that works the first time') && /never a novelty mash-up/.test(PRF[0]) && /they will shop for it: never reshape or fail a dish/.test(PRF[0]), gate: GP[0] || '', res: UI.res.build && UI.res.build.type, save: !!document.querySelector('[data-act=saveres][data-where=build]'), inst: !!document.querySelector('[data-act=gateinstead][data-where=build]') }));
  ok('build: they shop for what is missing (never failed for the pantry), the gate runs, "fails" leaves no Save button', st.n === 2 && st.std && /They will shop for anything missing, so never fail a dish because an ingredient isn't in their pantry/.test(st.gate) && !/using ONLY what is in their kitchen/.test(st.gate) && st.res === 'fails' && !st.save && st.inst, st.res);
  await p.evaluate(() => { WRITE = COOKIES; GATE = 'works'; PRF.length = 0; }); await p.click('[data-act=gateinstead][data-where=build]', { timeout: 4000 }); await wait(400);
  st = await p.evaluate(() => ({ asked: /User input:\n"""\nStovetop banana oatmeal/.test(PRF[0] || ''), res: UI.res.build && UI.res.build.type, check: UI.res.build && UI.res.build.recipe && UI.res.build.recipe.check }));
  ok('"make … instead >" builds the proven dish, through the gate again', st.asked && st.res === 'recipe' && st.check && st.check.v === 'works', st);
  await p.evaluate(() => { WRITE = BAD; GQ = ['works', 'noted']; UI.drafts['ask-build'] = 'banana oat skillet cake'; render(true); }); await p.click('[data-act=ask][data-where=build]', { timeout: 4000 }); await wait(400);
  st = await p.evaluate(() => ({ check: UI.res.build && UI.res.build.recipe && UI.res.build.recipe.check, html: [...document.querySelectorAll('.card .swapnote, .card .small.muted')].map(e => e.textContent).join(' | ') }));
  ok('the gate\'s reason shows on the preview, and the flags it set aside don\'t', st.check && st.check.v === 'works' && /checked: it will cook as written\. The banana binds these/.test(st.html) && !/nothing to bind/.test(st.html), st.html);
  await p.fill('#sv-build', '2', { timeout: 4000 }); await p.click('[data-act=saveres][data-where=build]', { timeout: 4000 }); await wait();
  st = await p.evaluate(() => { const r = S.recipes[UI.recipeId] || {}; return { title: r.title, check: r.check, swap: [...document.querySelectorAll('#view .swapnote')].map(e => e.textContent).join(' | ') }; });
  ok('a "works" build saves with its check; the page leaves out the flags the check set aside', st.title === 'Banana Oat Skillet Cake' && st.check && st.check.v === 'works' && !/nothing to bind/.test(st.swap), st);
  await p.evaluate(() => { GQ = [pr => { abortCtl.abort(); throw { code: 'cancelled' }; }]; UI.recipeId = null; UI.recMode = 'build'; UI.drafts['ask-build'] = 'oat pancakes'; render(true); return askClaude('build', 'build').then(() => render(true)); }); await wait();
  st = await p.evaluate(() => ({ res: UI.res.build && UI.res.build.type, c: UI.res.build && UI.res.build.recipe && UI.res.build.recipe.check, busy: UI.busy, line: [...document.querySelectorAll('.card .small.muted')].map(e => e.textContent).join(' | ') }));
  ok('Stop during "Checking it will cook" keeps the recipe that was written, marked "not checked"', st.res === 'recipe' && st.c && st.c.v === 'unchecked' && st.c.stopped && !st.busy && /not checked: the check was stopped/.test(st.line), st.c);
  await p.evaluate(() => { WRITE = COOKIES; GQ = ['junk']; delete UI.res.build; UI.drafts['ask-build'] = 'oat cookies'; return askClaude('build', 'build'); }); await wait(); await p.evaluate(() => render(true));
  st = await p.evaluate(() => ({ c: UI.res.build && UI.res.build.recipe && UI.res.build.recipe.check, t: [...document.querySelectorAll('.card .small.muted')].map(e => e.textContent).join(' | ') }));
  ok('a check that could not run on a sound build keeps the preview, marked "not checked"', st.c && st.c.v === 'unchecked' && /the cook check didn't run/.test(st.t), st.c);
  await p.evaluate(() => { WRITE = BAD; GQ = ['junk']; delete UI.res.build; UI.drafts['ask-build'] = 'oat skillet cake'; return askClaude('build', 'build'); }); await wait();
  st = await p.evaluate(() => UI.res.build && UI.res.build.type);
  ok('a check that could not run on a build the app\'s check fails: shown as the failure', st === 'fails', st);
  await p.evaluate(() => { delete UI.res.build; UI.recMode = null; });

  /* imports are never rewritten or gated, only flagged */
  await p.evaluate(() => { PRF.length = 0; UI.recipeId = null; UI.recMode = 'import'; UI.drafts['ask-import'] = 'Grandma banana bread: 3 bananas, 2 cups flour...'; render(true); });
  await p.click('[data-act=ask][data-where=import]', { timeout: 4000 }); await wait(400);
  st = await p.evaluate(() => ({ n: PRF.length, gate: PRF.some(x => /strict test-kitchen/.test(x)), res: UI.res.import && UI.res.import.recipe && UI.res.import.recipe.title, flag: [...document.querySelectorAll('.card .swapnote')].map(e => e.textContent).join(' | ') }));
  ok('imports: no gate call, no rewrite, the backstop flags the missing leavening', st.n === 1 && !st.gate && st.res === 'Grandma Banana Bread' && /Nothing here makes it rise/.test(st.flag), st);
  await p.evaluate(() => { delete UI.res.import; UI.recMode = null; });

  /* the recipe page: a built recipe with no safe temperature gets it as a note; a doneness cue note is for the check only */
  await p.evaluate(() => { put('recipes', 'ck', { ...CHICK, origin: 'built' }); UI.recipeId = 'ck'; render(true); });
  html = await p.evaluate(() => [...document.querySelectorAll('#view .swapnote')].map(e => e.textContent).join(' | '));
  ok('recipe page: "Cook the chicken to 165°F inside." on a built recipe that leaves it out; no doneness-cue note there', /Cook the chicken to 165°F inside\./.test(html) && !/doneness cue/.test(html), html);

  /* 5. "it didn't work >" on a recipe: a short box, saved with the recipe and the household's flops */
  await p.evaluate(() => { put('recipes', 'bad', { ...BAD, origin: 'built' }); UI.recipeId = 'bad'; render(true); window.scrollTo(0, 0); });
  html = await p.evaluate(() => [...document.querySelectorAll('#view .swapnote')].map(e => e.textContent).join(' | '));
  ok('the recipe page shows one short swap-style backstop note, the two hard problems first', /↳ This batter has nothing to bind it; add 1 egg or 1 flax egg\. Blend the oats to a flour first, or the batter stays loose\./.test(html), html);
  await p.click('[data-act=flopopen][data-id]', { timeout: 4000 }); await wait(200);
  st = await p.evaluate(() => ({ box: !!document.querySelector('#ask-flop'), mic: document.querySelector('.flopbox') ? document.querySelector('.flopbox').innerHTML.includes('data-act="flopsave"') : false }));
  ok('"it didn\'t work >" opens a short box', st.box && st.mic, st);
  await p.fill('#ask-flop', 'it never set, it stayed oatmeal in the pan', { timeout: 4000 }); await p.click('[data-act=flopsave]', { timeout: 4000 }); await wait();
  st = await p.evaluate(() => ({ list: (S.household.flops || {}).list, mark: S.recipes.bad.flop, html: (document.querySelector('.flopln') || {}).textContent || '', fix: !!document.querySelector('[data-act=flopfix]') }));
  ok('the flop is saved with the recipe (title, what, date, who) and marks it', st.list && st.list[0].title === 'Banana Oat Skillet Cake' && st.list[0].what === 'it never set, it stayed oatmeal in the pan' && st.list[0].who && st.list[0].d && st.mark && st.mark.what === st.list[0].what, st.list);
  ok('the recipe shows what happened and offers "fix this recipe >"', /didn't work \(.*\): it never set/.test(st.html) && st.fix, st.html);
  await p.screenshot({ path: 'f1-flop.png', fullPage: true });
  await p.evaluate(() => { PRF.length = 0; return mealIdeas('lunch'); }); await wait();
  st = await p.evaluate(() => PRF[0] || '');
  ok('flops reach later prompts', st.includes('These failed when they cooked them: Banana Oat Skillet Cake (it never set, it stayed oatmeal in the pan). Never repeat that mistake.'));

  /* "fix this recipe >": a corrected proven version through the gate, then Replace; a fix with a swap is never a dead end */
  await p.evaluate(() => { GATE = 'works'; GQ.length = 0; FIX = GOOD; PRF.length = 0; LOAD.length = 0; go('recipes'); UI.recipeId = 'bad'; render(true); });
  await p.click('[data-act=flopfix]', { timeout: 4000 }); await wait(400);
  st = await p.evaluate(() => ({ n: PRF.length, fixp: /This failed when the household cooked it\. What happened, in their words: "it never set, it stayed oatmeal in the pan"/.test(PRF[0] || ''), shop: /they will shop for it/.test(PRF[0] || ''), gate: /strict test-kitchen/.test(PRF[1] || ''), load: LOAD.map(x => x[1]), res: UI.res.flop && UI.res.flop.type, btn: !!document.querySelector('[data-act=saveres][data-where=flop][data-replace]') }));
  ok('fix this recipe: one fix call with what happened, then the gate, shown with Replace this recipe', st.n === 2 && st.fixp && st.shop && st.gate && st.load.join() === 'Fixing the recipe,Checking it will cook' && st.res === 'recipe' && st.btn, st);
  await p.click('[data-act=saveres][data-where=flop][data-replace]', { timeout: 4000 }); await wait();
  st = await p.evaluate(() => ({ r: S.recipes.bad, list: (S.household.flops || {}).list, open: !!document.querySelector('[data-act=flopopen][data-id]') }));
  ok('Replace saves the fixed recipe, clears the mark, and marks the lesson fixed (it stays in the list)', st.r.title === 'Banana Oat Pancakes' && st.r.ingredients.includes('1 egg') && !st.r.flop && st.list.length === 1 && !!st.list[0].fixed && st.open, st.list);
  await p.evaluate(() => { put('recipes', 'b2', { ...COOKIES, origin: 'built', flop: { d: TODAY(), what: 'they spread flat', who: 'chase' } }); FIX = FLOURY; UI.recipeId = 'b2'; render(true); return flopFix('b2'); }); await wait();
  st = await p.evaluate(() => ({ btn: [...document.querySelectorAll('[data-where=flop]')].map(b => b.dataset.act + ':' + b.textContent.trim()), blocked: /can't be saved/.test((document.querySelector('.flopln') || {}).textContent || ''), swap: /Swap the/.test((document.querySelector('.flopln') || {}).textContent || '') }));
  await p.click('[data-act=saveres][data-where=flop][data-replace]', { timeout: 4000 }).catch(() => { }); await wait();
  const s5 = await p.evaluate(() => S.recipes.b2.ingredients.includes('2 tbsp all-purpose flour'));
  ok('a fix that needs a swap shows the swap note and can still Replace (not a dead end)', st.btn.some(b => /saveres:Replace/i.test(b)) && !st.blocked && st.swap && s5, st);

  /* tweak: a built recipe gets the corrected version; their own recipe keeps what they asked, the check's fixes only noted;
     "fails" never throws their change away */
  await p.evaluate(() => { FIX = GOOD; GATE = 'fixed'; WRITE = BAD; PRF.length = 0; put('recipes', 'tb', { ...BAD, origin: 'built' }); UI.recipeId = 'tb'; UI.rpanel = { id: 'tb', v: 'tweak' }; UI.drafts['ask-tweak'] = 'make it a skillet cake'; render(true); return askClaude('tweak', 'tweak'); }); await wait();
  st = await p.evaluate(() => ({ std: (PRF[0] || '').includes('Make food that works the first time'), gate: /strict test-kitchen/.test(PRF[1] || ''), r: UI.res.tweak && UI.res.tweak.recipe }));
  ok('tweak of a built recipe: COOKRULES, the gate, and "fixed" swaps in the corrected recipe', st.std && st.gate && st.r && st.r.title === 'Banana Oat Pancakes' && st.r.check.v === 'fixed' && /fixed so it cooks/.test(st.r.notes), st.r && st.r.title);
  await p.evaluate(() => { delete UI.res.tweak; WRITE = { ...COOKIES, title: "Grandma's cookies" }; put('recipes', 'imp', { ...COOKIES, title: "Grandma's cookies", origin: 'imported', ingredients: [...COOKIES.ingredients, '2 tbsp honey'] }); UI.recipeId = 'imp'; UI.rpanel = { id: 'imp', v: 'tweak' }; UI.drafts['ask-tweak'] = 'take the honey out, nothing else'; render(true); return askClaude('tweak', 'tweak').then(() => render(true)); }); await wait();
  st = await p.evaluate(() => ({ r: UI.res.tweak && UI.res.tweak.recipe, line: [...document.querySelectorAll('.card p.small')].map(e => e.textContent).join(' | '), btns: document.querySelectorAll('[data-act=saveres][data-where=tweak]').length }));
  ok('tweak of their own recipe: kept exactly as asked; the check\'s fixes are only noted', st.r && st.r.title === "Grandma's cookies" && !st.r.ingredients.includes('1 egg') && st.r.check.v === 'noted' && /the cook check suggests, not applied: Added 1 egg/.test(st.line) && st.btns === 2, st.r && st.r.check);
  await p.evaluate(() => { GATE = 'fails'; delete UI.res.tweak; UI.drafts['ask-tweak'] = 'take the honey out, nothing else'; return askClaude('tweak', 'tweak').then(() => render(true)); }); await wait();
  st = await p.evaluate(() => ({ type: UI.res.tweak && UI.res.tweak.type, c: UI.res.tweak && UI.res.tweak.recipe && UI.res.tweak.recipe.check, line: [...document.querySelectorAll('.card p.small')].map(e => e.textContent).join(' | '), btns: document.querySelectorAll('[data-act=saveres][data-where=tweak]').length }));
  ok('tweak "fails": their change is kept, the problems show above Replace / Save as new', st.type === 'recipe' && st.c.v === 'fails' && /the cook check says this may not work: There is no egg/.test(st.line) && st.btns === 2, st);
  await p.click('[data-act=saveres][data-where=tweak][data-replace]', { timeout: 4000 }); await wait();
  html = await p.evaluate(() => [...document.querySelectorAll('#view .swapnote')].map(e => e.textContent).join(' | '));
  ok('kept anyway: the recipe page keeps the warning', /The cook check said this may not work: There is no egg/.test(html), html);
  await p.evaluate(() => { UI.rpanel = null; });

  /* the Whole30* version: "fails" keeps the old recipe as it was; "fixed" saves; a fix that brings back a rule break is turned down */
  await p.evaluate(() => { put('recipes', 'wf', { title: 'Flour pancakes', servings: 2, ingredients: ['1 cup all-purpose flour', '1 cup milk', '1 egg', '2 tsp sugar', '2 tbsp butter'], steps: ['Mix.', 'Cook on a griddle.'], origin: 'imported', nutrition: { calories: 300, protein: 8, fiber: 1, sodium: 300, satFat: 6 } }); UI.recipeId = 'wf'; UI.ver.wf = 'fit'; GATE = 'fails'; PRF.length = 0; render(true); });
  await p.evaluate(() => ACT.makefit({ dataset: { id: 'wf' } })); await wait();
  st = await p.evaluate(() => ({ std: (PRF[0] || '').includes('Make food that works the first time') && /adjust the amounts and method/.test(PRF[0] || ''), gate: /strict test-kitchen/.test(PRF[1] || ''), fit: !!S.recipes.wf.fit, res: UI.res.fit && UI.res.fit.type }));
  await p.evaluate(() => render(true));
  const fitHtml = await p.evaluate(() => (document.querySelector('.gatefail') || {}).textContent || '');
  ok('Whole30* version: COOKRULES, the gate, and "fails" saves no broken version', st.std && st.gate && !st.fit && st.res === 'fails' && /Flour pancakes \(Whole30\*\) wouldn't cook/.test(fitHtml), st);
  await p.evaluate(() => { GATE = 'fixed'; FIX = GOOD; delete UI.res.fit; return ACT.makefit({ dataset: { id: 'wf' } }); }); await wait();
  st = await p.evaluate(() => S.recipes.wf.fit);
  ok('Whole30* version: "fixed" saves the corrected one and lists the fixes in what changed', st && st.ingredients.includes('1 egg') && st.changes.some(c => /^Checked before saving: Added 1 egg/.test(c)) && st.check.v === 'fixed', st && st.changes);
  await p.evaluate(() => { GATE = 'fixed'; FIX = { ...GOOD, ingredients: [...GOOD.ingredients, '1/2 cup all-purpose flour'] }; window.FITW = { ingredients: ['1 cup almond flour', '1 cup almond milk', '1 egg', '1 tsp baking powder', '1 tbsp olive oil'], steps: ['Whisk together and rest 5 minutes.', 'Cook 1/4 cup rounds on an oiled griddle over medium-low until bubbles set at the edges, 2 to 3 minutes a side.'] }; delete UI.res.fit; return ACT.makefit({ dataset: { id: 'wf' } }); }); await wait();
  st = await p.evaluate(() => ({ fit: S.recipes.wf.fit, flagged: house(fitOf(S.recipes.wf)).list.map(x => x.why) }));
  ok('Whole30* version: a "fixed" that adds all-purpose flour back is turned down; the version saved fits the rules', st.fit && st.fit.ingredients.includes('1 cup almond flour') && !st.fit.ingredients.some(l => /all-purpose/.test(l)) && !st.flagged.length && st.fit.check.v === 'unchecked', st);
  await p.evaluate(() => { GATE = 'works'; FIX = GOOD; window.FITW = null; });

  /* 5 on ideas: "it didn't work >", the mark, and "fix this recipe >" */
  await p.evaluate(() => { GATE = 'works'; GQ.length = 0; WRITE = BAD; delete UI.res.ideas; go('today'); render(true); window.scrollTo(0, 0); });
  await p.click('.choices .idea [data-act=flopopen] >> nth=0', { timeout: 4000 }); await wait(200);
  st = await p.evaluate(() => ({ n: document.querySelectorAll('#ask-flop').length, under: !!document.querySelectorAll('.choices .idea')[0].querySelector('#ask-flop'), t: document.querySelectorAll('.choices .idea')[0].querySelector('b') && document.querySelectorAll('.choices .idea')[0].querySelector('b').textContent }));
  ok('on an idea, the box opens under that idea only', st.n === 1 && st.under, st);
  await p.fill('#ask-flop', 'it was watery and bland', { timeout: 4000 }); await p.click('[data-act=flopsave]', { timeout: 4000 }); await wait();
  st = await p.evaluate(() => ({ f: S.household.flops.list[0], html: document.querySelectorAll('.choices .idea')[0].textContent }));
  ok('an idea flop is saved (title, what, who, date) and shown on the idea', st.f.title === 'Stovetop banana oatmeal' && st.f.what === 'it was watery and bland' && /didn't work/.test(st.html) && /fix this recipe >/.test(st.html), st.f);
  await p.evaluate(() => { PRF.length = 0; FIX = R('Stovetop Banana Oatmeal', ['1/2 cup rolled oats', '1 cup water', '1/2 banana, sliced', 'pinch of salt'], ['Bring the water and salt to a boil in a small saucepan.', 'Stir in the oats and simmer over medium-low, stirring, 5 minutes until creamy.', 'Top with the banana.']); }); await p.click('.choices .idea >> nth=0 >> [data-act=ideafix]', { timeout: 4000 }); await wait(400);
  st = await p.evaluate(() => { const r = S.recipes[UI.recipeId] || {}; return { n: PRF.length, fixp: /This failed when the household cooked it\. What happened, in their words: "it was watery and bland"/.test(PRF[0] || '') && /Dish: Stovetop banana oatmeal/.test(PRF[0] || '') && /They are cooking from what is in their kitchen right now/.test(PRF[0] || ''), gate: /strict test-kitchen/.test(PRF[1] || ''), tab: UI.tab, fromIdea: r.fromIdea, check: r.check, fixed: S.household.flops.list.find(f => f.title === 'Stovetop banana oatmeal').fixed }; });
  ok('idea "fix this recipe >" with no recipe yet: the fix (from the kitchen), the gate, saved and opened, flop marked fixed', st.n === 2 && st.fixp && st.gate && st.tab === 'recipes' && st.fromIdea === 'Stovetop banana oatmeal' && st.check.v === 'works' && !!st.fixed, st);
  /* an idea whose recipe they kept and changed: through the recipe page's preview, nothing written over */
  await p.evaluate(() => { const meal = 'breakfast'; S.household['ideas_' + meal] = { ...S.household['ideas_' + meal], ideas: [{ title: 'Salmon cakes', how: 'canned salmon, egg, oats', n: { calories: 400, protein: 30, fiber: 2, sodium: 300, satFat: 2 } }], at: 'y' };
    put('recipes', 'sc', { title: 'Salmon cakes (our way)', fromIdea: 'Salmon cakes', origin: 'built', candidate: false, liked: true, kind: 'main', servings: 4, ingredients: ['2 cans salmon', '2 eggs', '1/2 cup oats', 'our secret: 1 tbsp capers'], steps: ['Mix.', 'Fry.'], notes: 'Kami likes extra lemon.' });
    put('household', 'flops', { list: [{ id: 'f9', title: 'Salmon cakes', d: TODAY(), what: 'fell apart', who: 'partner', rid: 'sc' }, ...flops()] }); FIX = R('Salmon Cakes', ['2 cans salmon, drained', '2 eggs', '1/2 cup oats, blended fine'], ['Mix and chill 20 minutes.', 'Fry in a 12-inch skillet over medium 4 minutes a side until golden.']); PRF.length = 0; });
  await p.evaluate(() => fixIdea(ideasFor('breakfast').ideas[0], 'breakfast', TODAY())); await wait(300);
  st = await p.evaluate(() => { const r = S.recipes.sc; return { tab: UI.tab, rid: UI.recipeId, title: r.title, capers: r.ingredients.some(l => /capers/.test(l)), notes: r.notes, kind: r.kind, preview: UI.res.flop && UI.res.flop.forId, btn: !!document.querySelector('[data-act=saveres][data-where=flop][data-replace]') }; });
  ok('idea "fix this recipe >" on a recipe they kept: opens it with the fix as a preview; their recipe is untouched until Replace', st.tab === 'recipes' && st.rid === 'sc' && st.title === 'Salmon cakes (our way)' && st.capers && st.notes === 'Kami likes extra lemon.' && st.kind === 'main' && st.preview === 'sc' && st.btn, st);
  await p.click('[data-act=saveres][data-where=flop][data-replace]', { timeout: 4000 }); await wait();
  st = await p.evaluate(() => ({ r: S.recipes.sc, f: flops().find(f => f.id === 'f9') }));
  ok('Replace there marks the idea\'s lesson fixed too', st.r.title === 'Salmon Cakes' && st.r.fromIdea === 'Salmon cakes' && !st.r.flop && !!st.f.fixed, st.f);

  /* plans: COOKRULES, base / keyStep on the slot, and a meal that won't hold together as described is sent back */
  await p.evaluate(() => { PRF.length = 0; go('plan'); UI.week = monday(TODAY()); return fillPlan(); }); await wait();
  st = await p.evaluate(() => ({ std: (PRF[0] || '').includes('Make food that works the first time') && /"base":string,"keyStep":string/.test(PRF[0] || '') && /for a batter, patty, fritter, crust or bake it names what binds or raises it/.test(PRF[0] || ''), redo: PRF.find(x => /Some meals in this household's plan/.test(x)) || '', slot: slotOf(addDays(TODAY(), 1), 'd', 'chase'), b: slotOf(addDays(TODAY(), 1), 'b', 'chase') }));
  ok('fillPlan: COOKRULES and base/keyStep asked for, kept on the slot', st.std && st.slot && st.slot.base === 'classic sheet-pan lemon chicken' && st.slot.keyStep, st.slot);
  ok('a planned meal that won\'t hold together as described is sent back and replaced', /"Banana oat pancakes" was taken out because it wouldn't hold together as described: This batter has nothing to bind it/.test(st.redo) && st.b && st.b.title === 'Stovetop banana oatmeal', st.b && st.b.title);
  await p.evaluate(() => { PRF.length = 0; openSlot(addDays(TODAY(), 1) + '_d', 'both'); render(true); return slotRegen('make it lighter'); }); await wait();
  st = await p.evaluate(() => ({ std: (PRF[0] || '').includes('Make food that works the first time') && /"base":string \(the proven dish it follows/.test(PRF[0] || ''), slot: slotOf(addDays(TODAY(), 1), 'd', 'chase'), card: (document.querySelector('.mealcard .ibase') || {}).textContent }));
  ok('slot change: COOKRULES; the meal card shows "based on · key step"', st.std && st.slot.base === 'classic shakshuka' && st.card === 'based on classic shakshuka · key step: cover so the whites set', st.card);
  await p.screenshot({ path: 'f1-slot.png', fullPage: true });
  await p.evaluate(() => { window.SLOT = { title: 'Zucchini fritters', idea: 'grated zucchini fried in spoonfuls', base: 'fritters', keyStep: 'fry', portions: '', uses: [], kcal: { chase: 500, partner: 400 }, nutrition: { calories: 450, protein: 25, fiber: 6, sodium: 500, satFat: 4 } }; $('#toast').hidden = true; return slotRegen(''); }); await wait();
  st = await p.evaluate(() => ({ toast: $('#toast').hidden ? '' : $('#toast').innerText, slot: slotTitle(slotOf(addDays(TODAY(), 1), 'd', 'chase')) }));
  ok('slot change: a meal that won\'t hold together as described isn\'t used', /wouldn't hold together as described, so it wasn't used/.test(st.toast) && st.slot === 'Shakshuka', st);
  await p.evaluate(() => { window.SLOT = null; UI.pick = null; UI.slot = null; PRF.length = 0; return roundOut('b'); }); await wait();
  st = await p.evaluate(() => PRF[0] || '');
  ok('round out: COOKRULES for anything that needs cooking', /Anything you suggest that needs cooking follows this:\nMake food that works the first time/.test(st));

  } catch (e) { out.push('FAIL exception: ' + String(e.message).split('\n')[0]); }
  console.log(out.join('\n')); console.log(out.some(l => l.startsWith('FAIL')) ? 'SOME FAILED' : 'all passed');
  console.log(errs.join('\n') || 'no errors'); await b.close(); })();
