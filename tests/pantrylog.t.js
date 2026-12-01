const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const body = fs.readFileSync(process.env.APP || '/home/user/HelloWorld/whole-table.html', 'utf8'); const PAGE = __dirname + '/page.html'; fs.writeFileSync(PAGE, '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>body{margin:0}[hidden]{display:none!important}</style></head><body>' + body + '</body></html>');
  await p.addInitScript(() => { window.PR = []; const sample = Object.assign(async () => ({ text: '' }), { limits: async () => ({ images: { maxCount: 4, maxInputBytes: 9e6, mediaTypes: ['image/jpeg', 'image/png'] } }), json: async pr => { window.PR.push(pr); const said = (pr.match(/They said: "([^"]*)"/) || [])[1]; if (said != null && window.SAY && window.SAY[said]) return JSON.parse(JSON.stringify(window.SAY[said])); if (/from this household's own kitchen, give one standard serving/.test(pr) && window.EST) { window.ESTN = (window.ESTN || 0) + 1; return JSON.parse(JSON.stringify(window.EST)); } if (/This photo shows what one adult ate/.test(pr) && window.PHOTO) return JSON.parse(JSON.stringify(window.PHOTO)); if (/Those figures are fixed/.test(pr)) return { protein: 20, fiber: 3, sodium: 600, satFat: 4 }; return { items: [{ who: 'partner', meal: 'lunch', what: '2 eggs', source: 'estimate', calories: 144, protein: 12, fiber: 0, sodium: 140, satFat: 3 }, { who: 'partner', meal: 'lunch', what: '1 slice toast', source: 'estimate', calories: 80, protein: 3, fiber: 2, sodium: 150, satFat: 0 }] }; } }); window.claude = { use: async n => n === 'sample' ? sample : null }; });
  await p.goto('file://' + PAGE); await p.waitForTimeout(900);
  await p.evaluate(() => { const t = TODAY(), N = (c, pr) => ({ calories: c, protein: pr, fiber: 4, sodium: 300, satFat: 2 }); S.profiles = { chase: { name: 'Chase', sex: 'm', age: 30, weightLb: 147, heightFt: 5, heightIn: 10, activity: 'moderate' }, partner: { name: 'Kami', sex: 'f', age: 30, weightLb: 159.6, heightFt: 5, heightIn: 5, activity: 'light', goalWeight: 155 } };
    S.eaten = {}; for (let i = 0; i < 7; i++) { const d = addDays(t, -i); S.eaten[d] = { date: d, entries: [{ id: 'b' + i, who: 'partner', meal: 'breakfast', what: 'Muesli with berries', n: N(320, 10), est: true }, { id: 'l' + i, who: 'partner', meal: 'lunch', what: 'Chicken salad', n: N(480 + i * 40, 35), est: true, pm: 60 }, ...(i ? [{ id: 'd' + i, who: 'both', meal: 'dinner', what: 'Salmon and rice', n: N(620, 40) }] : [])] }; }
    const days = {}; let w = 166; for (let i = 40; i >= 1; i--) { const d = addDays(t, -i); w -= .15; days[d] = { wt: +w.toFixed(1), eat: i > 13 ? 1250 : undefined, burn: 2000 }; }
    S.household = { foods_partner: { list: [{ name: "Banana", serving: "1 medium", cal: 105, p: 1.3 }, { name: "Ezekiel 4:9 cinnamon raisin bread", serving: "1 slice (34 g)", cal: 80, p: 3, c: 18, fib: 2, fat: .5 }, { name: "Kirkland peanuts", serving: "1/4 cup (30 g)", cal: 170, p: 8, c: 6, fib: 3 }] }, kt_partner: { s: { goalWt: 155, goalDate: '2026-12-31', startDate: '2026-11-03', startWt: 166.5, cal: 1200, calFloor: 1000, protein: 60, fiber: 25, water: 80, calMode: 'auto', autoFrom: '2026-11-29', tdeeFrom: '', holidays: {} }, days } };
    ls('setup', 'done'); UI.tab = 'today'; UI.diaryWho = 'partner'; render(true); });
  /* ---------- impl12: eating from the pantry ---------- */
  const fail = [], ok = (name, cond, info) => { console.log((cond ? 'ok    ' : 'FAIL  ') + name + (cond ? '' : '  ' + JSON.stringify(info))); if (!cond) fail.push(name); };
  const N = (c, p) => ({ calories: c, protein: p, fiber: 2, sodium: 100, satFat: 1 });
  await p.evaluate(() => { const t = TODAY();
    S.products = { prg: { name: 'Maple granola', brand: 'Acme', servingSize: '1/2 cup (45 g)', nutrition: { calories: 210, protein: 5, fiber: 4, sodium: 95, satFat: 1.5, carbs: 30, fat: 8 } } };
    savePantry([{ id: 'pb', name: 'Black beans', qty: '15 oz can', section: 'Pantry', added: t, n: 3, level: .5 }, { id: 'po', name: 'Rolled oats', qty: '10 cups', section: 'Pantry', added: t, level: 1 },
      { id: 'pg', name: 'Granola', section: 'Pantry', added: t, pid: 'prg', total: 10, left: 10 }, { id: 'pe', name: 'Eggs', section: 'Dairy & Eggs', added: t, total: 12, left: 4, unit: 'pieces' },
      { id: 'pk', name: 'Kirkland peanuts', qty: '40 oz jar', section: 'Pantry', added: t, level: .5 }, { id: 'ps', name: 'Spinach', section: 'Produce', added: t }, { id: 'pv', name: 'Broccoli', qty: '1 lb', section: 'Produce', where: 'fridge', added: t, level: 1 }]);
    S.shopping = {}; UI.tab = 'today'; render(true); });
  const snap = () => p.evaluate(() => ({ pan: JSON.stringify(pantryItems()), eat: JSON.stringify((S.eaten[TODAY()].entries || []).map(e => { const o = { ...e }; delete o.at; return o; })) }));
  const item = id => p.evaluate(id => pantryItems().find(i => i.id === id), id);
  const toastText = () => p.evaluate(() => $('#toast').hidden ? '' : $('#toast').textContent);
  const say = async (text, reply) => { await p.evaluate(([t, r]) => { window.SAY = { [t]: r }; UI.lgWay = 'ask'; render(true); }, [text, reply]); await p.fill('#lg-q', text); await p.click('#lglog'); await p.waitForTimeout(500); };
  await p.click('.eatline [data-act=logopen]'); await p.waitForTimeout(300);
  await p.evaluate(() => { UI.logMeal = 'lunch'; render(true); });

  /* 1. words that name pantry things: the label's numbers, each item drawn down in its own units, the next can opened */
  const s0 = await snap();
  await say('black beans, half a cup of oats and some granola', { items: [
    { who: 'partner', meal: 'lunch', what: '1 can black beans', source: 'estimate', calories: 330, protein: 21, fiber: 18, sodium: 600, satFat: 0, pantry: { id: 'pb', qty: 1, unit: 'can' } },
    { who: 'partner', meal: 'lunch', what: '½ cup oats', source: 'estimate', calories: 150, protein: 5, fiber: 4, sodium: 0, satFat: .5, pantry: { id: 'po', qty: .5, unit: 'cup' } },
    { who: 'partner', meal: 'lunch', what: 'granola, 1 cup', source: 'estimate', calories: 400, protein: 9, fiber: 5, sodium: 150, satFat: 3, pantry: { id: 'pg', qty: 2, unit: 'serving' } }] });
  const e1 = await p.evaluate(() => (S.eaten[TODAY()].entries || []).filter(e => /black beans|oats|granola/.test(e.what)).map(e => ({ what: e.what, n: e.n, src: e.src, est: e.est, pan: e.pan })));
  const g1 = e1.find(e => /granola/.test(e.what));
  ok('matched entry uses the scanned label (2 servings of 210 kcal)', g1 && g1.n.calories === 420 && g1.n.protein === 10 && g1.n.sodium === 190 && g1.n.carbs === 60 && g1.src === 'scanned' && g1.est === false, g1);
  ok('unlabelled matches keep Claude\'s numbers', e1.find(e => /beans/.test(e.what))?.n.calories === 330, e1);
  const [b1, o1, gr1] = [await item('pb'), await item('po'), await item('pg')];
  ok('one can: the open half can finishes, the next opens and gives the other half', b1.n === 2 && b1.level === .5, b1);
  ok('½ cup from a 10-cup bag lowers it by 5%', o1.level === .95, o1);
  ok('2 servings of granola come off its count', gr1.left === 8 && gr1.total === 10, gr1);
  const t1 = await toastText();
  ok('the toast says what it took', /took 1 can of black beans, ½ cup of rolled oats, 2 servings of granola/.test(t1) && !/running low/.test(t1), t1);
  ok('each entry carries its checked pantry use', e1.every(e => e.pan && e.pan.length === 1), e1.map(e => e.pan));
  await p.click('#toast .undo'); await p.waitForTimeout(200);
  const s1 = await snap();
  ok('undo puts the entries and the pantry back exactly', s1.pan === s0.pan && s1.eat === s0.eat, { pan: [s0.pan, s1.pan].map(x => x.slice(0, 300)), eat: s1.eat === s0.eat });

  /* 2. running low: the toast says so, "add to the list" adds it once and keeps the undo */
  await say('2 eggs', { items: [{ who: 'partner', meal: 'lunch', what: '2 scrambled eggs', source: 'estimate', calories: 180, protein: 12, fiber: 0, sodium: 190, satFat: 3, pantry: { id: 'pe', qty: 2, unit: 'piece' } }] });
  const t2 = await toastText(), eg = await item('pe');
  ok('eggs drawn down by 2 pieces', eg.left === 2, eg);
  ok('the toast says eggs are running low, with "add to the list"', /took 2 eggs/.test(t2) && /eggs running low/.test(t2) && await p.locator('#toast .tlk[data-act=panlist]').count() === 1, t2);
  await p.click('#toast .tlk'); await p.waitForTimeout(150);
  const L2 = await p.evaluate(() => (S.shopping[shopWeek()]?.items || []).filter(i => i.name === 'Eggs').length), t2b = await toastText(), undoLeft = await p.locator('#toast .undo').count();
  ok('"add to the list" puts eggs on the list once, and the undo stays', L2 === 1 && /on the list ✓/.test(t2b) && undoLeft === 1, { L2, t2b, undoLeft });
  await p.evaluate(() => { ACT.panlist({ dataset: { v: 'all' }, closest: () => null }); });
  ok('asking again never adds it twice', await p.evaluate(() => (S.shopping[shopWeek()]?.items || []).filter(i => i.name === 'Eggs').length) === 1);

  /* 3. food that isn't from the pantry: no match, nothing drawn; a made-up id or a silly amount is ignored */
  const s3 = await snap();
  await say('a burrito bowl from chipotle', { items: [{ who: 'partner', meal: 'lunch', what: 'Chipotle burrito bowl', source: 'label', calories: 720, protein: 40, fiber: 12, sodium: 1900, satFat: 8, pantry: null }] });
  ok('a restaurant meal draws nothing', (await snap()).pan === s3.pan && !/took/.test(await toastText()), await toastText());
  await say('beans and rice from the work canteen', { items: [
    { who: 'partner', meal: 'lunch', what: 'beans and rice', source: 'estimate', calories: 500, protein: 15, fiber: 10, sodium: 700, satFat: 2, pantry: { id: 'p_madeup', qty: 1, unit: 'can' } },
    { who: 'partner', meal: 'lunch', what: 'more beans', source: 'estimate', calories: 300, protein: 15, fiber: 10, sodium: 700, satFat: 2, pantry: { id: 'pb', qty: 40, unit: 'can' } },
    { who: 'partner', meal: 'lunch', what: 'oat thing', source: 'estimate', calories: 200, protein: 5, fiber: 3, sodium: 10, satFat: 1, pantry: { id: 'po', qty: 2, unit: 'parsecs' } }] });
  const e3 = await p.evaluate(() => (S.eaten[TODAY()].entries || []).filter(e => /beans and rice|more beans|oat thing/.test(e.what)).map(e => [e.what, e.n.calories, !!e.pan]));
  ok('a bad id, too many cans, or a nonsense unit are ignored (still logged)', (await snap()).pan === s3.pan && e3.length === 3 && e3.every(x => !x[2]) && e3[0][1] === 500, e3);

  /* 4. "both": twice one portion comes out */
  await say('we both had granola', { items: [{ who: 'both', meal: 'lunch', what: 'granola ½ cup', source: 'scanned', calories: 210, protein: 5, fiber: 4, sodium: 95, satFat: 1.5, pantry: { id: 'pg', qty: 1, unit: 'serving' } }] });
  ok('both of us: 2 servings come off', (await item('pg')).left === 8, await item('pg'));

  /* 5. saved foods and recent picks linked to a pantry item draw down too */
  const pk0 = await item('pk');
  await p.evaluate(() => { UI.lgWay = 'saved'; lgSel().s['kirkland peanuts'] = 1; render(true); }); await p.click('#lglog'); await p.waitForTimeout(300);
  const pk1 = await item('pk'), t5 = await toastText();
  ok('a saved food named like a pantry item: one 30 g serving from a 40 oz jar', pk0.level === .5 && pk1.level === .47 && /took 30 g of kirkland peanuts/.test(t5), [pk1, t5]);
  await p.click('#toast .undo'); await p.waitForTimeout(150);
  ok('undo puts the jar back', (await item('pk')).level === .5);
  await say('black beans', { items: [{ who: 'partner', meal: 'lunch', what: 'black beans ½ can', source: 'estimate', calories: 165, protein: 10, fiber: 9, sodium: 300, satFat: 0, pantry: { id: 'pb', qty: .5, unit: 'can' } }] });
  const b5 = await item('pb');
  await p.evaluate(() => { UI.lgWay = 'recent'; const r = lgRecent('partner').find(x => /black beans ½ can/.test(x.e.what)); lgSel().r[r.key] = true; render(true); }); await p.click('#lglog'); await p.waitForTimeout(300);
  const b6 = await item('pb');
  ok('a recent pick that came from the pantry takes the same again (half a can, then the next can opens)', b5.n === 3 && b5.level === 0 + 0 || (b5.n === 2 && b5.level === 1 && b6.n === 2 && b6.level === .5), [b5, b6]);
  await p.evaluate(() => { UI.lgWay = 'recent'; const r = lgRecent('partner').find(x => /Chicken salad/.test(x.e.what)); lgSel().r[r.key] = true; render(true); }); const s5 = await snap(); await p.click('#lglog'); await p.waitForTimeout(300);
  ok('a recent pick with no pantry link draws nothing', (await snap()).pan === s5.pan);

  /* 6. a photo: what Claude saw from the pantry is drawn down once it is read, and undo takes back both */
  const o6 = await item('po'), s6 = await snap();
  await p.evaluate(() => { window.PHOTO = { what: 'Oatmeal with banana', parts: [{ what: '1 cup cooked oats', grams: 240, calories: 160 }, { what: 'banana', grams: 100, calories: 90 }], calories: 250, low: 230, high: 270, unsure: '', protein: 6, fiber: 6, sodium: 5, satFat: 1, pantry: [{ id: 'po', qty: .5, unit: 'cup' }, { id: 'nope', qty: 1, unit: 'piece' }] }; UI.lgWay = 'ask'; render(true); });
  await p.setInputFiles('#lg-photo', { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') }); await p.waitForTimeout(200);
  await p.click('#lglog'); await p.waitForTimeout(900);
  const o7 = await item('po'), t6 = await toastText(), ph = await p.evaluate(() => PR.filter(x => /This photo shows what one adult ate/.test(x)).pop() || '');
  ok('the photo prompt lists the pantry with ids', /po: Rolled oats, 10 cups; the open one about 100% full; unit "pack" or a measure/.test(ph) && /pb: Black beans/.test(ph), ph.slice(-900));
  ok('a photo draws ½ cup of oats and ignores the made-up id', o6.level === 1 && o7.level === .95 && /took ½ cup of rolled oats/.test(t6), [o7, t6]);
  await p.click('#toast .undo'); await p.waitForTimeout(200);
  ok('undo after the photo puts the entry and the oats back', (await snap()).pan === s6.pan && (await snap()).eat === s6.eat);
  const sp = await p.evaluate(() => PR.filter(x => /They said: /.test(x)).pop() || '');
  ok('the words prompt lists the pantry and asks for ids', /pg: Granola \(one serving is 1\/2 cup \(45 g\)\); 8 of 10 servings left in the open pack; unit "serving"/.test(sp) && /pe: Eggs; 2 left; unit "piece"/.test(sp) && /Never make up an id/.test(sp), sp.slice(-1200));

  /* 7. the Pantry's running-low group and its one link */
  await p.evaluate(() => { savePantry(pantryItems().map(i => i.id === 'pk' ? { ...i, level: .2 } : i)); UI.foodlog = false; UI.tab = 'pantry'; render(true); }); await p.waitForTimeout(200);
  const pl = await p.evaluate(() => { const s = document.querySelector('.plow'); return s ? { h: s.querySelector('h3').textContent, rows: [...s.querySelectorAll('.plowr')].map(r => r.textContent), link: s.querySelector('[data-act=panlist]')?.textContent || '' } : null; });
  ok('Pantry shows "running low": eggs (on the list) and peanuts, with one link', pl && pl.h === 'running low' && pl.rows.length === 2 && pl.rows.some(r => /Eggs.*on the list/.test(r)) && pl.rows.some(r => /Kirkland peanuts/.test(r)) && pl.link === 'put these on the shopping list >', pl);
  await p.screenshot({ path: __dirname + '/pantry-low.png', fullPage: true });
  await p.click('.plow [data-act=panlist]'); await p.waitForTimeout(200);
  const L7 = await p.evaluate(() => (S.shopping[shopWeek()]?.items || []).map(i => i.name)), pl2 = await p.evaluate(() => !!document.querySelector('.plow [data-act=panlist]'));
  ok('the link adds peanuts, not eggs again, and goes away', L7.filter(n => n === 'Eggs').length === 1 && L7.filter(n => n === 'Kirkland peanuts').length === 1 && !pl2, L7);
  ok('no horizontal scroll', await p.evaluate(() => document.documentElement.scrollWidth) <= 390);

  /* 8. the pantry in "saved foods": search it, log a share of a serving, label or estimate, drawn down */
  await p.evaluate(() => { UI.tab = 'today'; render(true); }); await p.click('.eatline [data-act=logopen]'); await p.waitForTimeout(250);
  await p.evaluate(() => { UI.logMeal = 'lunch'; UI.lgWay = 'saved'; UI.lgSel = null; render(true); }); await p.fill('#lg-s', 'brocoli'); await p.waitForTimeout(150);
  const rows = () => p.evaluate(() => [...document.querySelectorAll('#lgsaved .lgtk')].map(r => [r.querySelector('.nm').childNodes[0].textContent, r.querySelector('.nm small')?.textContent || '', r.querySelector('.kc').textContent]));
  let R8 = await rows();
  ok('"brocoli" (a slipped letter) finds broccoli from the pantry, marked quietly, no numbers yet', R8.length === 1 && R8[0][0] === 'Broccoli' && R8[0][1] === 'in the fridge' && R8[0][2] === 'kcal after logging', R8);
  await p.click('#lgsaved .lgtk:has-text("Broccoli")'); await p.waitForTimeout(100);
  const amts = await p.evaluate(() => [...document.querySelectorAll('.lgamt [data-act=lgamt]')].map(b => b.innerText).join(' '));
  ok('amounts are ¼ ½ 1 1½ 2 with a typed box', amts === '¼ ½ 1 1½ 2' && await p.locator('.lgamt input[data-lgxin]').count() === 1, amts);
  await p.setViewportSize({ width: 320, height: 700 }); await p.waitForTimeout(150);
  const fit = await p.evaluate(() => { const r = [...document.querySelectorAll('.lgamt [data-act=lgamt]')].map(b => b.getBoundingClientRect()); return { one: r.every(x => Math.abs(x.top - r[0].top) < 2), big: r.every(x => x.width >= 40 && x.height >= 40), right: Math.round(Math.max(...r.map(x => x.right))), sw: document.documentElement.scrollWidth }; });
  ok('at 320 wide the five amounts sit on one row, 40px each, no sideways scroll', fit.one && fit.big && fit.right <= 304 && fit.sw <= 320, fit);
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(100);
  await p.click('.lgamt [data-act=lgamt][data-v="0.25"]'); await p.waitForTimeout(80);
  await p.evaluate(() => { window.EST = [{ serving: '1 cup chopped (91 g)', grams: 91, calories: 31, protein: 2.5, fiber: 2.4, sodium: 30, satFat: null, carbs: 6, fat: .3 }]; window.ESTN = 0; });
  const v0 = await item('pv'); await p.click('#lglog'); await p.waitForTimeout(600);
  const e8 = await p.evaluate(() => clone((S.eaten[TODAY()].entries || []).filter(e => /^Broccoli/.test(e.what)).pop())), v1 = await item('pv'), t8 = await toastText();
  ok('¼ serving of broccoli: worked out in one call, logged with its serving, satFat marked unknown (not 0)', await p.evaluate(() => window.ESTN) === 1 && e8 && e8.what === 'Broccoli, ¼ serving (about ¼ cup chopped, 23 g)' && e8.n.calories === 8 && e8.n.protein === .6 && JSON.stringify(e8.miss) === '["satFat"]' && e8.est === true && !e8.pest, e8);
  ok('… and drawn down by 23 g of a 1 lb bag, with the toast saying so', v0.level === 1 && v1.level === .95 && /took 23 g of broccoli/.test(t8), [v1, t8]);
  ok('the serving estimate is kept on the pantry item', v1.est && v1.est.cal === 31 && v1.est.g === 91 && v1.est.serving === '1 cup chopped (91 g)' && v1.est.sf == null, v1.est);
  await p.click('#toast .undo'); await p.waitForTimeout(150);
  ok('undo takes the broccoli entry out and puts the bag back', (await item('pv')).level === 1 && !(await p.evaluate(() => (S.eaten[TODAY()].entries || []).some(e => /^Broccoli/.test(e.what)))));
  await p.evaluate(() => { UI.lgWay = 'saved'; render(true); }); await p.fill('#lg-s', 'broccoli'); await p.waitForTimeout(120);
  ok('next time the row shows its kept serving and numbers', JSON.stringify((await rows())[0]) === JSON.stringify(['Broccoli', '1 cup chopped (91 g) · in the fridge', '31 kcal']), await rows());
  await p.click('#lgsaved .lgtk:has-text("Broccoli")'); await p.fill('.lgamt input[data-lgxin]', '80 g'); await p.press('.lgamt input[data-lgxin]', 'Enter'); await p.waitForTimeout(120);
  await p.click('#lglog'); await p.waitForTimeout(300);
  const e9 = await p.evaluate(() => clone((S.eaten[TODAY()].entries || []).filter(e => /^Broccoli/.test(e.what)).pop())), v2 = await item('pv');
  ok('typed 80 g logs at once from the kept estimate (no new call) and draws 80 g', await p.evaluate(() => window.ESTN) === 1 && e9.what === 'Broccoli, 80 g' && e9.n.calories === 27 && e9.g === 80 && v2.level === .82, [e9, v2]);
  /* a scanned product from the pantry: its label, by the serving or by a typed cup */
  await p.evaluate(() => { UI.lgWay = 'saved'; render(true); }); await p.fill('#lg-s', 'granola'); await p.waitForTimeout(120);
  ok('a labelled pantry product shows its label serving', (await rows())[0]?.[1] === '1/2 cup (45 g) · in the cupboard' && (await rows())[0]?.[2] === '210 kcal', await rows());
  const g0 = await item('pg'); await p.click('#lgsaved .lgtk:has-text("Granola")'); await p.click('.lgamt [data-act=lgamt][data-v="0.5"]'); await p.waitForTimeout(80); await p.click('#lglog'); await p.waitForTimeout(300);
  const e10 = await p.evaluate(() => clone((S.eaten[TODAY()].entries || []).filter(e => /^Granola/.test(e.what)).pop())), g1b = await item('pg');
  ok('½ serving of the scanned granola uses its label and comes off its count', e10.n.calories === 105 && e10.n.carbs === 15 && e10.src === 'scanned' && e10.est === false && !e10.miss && /^Granola, ½ serving \(about ¼ cup, 23 g\)$/.test(e10.what) && g1b.left === g0.left - .5 && /took ½ serving of granola/.test(await toastText()), [e10, g0.left, g1b.left, await toastText()]);
  await p.evaluate(() => { UI.lgWay = 'saved'; render(true); }); await p.fill('#lg-s', 'granola'); await p.waitForTimeout(100); await p.click('#lgsaved .lgtk:has-text("Granola")'); await p.fill('.lgamt input[data-lgxin]', '1 cup'); await p.press('.lgamt input[data-lgxin]', 'Enter'); await p.waitForTimeout(120);
  ok('typed "1 cup" of a ½-cup serving reads as 2 servings (420 kcal)', (await rows()).find(r => r[0] === 'Granola')?.[2] === '420 kcal', await rows());
  await p.click('#lglog'); await p.waitForTimeout(300);
  ok('… and takes 2 servings off', (await item('pg')).left === g1b.left - 2, await item('pg'));
  /* no duplicates: a saved food named like a pantry item is one row, linked to it */
  await p.evaluate(() => { UI.lgWay = 'saved'; render(true); }); await p.fill('#lg-s', 'kirk'); await p.waitForTimeout(100); R8 = await rows();
  ok('Kirkland peanuts (saved and in the pantry) is one row, with the saved serving, marked as in the cupboard', R8.length === 1 && R8[0][1] === '1/4 cup (30 g) · in the cupboard' && R8[0][2] === '170 kcal', R8);
  await p.fill('#lg-s', ''); await p.waitForTimeout(100);
  ok('every pantry item is listed after the saved foods', await p.evaluate(() => { const n = [...document.querySelectorAll('#lgsaved .lgtk .nm')].map(e => e.childNodes[0].textContent); return n.indexOf('Banana') < n.indexOf('Black beans') && ['Black beans', 'Rolled oats', 'Granola', 'Eggs', 'Spinach', 'Broccoli'].every(x => n.includes(x)) && n.filter(x => x === 'Kirkland peanuts').length === 1; }), await rows());

  console.log(fail.length ? 'FAILED: ' + fail.join(', ') : 'all checks passed'); console.log(errs.join('|') || 'no errors'); await b.close(); })();
