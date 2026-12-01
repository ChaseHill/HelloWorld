const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const body = fs.readFileSync(process.env.APP || '/home/user/HelloWorld/whole-table.html', 'utf8'); fs.writeFileSync('page.html', '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>body{margin:0}[hidden]{display:none!important}</style></head><body>' + body + '</body></html>');
  await p.addInitScript(() => { window.PR = []; const sample = Object.assign(async () => ({ text: '' }), { limits: async () => ({ images: { maxCount: 4, maxInputBytes: 9e6, mediaTypes: ['image/jpeg', 'image/png'] } }), json: async pr => { window.PR.push(pr.slice(0, 60)); if (/Those figures are fixed/.test(pr)) return { protein: 20, fiber: 3, sodium: 600, satFat: 4 }; if (/is about to have/.test(pr)) return { unit: [{ what: 'pasta', per: '1 cup cooked, about 140 g', calories: 220 }], options: [{ label: '1 cup cooked', kind: 'fits', parts: [{ what: 'pasta', amount: '1 cup', grams: 140, calories: 220 }], calories: 220, protein: 8, fiber: 2, sodium: 5, satFat: .2 }, { label: '3/4 cup cooked', kind: 'lighter', parts: [{ what: 'pasta', amount: '3/4 cup', grams: 105, calories: 165 }], calories: 165, protein: 6, fiber: 2, sodium: 4, satFat: .1 }], note: '' }; return { items: [{ who: 'partner', meal: 'lunch', what: '2 eggs', source: 'estimate', calories: 144, protein: 12, fiber: 0, sodium: 140, satFat: 3 }, { who: 'partner', meal: 'lunch', what: '1 slice toast', source: 'estimate', calories: 80, protein: 3, fiber: 2, sodium: 150, satFat: 0 }] }; } }); window.claude = { use: async n => n === 'sample' ? sample : null }; });
  await p.goto('file://' + process.cwd() + '/page.html'); await p.waitForTimeout(900);
  await p.evaluate(() => { const t = TODAY(), N = (c, pr) => ({ calories: c, protein: pr, fiber: 4, sodium: 300, satFat: 2 }); S.profiles = { chase: { name: 'Chase', sex: 'm', age: 30, weightLb: 147, heightFt: 5, heightIn: 10, activity: 'moderate' }, partner: { name: 'Kami', sex: 'f', age: 30, weightLb: 159.6, heightFt: 5, heightIn: 5, activity: 'light', goalWeight: 155 } };
    S.eaten = {}; for (let i = 0; i < 7; i++) { const d = addDays(t, -i); S.eaten[d] = { date: d, entries: [{ id: 'b' + i, who: 'partner', meal: 'breakfast', what: 'Muesli with berries', n: N(320, 10), est: true }, { id: 'l' + i, who: 'partner', meal: 'lunch', what: 'Chicken salad', n: N(480 + i * 40, 35), est: true, pm: 60 }, ...(i ? [{ id: 'd' + i, who: 'both', meal: 'dinner', what: 'Salmon and rice', n: N(620, 40) }] : [])] }; }
    const days = {}; let w = 166; for (let i = 40; i >= 1; i--) { const d = addDays(t, -i); w -= .15; days[d] = { wt: +w.toFixed(1), eat: i > 13 ? 1250 : undefined, burn: 2000 }; }
    S.household = { foods_partner: { list: [{ name: "Banana", serving: "1 medium", cal: 105, p: 1.3 }, { name: "Ezekiel 4:9 cinnamon raisin bread", serving: "1 slice (34 g)", cal: 80, p: 3, c: 18, fib: 2, fat: .5 }, { name: "Kirkland peanuts", serving: "1/4 cup (30 g)", cal: 170, p: 8, c: 6, fib: 3 }] }, kt_partner: { s: { goalWt: 155, goalDate: '2026-12-31', startDate: '2026-11-03', startWt: 166.5, cal: 1200, calFloor: 1000, protein: 60, fiber: 25, water: 80, calMode: 'auto', autoFrom: '2026-11-29', tdeeFrom: '', holidays: {} }, days } };
    ls('setup', 'done'); UI.tab = 'today'; UI.diaryWho = 'partner'; render(true); });
  /* ---------- helpers ---------- */
  const T = []; const ok = (name, cond, info) => T.push([cond ? 'PASS' : 'FAIL', name, cond ? '' : JSON.stringify(info).slice(0, 400)]);
  const ev = (f, a) => p.evaluate(f, a); const wait = ms => p.waitForTimeout(ms);
  const open = async (way, who) => { await ev(([w, k]) => { UI.foodlog = 'add'; UI.diaryWho = k || 'partner'; UI.lgWay = w || undefined; UI.logMeal = null; render(true); window.scrollTo(0, 0); }, [way, who]); await wait(150); };
  const links = () => ev(() => [...document.querySelectorAll('.lgways [data-act=lgway]')].map(b => [b.dataset.v, b.innerText.trim(), b.getAttribute('aria-expanded'), b.closest('p').querySelector('.hd.swirl') ? 'swirl' : b.closest('p').querySelector('.aslot') ? 'plain' : '?']));
  const rows = (sel = '.lgpanel') => ev(s => [...document.querySelectorAll(s + ' .lgtk')].map(l => [l.querySelector('.nm').childNodes[0].textContent, l.querySelector('.kc').innerText.trim(), l.querySelector('input').checked]), sel);
  const key = () => ev(() => { const b = document.getElementById('lglog'); return [b.innerText.trim(), b.disabled]; });
  /* what the key should say for n things, to the meal that is pressed: "log it to lunch", "log 3 to snacks" */
  const lbl = async n => { const m = await ev(() => document.querySelector('.lgto [aria-pressed=true]').innerText.trim()); return `${n > 1 ? `log ${n}` : 'log it'} to ${m}`; };
  const rect = sel => ev(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { t: Math.round(r.top), b: Math.round(r.bottom), l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height) }; }, sel);
  const toastTxt = () => ev(() => [document.getElementById('toast').hidden, document.getElementById('toast').innerText, !!document.querySelector('#toast .undo')]);
  const tick = name => p.click(`.lgtk:has(.nm:text-is("${name}")) .nm`);
  const entries = (k = 'partner') => ev(k => entriesFor(TODAY(), k).map(e => ({ id: e.id, what: e.what, meal: e.meal, who: e.who, kc: e.n ? e.n.calories : null, x: e.x, src: e.src })), k);
  const foods = (k = 'partner') => ev(k => clone((S.household['foods_' + k] || {}).list || []), k);
  const t0 = await ev(() => TODAY());

  /* ---------- 1. the page: three link lines, recent open by default, tracker and lens left alone ---------- */
  await open();
  let L = await links();
  ok('three ways in, in order', L.map(x => x[0]).join() === 'recent,saved,ask', L);
  ok('recent open by default with history (∨), the others closed (>)', L[0][1] === 'recent ∨' && L[0][2] === 'true' && L[1][1] === 'saved foods >' && L[2][1] === 'ask claude >', L);
  ok('plain lines for recent and saved, the swirl for ask claude', L.map(x => x[3]).join() === 'plain,plain,swirl', L);
  ok('links are underlined link buttons, not tabs or chips', await ev(() => [...document.querySelectorAll('.lgways [data-act=lgway]')].every(b => b.classList.contains('link') && getComputedStyle(b).textDecorationLine.includes('underline'))), null);
  ok('the old "had lately" list and search box are gone', await ev(() => !document.getElementById('lgagain') && !document.getElementById('lgagainh') && !document.getElementById('lg-q')), null);
  ok('no tracker lens toggle anywhere on the page', await ev(() => !document.querySelector('[data-act=lens], .lensrow')), null);
  ok('meal picker and person picker kept', await ev(() => document.querySelectorAll('.lgto [data-act=logmeal]').length === 4 && document.querySelectorAll('.who2 [data-act=diarywho]').length === 2), null);
  let K = await key(); ok('"log it" key is there, names the meal, and is disabled with nothing chosen', K[0] === await lbl(1) && /^log it to (breakfast|lunch|dinner|snacks)$/.test(K[0]) && K[1] === true, K);
  ok('the meal row sits under the calorie bar, above the three ways in', await ev(() => { const bar = document.querySelector('.lgtop3 .tbar').getBoundingClientRect(), to = document.querySelector('.lgto').getBoundingClientRect(), l1 = document.querySelector('.lgways [data-v=recent]').getBoundingClientRect(); return to.top >= bar.bottom && to.bottom <= l1.top; }), null);
  ok('the three link lines stay together as one stack; the open panel sits under all three', await ev(() => { const ls = [...document.querySelectorAll('.lgways [data-act=lgway]')].map(b => b.getBoundingClientRect()), pn = document.querySelector('.lgpanel').getBoundingClientRect(); return ls.length === 3 && ls[1].top - ls[0].bottom < 30 && ls[2].top - ls[1].bottom < 30 && pn.top >= ls[2].bottom && !document.querySelector('.lgways .lgpanel'); }), null);
  ok('"log it" is a primary key (filled ink)', await ev(() => { const b = document.getElementById('lglog'); return b.classList.contains('btn') && b.classList.contains('pri') && b.getBoundingClientRect().height >= 46; }), null);
  ok('"save to my foods" checkbox shows above the key', await ev(() => { const c = document.querySelector('.lgsave input[type=checkbox][data-act=lgsave]'), b = document.getElementById('lglog'); return !!c && c.closest('label').innerText.trim() === 'save to my foods' && c.getBoundingClientRect().top < b.getBoundingClientRect().top; }), null);

  /* ---------- 2. recent: the last 10 different things, newest first, only real foods of this person ---------- */
  ok('recent from the seed, newest first', JSON.stringify((await rows()).map(r => r[0])) === JSON.stringify(['Chicken salad', 'Muesli with berries', 'Salmon and rice']), await rows());
  await ev(() => { const t = TODAY(), y = addDays(t, -1), N = c => ({ calories: c, protein: 5, fiber: 1, sodium: 100, satFat: 1 }), add = (d, e) => (S.eaten[d] = S.eaten[d] || { date: d, entries: [] }).entries.push({ id: uid(), who: 'partner', meal: 'snack', est: true, ...e });
    add(t, { what: 'Quick add', n: N(300) }); add(t, { what: 'Photo', n: N(200) }); add(t, { what: 'Goulash', n: N(400), rid: 'r1' }); add(t, { what: 'Pending soup', n: N(100), pend: true }); add(t, { what: 'No numbers yet', n: null });
    add(t, { what: 'Day total', n: N(900) }); add(t, { what: 'Chase only toast', n: N(90), who: 'chase' }); add(t, { what: 'Leftover chili', n: N(300) });
    ['Apple', 'Pear', 'Almonds', 'Oat latte', 'Rice cakes', 'Hummus', 'Yogurt', 'Plum', 'Kiwi'].forEach((w, i) => add(addDays(t, -2 - i), { what: w, n: N(50 + i) }));
    add(y, { what: 'Ezekiel bread (68 g)', n: N(160), g: 68 }); render(true); });
  await wait(100);
  let RR = await rows();
  ok('recent is capped at 10', RR.length === 10, RR);
  ok('recent skips quick adds, photos, recipes, pending, no-number, day totals, leftovers and the other person', !RR.some(r => /Quick add|^Photo|Goulash|Pending|No numbers|Day total|Chase only|Leftover/.test(r[0])), RR);
  ok('recent keeps "both" meals and the newest day first', RR[0][0] === 'Chicken salad' && RR.some(r => r[0] === 'Salmon and rice'), RR);
  ok('recent row shows the name and kcal as logged', RR.find(r => r[0] === 'Ezekiel bread (68 g)')?.[1] === '160 kcal', RR);
  for (const [W, H] of [[390, 844], [320, 568]]) { await p.setViewportSize({ width: W, height: H }); await open('recent');
    const fold = await ev(() => { const nav = document.querySelector('nav.tabs').getBoundingClientRect().top; return { nav: Math.round(nav), ways: [...document.querySelectorAll('.lgways [data-act=lgway]')].map(b => Math.round(b.getBoundingClientRect().bottom)), meal: Math.round(document.querySelector('.lgto').getBoundingClientRect().bottom), rows: document.querySelectorAll('.lgpanel .lgtk').length }; });
    ok(`all three ways in (and the meal) are on the first screen at ${W}x${H}, ten recent rows open`, fold.rows === 10 && fold.ways.length === 3 && fold.ways.every(b => b <= fold.nav) && fold.meal <= fold.nav, fold);
    await p.screenshot({ path: `t-open-${W}.png` }); }
  await p.setViewportSize({ width: 390, height: 844 }); await open('recent');

  /* ---------- 3. ticking several, counts on collapsed links ---------- */
  await tick('Chicken salad'); await tick('Salmon and rice'); await wait(100);
  K = await key(); ok('two ticked: "log 2 to <meal>", enabled', K[0] === await lbl(2) && K[1] === false, K);
  ok('the ticked mark (his check with rays) keeps clear of the name', await ev(() => { const l = document.querySelector('.lgtk.on'), i = l.querySelector('input').getBoundingClientRect(), n = l.querySelector('.nm').getBoundingClientRect(); return i.right + 2 <= n.left; }), await ev(() => { const l = document.querySelector('.lgtk.on'); return [l.querySelector('input').getBoundingClientRect().right, l.querySelector('.nm').getBoundingClientRect().left]; }));
  ok('a ticked row shows the drawn tick (checkbox checked)', (await rows()).filter(r => r[2]).map(r => r[0]).join() === 'Chicken salad,Salmon and rice', await rows());
  await tick('Chicken salad'); await wait(80); K = await key(); ok('untick: back to "log it to <meal>"', K[0] === await lbl(1) && !K[1], K);
  await tick('Chicken salad'); await wait(80);
  await p.click('[data-act=lgway][data-v=recent]'); await wait(100); L = await links();
  ok('tapping the open link folds it; its count shows: "recent (2) >"', L[0][1] === 'recent (2) >' && L[0][2] === 'false' && !(await ev(() => document.querySelector('.lgpanel'))), L);
  K = await key(); ok('folded picks still count in the key', K[0] === await lbl(2), K);

  /* ---------- 4. saved foods: search, own first, tick, amounts ---------- */
  await ev(() => { S.household.foods_chase = { list: [{ name: 'Chase protein bar', serving: '1 bar', cal: 210, p: 20 }, { name: 'Banana', serving: '1 large', cal: 120 }] }; render(true); });
  await p.click('[data-act=lgway][data-v=saved]'); await wait(120); L = await links();
  ok('saved opens beneath with ∨ and recent folds', L[1][1] === 'saved foods ∨' && L[0][1] === 'recent (2) >', L);
  ok('search box is 16px', await ev(() => parseFloat(getComputedStyle(document.getElementById('lg-s')).fontSize) >= 16), null);
  let SR = await rows('#lgsaved');
  ok('own saved foods first, then the other person\'s not already there', JSON.stringify(SR.map(r => r[0])) === JSON.stringify(['Banana', 'Ezekiel 4:9 cinnamon raisin bread', 'Kirkland peanuts', 'Chase protein bar']), SR);
  ok('the other person\'s food is marked as theirs', await ev(() => document.querySelector('#lgsaved .lgtk:last-of-type small')?.innerText.includes("chase's")), null);
  await p.fill('#lg-s', 'ezekial rasin'); await wait(120); SR = await rows('#lgsaved');
  ok('search forgives a slipped letter ("ezekial rasin")', SR.length === 1 && SR[0][0].startsWith('Ezekiel'), SR);
  await tick('Ezekiel 4:9 cinnamon raisin bread'); await wait(100);
  ok('ticked saved food shows ¼ ½ 1 1½ 2 and a typed box', await ev(() => [...document.querySelectorAll('.lgamt [data-act=lgamt]')].map(b => b.innerText).join(' ') === '¼ ½ 1 1½ 2' && !!document.querySelector('.lgamt input[data-lgxin]')), null);
  ok('each amount (¼ ½ 1 1½ 2) is a 40px target, none overlapping', await ev(() => { const r = [...document.querySelectorAll('.lgamt [data-act=lgamt]')].map(b => b.getBoundingClientRect()); return r.length === 5 && r.every(x => x.width >= 40 && x.height >= 40) && r.every((x, i) => !i || x.left >= r[i - 1].right); }), await ev(() => [...document.querySelectorAll('.lgamt [data-act=lgamt]')].map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width), Math.round(r.height)]; })));
  ok('each way-in line takes a tap over its full height, and the lines do not overlap', await ev(() => { const r = [...document.querySelectorAll('.lgways [data-act=lgway]')].map(b => b.getBoundingClientRect()); return r.every(x => x.height >= 32) && r.every((x, i) => !i || x.top >= r[i - 1].bottom - .5); }), await ev(() => [...document.querySelectorAll('.lgways [data-act=lgway]')].map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; })));
  ok('amount starts at 1 serving', await ev(() => document.querySelector('.lgamt [data-act=lgamt][aria-pressed=true]')?.innerText === '1'), null);
  await p.click('.lgamt [data-act=lgamt][data-v="1.5"]'); await wait(80); SR = await rows('#lgsaved');
  ok('1½ servings: 120 kcal on the row', SR.find(r => r[0].startsWith('Ezekiel'))?.[1] === '120 kcal', SR);
  await p.fill('.lgamt input[data-lgxin]', '80%'); await p.press('.lgamt input[data-lgxin]', 'Enter'); await wait(120); SR = await rows('#lgsaved');
  ok('typed 80%: 64 kcal, no preset pressed', SR.find(r => r[0].startsWith('Ezekiel'))?.[1] === '64 kcal' && !(await ev(() => document.querySelector('.lgamt [aria-pressed=true]'))), SR);
  ok('amount box is 16px', await ev(() => parseFloat(getComputedStyle(document.querySelector('.lgamt input')).fontSize) >= 16), null);
  await p.fill('.lgamt input[data-lgxin]', 'lots'); await p.press('.lgamt input[data-lgxin]', 'Enter'); await wait(120);
  ok('a typed amount that does not read is let go with a word', /80%, x1\.5 or 68 g/.test((await toastTxt())[1]) && (await rows('#lgsaved')).find(r => r[0].startsWith('Ezekiel'))?.[1] === '64 kcal', [await toastTxt(), await rows('#lgsaved')]);
  await p.fill('.lgamt input[data-lgxin]', 'x1.5'); await p.press('.lgamt input[data-lgxin]', 'Enter'); await wait(120);
  ok('typed x1.5 reads as 1.5 servings', (await rows('#lgsaved')).find(r => r[0].startsWith('Ezekiel'))?.[1] === '120 kcal', await rows('#lgsaved'));
  await p.fill('#lg-s', 'kirk'); await wait(120); SR = await rows('#lgsaved');
  ok('a ticked food stays on top whatever the search', SR.map(r => r[0]).join('|') === 'Ezekiel 4:9 cinnamon raisin bread|Kirkland peanuts', SR);
  await p.fill('#lg-s', 'zzzz'); await wait(120);
  ok('no match offers "ask claude >"', await ev(() => !!document.querySelector('#lgsaved [data-act=lgaskq]')), null);
  await p.fill('#lg-s', ''); await wait(80);
  K = await key(); ok('count across panels: "log 3 to <meal>"', K[0] === await lbl(3), K);
  ok('save checkbox still shows (recent picks are waiting)', await ev(() => !!document.querySelector('[data-act=lgsave]')), null);

  /* ---------- 5. log it: everything at once, the meal, save to my foods, the room toast with undo ---------- */
  const foods0 = await foods();
  await p.click('.lgto [data-act=logmeal][data-v=snack]'); await wait(60);
  ok('the key names the meal chosen: "log 3 to snacks"', (await key())[0] === 'log 3 to snacks', await key());
  await p.click('.lgto [data-act=logmeal][data-v=lunch]'); await wait(60); K = await key();
  ok('choosing lunch: "log 3 to lunch", and the picks stay', K[0] === 'log 3 to lunch' && !K[1], K);
  await p.click('.lgto [data-act=logmeal][data-v=snack]'); await wait(60);
  await p.click('.lgsave'); await wait(60);
  ok('save to my foods is remembered on this phone', await ev(() => UI.lgSave === true && ls('lgSave') === '1'), null);
  const before = (await entries()).length;
  await p.click('#lglog'); await wait(200);
  let E = await entries(), made = E.slice(before);
  ok('three entries logged for Kami, to snacks', made.length === 3 && made.every(e => e.who === 'partner' && e.meal === 'snack'), made);
  ok('recents logged as they were last time', made.find(e => e.what === 'Chicken salad')?.kc === 480 && made.find(e => e.what === 'Salmon and rice')?.kc === 620, made);
  ok('saved food logged at x1.5 from its own figures', (m => m && m.kc === 120 && m.x === 1.5 && m.src === 'saved')(made.find(e => /Ezekiel/.test(e.what))), made);
  let TT = await toastTxt();
  ok('room toast with undo', !TT[0] && /^3 things added\./.test(TT[1]) && TT[2], TT);
  ok('selections cleared, stays on the page', (await key())[0] === await lbl(1) && (await key())[1] && await ev(() => UI.foodlog === 'add' && !!document.querySelector('.lgways')), await key());
  let F = await foods();
  const added = F.slice(foods0.length);
  ok('recents saved to my foods, in the saved-food shape', added.length === 2 && added.every(f => typeof f.name === 'string' && f.cal > 0 && 'p' in f && 'fib' in f && 'na' in f && 'sf' in f && 'serving' in f), added);
  ok('saved foods read them back', await ev(() => savedFoods('partner').some(f => f.name === 'Chicken salad') && savedFoods('partner').some(f => f.name === 'Salmon and rice')), null);
  ok('the saved food used is not saved twice', F.filter(f => /Ezekiel/.test(f.name)).length === 1, F);
  ok('the new foods show in "saved foods"', (await rows('#lgsaved')).some(r => r[0] === 'Chicken salad'), await rows('#lgsaved'));

  /* undo while the other phone adds something: only this press comes back out */
  await ev(() => { const t = TODAY(), d = clone(S.eaten[t]); d.entries.push({ id: 'otherphone', who: 'chase', meal: 'snack', what: 'Pear', n: { calories: 90, protein: 0, fiber: 4, sodium: 0, satFat: 0 } }); put('eaten', t, d); });
  await p.click('#toast .undo'); await wait(150);
  E = await entries();
  ok('undo takes those three back out', E.length === before && !E.some(e => made.some(m => m.id === e.id)), E.slice(before - 2));
  ok('undo leaves the other phone\'s entry alone', (await entries('chase')).some(e => e.id === 'otherphone'), null);
  ok('undo takes the saved foods back out, nothing else', JSON.stringify(await foods()) === JSON.stringify(foods0), [await foods(), foods0]);

  /* undo still finds the saved foods when the store hands their fields back in another order */
  await open('recent'); await tick('Chicken salad'); await p.click('#lglog'); await wait(150);
  await ev(() => { const fd = S.household.foods_partner; S.household = { ...S.household, foods_partner: { ...fd, list: fd.list.map(f => Object.fromEntries(Object.entries(f).reverse())) } }; });
  await p.click('#toast .undo'); await wait(150);
  ok('undo matches saved foods field by field, not by key order', !(await foods()).some(f => f.name === 'Chicken salad') && (await foods()).length === foods0.length, await foods());
  /* ---------- 6. dedupe by name ---------- */
  await open('recent'); await tick('Muesli with berries'); await p.click('#lglog'); await wait(150);
  await open('recent'); await tick('Muesli with berries'); await p.click('#lglog'); await wait(150);
  ok('a name already saved is not saved again', (await foods()).filter(f => f.name === 'Muesli with berries').length === 1, await foods());
  ok('the saved figures match what was eaten', (f => f && f.cal === 320 && f.p === 10 && f.fib === 4 && f.na === 300 && f.sf === 2)((await foods()).find(f => f.name === 'Muesli with berries')), (await foods()).find(f => f.name === 'Muesli with berries'));
  await ev(() => { const fd = S.household.foods_partner; put('household', 'foods_partner', { ...fd, list: [...fd.list, { name: 'Water', serving: '1 glass', cal: 0 }, { weird: true }] }); });
  await open('recent'); await tick('Chicken salad'); await p.click('#lglog'); await wait(150);
  ok('saving never drops foods the list keeps but does not show (0 kcal, odd rows)', (l => l.some(f => f.name === 'Water') && l.some(f => f.weird) && l.some(f => f.name === 'Chicken salad'))(await foods()), await foods());

  /* ---------- 6b. a weight for a saved food (R249: Kami weighs her food) ---------- */
  await open('saved'); await p.fill('#lg-s', '68 g ezekial'); await wait(120); SR = await rows('#lgsaved');
  ok('a search that starts with a weight finds the food ("68 g ezekial")', SR.length === 1 && SR[0][0].startsWith('Ezekiel'), SR);
  await tick('Ezekiel 4:9 cinnamon raisin bread'); await wait(100);
  ok('ticking it takes the weight as the amount: 68 g of a 34 g slice is 160 kcal', await ev(() => document.querySelector('.lgamt input').value === '68 g') && (await rows('#lgsaved')).find(r => r[0].startsWith('Ezekiel'))?.[1] === '160 kcal', await rows('#lgsaved'));
  await p.click('#lglog'); await wait(150);
  let W8 = await ev(() => clone(entriesFor(TODAY(), 'partner').slice(-1)[0]));
  ok('it logs with the weight kept: x2, 68 g, 160 kcal from the saved figures', W8 && W8.x === 2 && W8.g === 68 && W8.n.calories === 160 && W8.src === 'saved' && /Ezekiel/.test(W8.what), W8);
  await p.click('#toast .undo'); await wait(120);
  await open('saved'); await tick('Kirkland peanuts'); await wait(80); await p.fill('.lgamt input[data-lgxin]', '2 oz'); await p.press('.lgamt input[data-lgxin]', 'Enter'); await wait(120);
  ok('ounces work too: 2 oz of a 30 g serving is 321 kcal', (await rows('#lgsaved')).find(r => r[0] === 'Kirkland peanuts')?.[1] === '321 kcal', await rows('#lgsaved'));
  ok('the amount box says it takes a weight', await ev(() => document.querySelector('.lgamt input').placeholder === '80%, x1.5 or 68 g'), null);
  await tick('Kirkland peanuts'); await tick('Banana'); await wait(80); await p.fill('.lgamt input[data-lgxin]', '100 g'); await p.press('.lgamt input[data-lgxin]', 'Enter'); await wait(120);
  ok('a food with no weight saved says so and keeps one serving', /No weight saved for this one/.test((await toastTxt())[1]) && (await rows('#lgsaved')).find(r => r[0] === 'Banana')?.[1] === '105 kcal', [await toastTxt(), await rows('#lgsaved')]);
  await tick('Banana'); await wait(60);

  /* ---------- 7. ask claude: type, Enter, Claude splits it, each item saved once worked out ---------- */
  await open('ask');
  ok('ask panel: the box (16px), photo, hint, how much can I have?', await ev(() => !!document.getElementById('lg-q') && parseFloat(getComputedStyle(document.getElementById('lg-q')).fontSize) >= 16 && !!document.querySelector('label[for=lg-photo]') && !!document.querySelector('.lghint') && !!document.querySelector('#lgfinds [data-act=lgafford]')), null);
  ok('"photo" centres its word in its key, like "speak"', await ev(() => { const l = document.querySelector('label[for=lg-photo]'), r = document.createRange(); r.selectNodeContents(l); const a = l.getBoundingClientRect(), x = r.getBoundingClientRect(); return Math.abs((a.top + a.bottom) / 2 - (x.top + x.bottom) / 2) <= 2; }), null);
  ok('the swirl line for "how much can I have?"', await ev(() => !!document.querySelector('.lgaff .hd.swirl')), null);
  await p.fill('#lg-q', '2 eggs and a slice of toast'); await wait(80);
  K = await key(); ok('typing counts as one thing: "log it" enabled', K[0] === await lbl(1) && !K[1], K);
  ok('the example under the box goes once something is typed', await ev(() => !document.querySelector('.lghint') && !!document.querySelector('#lgfinds [data-act=lgafford]')), null);
  const b2 = (await entries()).length, f2 = (await foods()).length;
  await ev(() => { window.__j = sample.json; sample.json = async (...a) => { await new Promise(r => setTimeout(r, 500)); return window.__j(...a); }; });
  await p.press('#lg-q', 'Enter'); await wait(150);
  ok('Enter submits; the swirl loader shows right under the key while Claude works', await ev(() => { const th = document.querySelector('.lgadd3 .thinking'), b = document.getElementById('lglog'); return !!UI.busy && !!th && th.getBoundingClientRect().top >= b.getBoundingClientRect().bottom - 1; }), await ev(() => [!!UI.busy, document.querySelector('.lgadd3')?.innerText.slice(-200)]));
  await p.screenshot({ path: 't-working.png' });
  await p.waitForFunction(() => !UI.busy); await wait(200); await ev(() => { sample.json = window.__j; });
  E = await entries(); const said = E.slice(b2);
  ok('Claude\'s items replace the line said', said.map(e => e.what).join('|') === '2 eggs|1 slice toast' && !E.some(e => e.what === '2 eggs and a slice of toast'), said);
  ok('the box is cleared', await ev(() => document.getElementById('lg-q').value === '' && !UI.drafts['lg-q']), null);
  F = await foods();
  ok('each item saved once Claude worked out its numbers', F.length === f2 + 2 && (f => f && f.cal === 144 && f.p === 12 && f.na === 140)(F.find(f => f.name === '2 eggs')) && F.some(f => f.name === '1 slice toast' && f.cal === 80), F.slice(f2));
  TT = await toastTxt(); ok('Claude\'s room toast carries undo', /^Logged 2 things/.test(TT[1]) && TT[2], TT);
  await p.click('#toast .undo'); await wait(150);
  ok('undo takes Claude\'s items and their saved foods back out', !(await entries()).some(e => /^2 eggs$|^1 slice toast$/.test(e.what)) && (await foods()).length === f2, [await entries(), (await foods()).length, f2]);
  ok('the prompt to Claude was the food prompt', await ev(() => window.PR.some(x => /is logging food by typing/.test(x))), await ev(() => window.PR));
  await open('ask'); await p.fill('#lg-q', 'eggs again'); await p.press('#lg-q', 'Enter'); await p.waitForFunction(() => !UI.busy); await wait(150);
  await open('ask'); await p.fill('#lg-q', 'eggs again'); await p.press('#lg-q', 'Enter'); await p.waitForFunction(() => !UI.busy); await wait(150);
  ok('the same Claude items are not saved twice', (await foods()).filter(f => f.name === '2 eggs').length === 1, await foods());

  /* save off: nothing saved */
  await open('ask'); await p.click('.lgsave'); await wait(60); const f3 = (await foods()).length;
  await open('recent'); await tick('Apple'); await p.click('#lglog'); await wait(150);
  ok('with the box unticked, nothing is saved', (await foods()).length === f3 && !(await foods()).some(f => f.name === 'Apple'), null);

  /* ---------- 8. a bare number, a wrong number ---------- */
  await open('ask'); await p.fill('#lg-q', '350'); await wait(80);
  ok('a number shows "350 kcal on its own"', /350 kcal on its own/.test(await ev(() => document.getElementById('lgfinds').innerText)), await ev(() => document.getElementById('lgfinds').innerText));
  await ev(() => { UI.lgSave = true; });
  ok('a bare number hides "save to my foods" as it is typed (a quick add is never saved)', await ev(() => document.querySelector('.lgsave').hidden), null);
  const f4 = (await foods()).length;
  await p.click('#lglog'); await wait(150);
  ok('quick add logs just the calories', (await entries()).slice(-1)[0]?.what === 'Quick add' && (await entries()).slice(-1)[0]?.kc === 350, (await entries()).slice(-1));
  ok('a quick add is never saved as a food', (await foods()).length === f4, null);
  ok('toast names the calories', /^350 kcal added/.test((await toastTxt())[1]), await toastTxt());
  await open('ask'); await p.fill('#lg-q', '9999'); await wait(80);
  ok('a number over 5,000: a warning and the key stays off', /between 1 and 5,000/.test(await ev(() => document.getElementById('lgfinds').innerText)) && (await key())[1] === true, await key());
  await p.fill('#lg-q', ''); await wait(40);

  /* ---------- 9. Enter in the box logs ticks too; Claude busy guards the words only ---------- */
  await open('recent'); await tick('Pear'); await p.click('[data-act=lgway][data-v=ask]'); await wait(80);
  await p.fill('#lg-q', 'a coffee'); await wait(40); K = await key();
  ok('one tick plus words: "log 2 to <meal>"', K[0] === await lbl(2), K);
  const b5 = (await entries()).length, f5 = (await foods()).length; await p.press('#lg-q', 'Enter'); await wait(80);
  E = await entries(); ok('Enter logs the tick at once (and the words, for Claude)', E.slice(b5).some(e => e.what === 'Pear'), E.slice(b5));
  await p.waitForFunction(() => !UI.busy); await wait(150);
  TT = await toastTxt(); ok('when Claude\'s items arrive, their toast counts the whole press and keeps the undo: "Logged 3 things"', /^Logged 3 things/.test(TT[1]) && TT[2], TT);
  ok('the tick was saved to my foods with the press', (await foods()).some(f => f.name === 'Pear'), null);
  await p.click('#toast .undo'); await wait(150);
  ok('that one undo takes back the whole press: the tick, Claude\'s items and the food saved', (await entries()).length === b5 && !(await entries()).some(e => e.what === 'Pear') && (await foods()).length === f5, [(await entries()).slice(b5 - 1), (await foods()).length, f5]);
  await open('ask'); await p.fill('#lg-q', 'soup'); await ev(() => { UI.busy = { where: 'plan', label: 'x' }; });
  const b6 = (await entries()).length; await p.press('#lg-q', 'Enter'); await wait(80);
  ok('while Claude is busy, words wait with a word', (await entries()).length === b6 && /Still working/.test((await toastTxt())[1]), await toastTxt());
  await ev(() => { UI.busy = null; UI.drafts['lg-q'] = ''; render(true); });
  await open('ask'); await p.press('#lg-q', 'Enter'); await wait(60);
  ok('Enter in an empty box with nothing ticked does nothing', (await entries()).length === b6, null);

  /* ---------- 10. person switch, no history, no saved foods, Claude unavailable ---------- */
  await open('ask'); await p.fill('#lg-q', 'pad thai'); await wait(40); await p.click('[data-act=lgway][data-v=recent]'); await wait(60); await tick('Pear'); await wait(40);
  ok('words in the folded box count: "ask claude (1) >"', (await links())[2][1] === 'ask claude (1) >', await links());
  await p.click('.who2 [data-act=diarywho][data-v=chase]'); await wait(120);
  K = await key(); ok('switching person starts over', K[0] === await lbl(1) && K[1], K);
  ok('Kami\'s words never carry over to Chase', await ev(() => !UI.drafts['lg-q']) && (await links())[2][1] === 'ask claude >', [await links(), await ev(() => UI.drafts['lg-q'])]);
  ok('Chase\'s recent has the shared dinner', (await rows()).some(r => r[0] === 'Salmon and rice'), await rows());
  await ev(() => { S.eaten = {}; UI.lgWay = undefined; UI.diaryWho = 'chase'; render(true); }); await wait(80); L = await links();
  ok('no history: ask claude opens by default', L[2][1] === 'ask claude ∨' && await ev(() => !!document.getElementById('lg-q')), L);
  await p.click('[data-act=lgway][data-v=recent]'); await wait(60);
  ok('empty recent says so plainly', /nothing logged yet/.test(await ev(() => document.querySelector('.lgpanel').innerText)), null);
  await ev(() => { delete S.household.foods_chase; S.household.foods_partner = { list: [] }; render(true); }); await p.click('[data-act=lgway][data-v=saved]'); await wait(60);
  ok('no saved foods: a short line and no search box', /nothing saved yet\. tick “save to my foods” when you log from recent or ask claude\./.test(await ev(() => document.querySelector('.lgpanel').innerText)) && !(await ev(() => document.getElementById('lg-s'))), await ev(() => document.querySelector('.lgpanel').innerText));
  ok('saved foods with nothing chosen: no "save to my foods" (nothing it could save)', await ev(() => document.querySelector('.lgsave').hidden), null);
  await ev(() => { window.__s = sample; sample = null; UI.lgWay = 'ask'; render(true); }); await wait(60);
  await p.fill('#lg-q', 'toast with jam'); await p.press('#lg-q', 'Enter'); await wait(100);
  ok('without Claude the words are logged as written', (await entries('chase')).some(e => e.what === 'toast with jam' && e.kc === null) && /Added to/.test((await toastTxt())[1]), await entries('chase'));
  ok('without Claude: no "how much can I have?"', !(await ev(() => document.querySelector('[data-act=lgafford]'))), null);
  await ev(() => { sample = window.__s; render(true); });

  /* ---------- 11. photo, how much can I have? ---------- */
  await open('ask', 'partner');
  await p.setInputFiles('#lg-photo', { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') }); await wait(200);
  ok('a staged photo shows, with remove; the one key logs it', await ev(() => !!document.querySelector('.lgph') && !document.querySelector('.lgph [data-act=lgphotolog]') && !!document.querySelector('.lgph [data-act=nophoto]')) && (await key())[0] === await lbl(1) && !(await key())[1], await key());
  ok('with a photo, the box asks "anything to add?" and the example goes', await ev(() => document.getElementById('lg-q').placeholder === 'anything to add?' && !document.querySelector('.lghint')), null);
  await p.click('[data-act=lgway][data-v=ask]'); await wait(60); L = await links();
  ok('a folded photo still counts: "ask claude (1) >"', L[2][1] === 'ask claude (1) >', L);
  await p.click('[data-act=lgway][data-v=ask]'); await wait(60);
  await p.click('#lglog'); await wait(100);
  ok('photo logged as a pending entry, the photo cleared', await ev(() => !UI.files.lg && entriesFor(TODAY(), 'partner').some(e => e.what === 'Photo')), null);
  await p.waitForFunction(() => !UI.busy); await wait(150);
  await open('ask'); await p.fill('#lg-q', 'a slice of pizza'); await p.click('[data-act=lgafford]'); await p.waitForFunction(() => !UI.busy); await wait(100);
  ok('"how much can I have?" asks Claude about the room left', await ev(() => window.PR.some(x => /is about to have/.test(x))), await ev(() => window.PR.slice(-3)));
  ok('its answer offers link lines ("log 1 cup cooked >"), not a second key', await ev(() => { const a = [...document.querySelectorAll('.afford [data-act=affordlog]')]; return a.length === 2 && a.every(b => b.classList.contains('link') && !b.classList.contains('btn')) && a[0].innerText.trim() === 'log 1 cup cooked >' && !document.querySelector('.afford .btn'); }), await ev(() => document.querySelector('.afford')?.innerText));
  ok('while its answer shows, the same words do not also count toward the main key', (await key())[1] === true && (await links())[2][1] === 'ask claude ∨', await key());
  await p.screenshot({ path: 't-afford.png' });
  const b7 = (await entries()).length; await p.click('.afford [data-act=affordlog][data-i="0"]'); await wait(150);
  E = await entries(); ok('picking a choice logs it, with undo', E.length === b7 + 1 && /1 cup cooked/.test(E[E.length - 1].what) && (await toastTxt())[2], [E.slice(b7), await toastTxt()]);
  await p.click('#toast .undo'); await wait(120); ok('undo takes the choice back out', (await entries()).length === b7, null);
  await open('ask'); await p.fill('#lg-q', 'pasta'); await p.click('[data-act=lgafford]'); await p.waitForFunction(() => !UI.busy); await wait(100);
  await p.fill('#lg-q', 'pasta with pesto'); await wait(80);
  ok('editing the words makes them count again', (await key())[0] === await lbl(1) && !(await key())[1], await key());
  await ev(() => { UI.afford = null; UI.drafts['lg-q'] = ''; render(true); });

  /* dictation stops when "ask claude" folds, so nothing said afterwards lands in a hidden box */
  await open('ask'); await ev(() => { window.__d = dict; window.__stops = 0; dict = { stop: () => { window.__stops++; return Promise.resolve(); } }; UI.listen = 'lg'; UI.dstate = 'listening'; render(true); }); await wait(60);
  await p.click('[data-act=lgway][data-v=recent]'); await wait(60);
  ok('leaving "ask claude" stops dictation', await ev(() => window.__stops === 1), await ev(() => window.__stops));
  await ev(() => { dict = window.__d; UI.listen = null; UI.dstate = 'idle'; render(true); });

  /* leaving the page lets go of the ticks and the chosen way in */
  await open('saved', 'partner'); await ev(() => { const t = TODAY(); S.eaten[t].entries.push({ id: 'rc1', who: 'partner', meal: 'lunch', what: 'Soup', n: { calories: 200, protein: 5, fiber: 2, sodium: 300, satFat: 1 } }); S.household.foods_partner = { list: [{ name: 'Banana', serving: '1 medium', cal: 105 }] }; UI.lgSel = null; UI.drafts['lg-q'] = ''; render(true); }); await ev(() => { const b = document.querySelector('#lgsaved .lgtk input'); if (b) b.click(); }); await wait(60);
  ok('a saved tick before leaving', (await key())[0] === await lbl(1) && !(await key())[1], await key());
  await p.click('[data-act=lgway][data-v=ask]'); await wait(60); await p.fill('#lg-q', 'pad thai'); await p.setInputFiles('#lg-photo', { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') }); await wait(200);
  ok('a photo and words staged before leaving', await ev(() => !!UI.files.lg && UI.drafts['lg-q'] === 'pad thai'), null);
  await p.click('[data-act=foodlogclose]'); await wait(100);
  await ev(() => { UI.foodlog = 'add'; render(true); }); await wait(100);
  ok('back on the page: nothing ticked and the default way in (recent) is open', (await key())[1] && (await links())[0][2] === 'true', [await key(), await links()]);
  ok('...and nothing typed or photographed rides along with the next press', await ev(() => !UI.drafts['lg-q'] && !UI.files.lg && !UI.lgURL) && (await links())[2][1] === 'ask claude >', [await links(), await ev(() => [UI.drafts['lg-q'], !!UI.files.lg])]);
  await tick('Soup'); await ev(() => { UI.drafts['lg-q'] = 'tea'; }); await p.click('nav [data-act=tab][data-tab=plan]'); await wait(100);
  await ev(() => { UI.tab = 'today'; UI.foodlog = 'add'; render(true); }); await wait(100);
  ok('leaving by a tab lets go the same way', (await key())[1] && await ev(() => !UI.drafts['lg-q']), [await key(), await ev(() => UI.drafts['lg-q'])]);
  /* ---------- 12. layout: no sideways scroll, 16px fields, the key floats above the tabs ---------- */
  await ev(() => { const t = TODAY(), N = c => ({ calories: c, protein: 5, fiber: 1, sodium: 100, satFat: 1 }); S.eaten = { [t]: { date: t, entries: [] } }; for (let i = 0; i < 12; i++) S.eaten[t].entries.push({ id: 'z' + i, who: 'partner', meal: 'snack', what: 'A food with quite a long name number ' + i, n: N(100 + i) }); S.household.foods_partner = { list: Array.from({ length: 40 }, (_, i) => ({ name: 'Saved thing with a long long name ' + i, serving: '1 cup (240 ml) of it', cal: 100 + i })) }; });
  const lay = [];
  for (const W of [390, 360]) { await p.setViewportSize({ width: W, height: 844 });
    for (const w of ['recent', 'saved', 'ask', 'none']) { await open(w);
      if (w === 'saved') { await tick('Saved thing with a long long name 0'); await wait(60); }
      lay.push(await ev(([W, w]) => { const sw = document.documentElement.scrollWidth, small = [...document.querySelectorAll('.lgadd3 input:not([type=checkbox]):not([type=file])')].filter(i => parseFloat(getComputedStyle(i).fontSize) < 16).map(i => i.id || i.dataset.lgxin); return { W, w, sw, small }; }, [W, w])); } }
  ok('no sideways scroll at 390 and 360, every field 16px+', lay.every(x => x.sw <= x.W && !x.small.length), lay);
  await p.setViewportSize({ width: 390, height: 844 });
  await open('saved'); ok('a long saved list shows 12 and says how many more', (await rows('#lgsaved')).length === 12 && /28 more/.test(await ev(() => document.querySelector('.lgmore').innerText)), await ev(() => document.querySelector('.lgmore')?.innerText));
  await open('recent'); await tick('A food with quite a long name number 11'); await wait(80); await ev(() => window.scrollTo(0, 0)); await wait(80);
  const st = await ev(() => { const b = document.getElementById('lglog').getBoundingClientRect(), n = document.querySelector('nav.tabs').getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom), Math.round(n.top), innerHeight]; });
  ok('with something chosen, the key floats in view just above the tabs', st[1] <= st[2] && st[1] > st[2] - 30 && st[0] > 0, st);
  await p.screenshot({ path: 't-float.png' });
  await ev(() => toast('Try a share like 80%, x1.5 or 68 g.')); await wait(400);
  const tk = await ev(() => { const t = document.getElementById('toast').getBoundingClientRect(), b = document.getElementById('lglog').getBoundingClientRect(); return [Math.round(t.top), Math.round(t.bottom), Math.round(b.top), Math.round(b.bottom)]; });
  ok('a toast sits above the floating key, never on it', tk[1] <= tk[2], tk);
  await tick('A food with quite a long name number 10'); await wait(60);
  ok('the next tick sends a toast with nothing to undo out of the way', (await toastTxt())[0] === true, await toastTxt());
  await p.setViewportSize({ width: 320, height: 568 }); await ev(() => { window.scrollTo(0, 0); toast('A longer toast that wraps onto two lines at this width, room for 300 at lunch.'); }); await wait(400);
  const tk2 = await ev(() => { const t = document.getElementById('toast').getBoundingClientRect(), b = document.getElementById('lglog').getBoundingClientRect(); return [Math.round(t.top), Math.round(t.bottom), Math.round(b.top), Math.round(b.bottom)]; });
  ok('at 320 too, a two-line toast clears the key', tk2[1] <= tk2[2], tk2);
  await p.screenshot({ path: 't-toast-320.png' }); await p.setViewportSize({ width: 390, height: 844 });
  await tick('A food with quite a long name number 10'); await wait(60);
  await ev(() => { UI.drafts['lg-q'] = 'tea'; }); await open('none'); L = await links();
  ok('everything folded keeps what is chosen: counts on the lines, the key on', L.every(x => x[2] === 'false') && L[0][1] === 'recent (1) >' && L[2][1] === 'ask claude (1) >' && (await key())[0] === await lbl(2), [L, await key()]);
  await ev(() => { UI.lgSel = null; UI.drafts['lg-q'] = ''; render(true); }); await wait(60); L = await links();
  ok('everything folded with nothing chosen: plain ">" lines, the key off', L.map(x => x[1]).join('|') === 'recent >|saved foods >|ask claude >' && (await key())[1], [L, await key()]);

  await p.hover('#lglog'); await wait(250);
  ok('after a tap (hover sticks on a phone) the key keeps its ink and readable text', await ev(() => { const c = getComputedStyle(document.getElementById('lglog')); return c.backgroundColor === 'rgb(31, 38, 159)' && c.color === 'rgb(255, 252, 241)'; }), await ev(() => { const c = getComputedStyle(document.getElementById('lglog')); return [c.backgroundColor, c.color]; }));
  await p.mouse.move(0, 0);
  ok('the old page\'s .lgfind and .lgh rules are gone', await ev(() => ![...document.querySelectorAll('style')].some(s => /\.lgfinds? \{|\.lgfind:first-child|\.lgh \{/.test(s.textContent))), null);
  /* ---------- 13. dark mode renders ---------- */
  await p.emulateMedia({ colorScheme: 'dark' }); await open('saved'); await wait(100); await p.screenshot({ path: 't-dark.png' });
  ok('dark mode: the key keeps contrast', await ev(() => { const cs = getComputedStyle(document.getElementById('lglog')); return cs.color !== cs.backgroundColor; }), null);
  await p.emulateMedia({ colorScheme: 'light' });

  /* ---------- 14. every button on the page clicks without an error ---------- */
  await ev(() => { const t = TODAY(), N = c => ({ calories: c, protein: 5, fiber: 1, sodium: 100, satFat: 1 }); S.eaten[t].entries.push({ id: 'sw1', who: 'partner', meal: 'snack', what: 'Sweep food', n: N(120) }); S.household.foods_partner = { list: [{ name: 'Banana', serving: '1 medium', cal: 105 }] }; });
  const e0 = errs.length; let clicks = 0;
  for (const w of ['recent', 'saved', 'ask']) { await open(w); await ev(() => { const b = document.querySelector('.lgtk input'); if (b) b.click(); });
    const n = await ev(() => [...document.querySelectorAll('.lgadd3 [data-act]')].filter(b => b.offsetParent && !b.disabled).length);
    for (let i = 0; i < n; i++) { await open(w); await ev(() => { const b = document.querySelector('.lgtk input'); if (b && !b.checked) b.click(); }); await ev(i => { const b = [...document.querySelectorAll('.lgadd3 [data-act]')].filter(b => b.offsetParent && !b.disabled)[i]; if (b && b.dataset.act !== 'mic') b.click(); }, i); await wait(60); clicks++; }
    await p.waitForFunction(() => !UI.busy).catch(() => { }); }
  ok(`every control on the page clicks cleanly (${clicks} clicks)`, errs.length === e0, errs.slice(e0));

  const fails = T.filter(x => x[0] === 'FAIL');
  console.log(T.map(x => x.join('  ')).join('\n'));
  console.log(`\n${T.length - fails.length}/${T.length} passed`, errs.length ? 'PAGE ERRORS: ' + errs.join(' | ') : 'no page errors'); if (!fails.length && !errs.length) console.log('no errors');
  await b.close(); process.exit(fails.length || errs.length ? 1 : 0); })();
