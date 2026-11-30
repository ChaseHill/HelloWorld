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
  /* "both": every chip that picks both people is a normal chip (no two-colour split), pressed like any other chip, with a small
     mark in each person's colour before the words (on a pressed chip, each person's shade for the other background, so it shows). Checked in the "more ways" sheet, its ledger editor, the plan's meal card and
     the food log's entry editor, in light and dark. */
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  const R = {};
  await p.evaluate(() => { const t = TODAY(), d = clone(S.eaten[t]); d.entries.push({ id: 'bo1', who: 'both', meal: 'dinner', what: 'Shared soup', n: { calories: 300, protein: 10, fiber: 4, sodium: 300, satFat: 1 } }); put('eaten', t, d); setSlot(t, 'd', { title: 'Shrimp spaghetti', idea: 'pasta' }, 'both'); render(true); });
  const look = () => p.evaluate(() => [...document.querySelectorAll('.chip[data-v="both"]')].filter(b => b.offsetParent).map(b => { const c = getComputedStyle(b), dots = [...b.querySelectorAll('.bdots .pdot')], same = [...b.parentElement.querySelectorAll('.chip[aria-pressed="true"]')].find(x => x !== b && !['chase', 'partner'].includes(x.dataset.v)), any = document.querySelector('.chip[aria-pressed="true"]:not([data-v="both"]):not([data-v="chase"]):not([data-v="partner"])');
    return { act: b.dataset.act, text: b.innerText.trim(), pressed: b.getAttribute('aria-pressed'), bg: c.backgroundColor, bgImg: c.backgroundImage, color: c.color, dots: dots.map(d => getComputedStyle(d).backgroundColor), dotW: dots.map(d => Math.round(d.getBoundingClientRect().width)), firstIsDots: b.firstElementChild && b.firstElementChild.classList.contains('bdots'), plainPressed: any ? getComputedStyle(any).backgroundColor : null, plainColor: any ? getComputedStyle(any).color : null, h: Math.round(b.getBoundingClientRect().height) }; }));
  const want = () => p.evaluate(() => { const cs = getComputedStyle(document.documentElement); return { chase: cs.getPropertyValue('--chase-fill').trim(), partner: cs.getPropertyValue('--partner-fill').trim(), chaseRev: cs.getPropertyValue('--chase-rev').trim(), partnerRev: cs.getPropertyValue('--partner-rev').trim() }; });
  const hex = rgb => '#' + rgb.match(/\d+/g).slice(0, 3).map(n => (+n).toString(16).padStart(2, '0')).join('').toUpperCase();
  const check = async (where, pressBoth) => { if (pressBoth) { await p.click(pressBoth); await p.waitForTimeout(450); } const L = await look(), W = await want(); R[where] = L;
    ok(L.length >= 1, where + ': no both chip'); L.forEach(x => { ok(x.bgImg === 'none', where + ': both chip still has a background image ' + x.bgImg); ok(x.dots.length === 2 && x.firstIsDots, where + ': both chip lacks its two leading marks');
      const on = x.pressed === 'true', wc = (on ? W.chaseRev : W.chase).toUpperCase(), wp = (on ? W.partnerRev : W.partner).toUpperCase(); ok(x.dots.length === 2 && hex(x.dots[0]) === wc && hex(x.dots[1]) === wp && wc !== wp, where + ': marks not in the two person colours ' + JSON.stringify([x.dots, W]));
      if (on) ok(hex(x.dots[0]) !== hex(x.bg) && hex(x.dots[1]) !== hex(x.bg), where + ': a mark is the same colour as the pressed chip');
      if (x.pressed === 'true' && x.plainPressed) { ok(x.bg === x.plainPressed && x.color === x.plainColor, where + ': pressed both chip differs from a pressed plain chip ' + JSON.stringify([x.bg, x.plainPressed])); } }); };
  const shot = async (n, sel) => { const el = await p.$(sel); if (!el) return; const bx = await el.boundingBox(); await p.screenshot({ path: 'both-' + n + '.png', clip: { x: 0, y: Math.max(0, bx.y - 70), width: 390, height: 190 } }); };
  for (const scheme of ['light', 'dark']) {
    await p.emulateMedia({ colorScheme: scheme }); await p.evaluate(() => { applyColors && (colorSig = '', applyColors()); });
    // 1. "more ways": both of us, then the ledger's editor
    await p.evaluate(() => { UI.tab = 'today'; UI.slot = null; UI.pick = null; UI.foodlog = false; UI.logging = { meal: 'lunch' }; UI.drafts['ql-who'] = 'partner'; render(true); window.scrollTo(0, 0); }); await p.waitForTimeout(200);
    await check('moreways-' + scheme + '-off'); await check('moreways-' + scheme, '[data-act=logpick][data-f=who][data-v=both]');
    ok((await p.evaluate(() => UI.drafts['ql-who'])) === 'both', 'more ways: both did not take');
    await shot('moreways-' + scheme, '[data-act=logpick][data-f=who][data-v=both]');
    // 2. the plan's meal card: for both
    await p.evaluate(() => { UI.logging = null; UI.tab = 'plan'; openSlot(TODAY() + '_d', 'both'); render(true); window.scrollTo(0, 0); }); await p.waitForTimeout(200);
    await check('pick-' + scheme); await shot('pick-' + scheme, '[data-act=pickwho][data-v=both]');
    await p.click('[data-act=pickwho][data-v=partner]'); await p.waitForTimeout(120); await p.waitForTimeout(350); await check('pick-' + scheme + '-off'); await shot('pick-' + scheme + '-off', '[data-act=pickwho][data-v=both]'); await p.click('[data-act=pickwho][data-v=both]'); await p.waitForTimeout(120);
    ok((await p.evaluate(() => UI.pick && UI.pick.who)) === 'both', 'pick: both did not take');
    // 3. the food log's entry editor, on an entry for both
    await p.evaluate(() => { UI.pick = null; UI.slot = null; UI.tab = 'today'; UI.diaryWho = 'partner'; UI.foodlog = 'view'; UI.editLog = 'bo1'; render(true); }); await p.waitForTimeout(200);
    await p.evaluate(() => { const b = document.querySelector('[data-act=logset][data-f=who][data-v=both]'); if (b) b.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(100);
    await check('diary-' + scheme); await shot('diary-' + scheme, '[data-act=logset][data-f=who][data-v=both]');
  }
  await p.emulateMedia({ colorScheme: 'light' });
  // the choice still writes: move the shared soup to Kami and back to both
  await p.click('[data-act=logset][data-f=who][data-v=partner]'); await p.waitForTimeout(150); R.toKami = await p.evaluate(() => (S.eaten[TODAY()].entries.find(e => e.id === 'bo1') || {}).who);
  await p.evaluate(() => { UI.editLog = 'bo1'; render(true); }); await p.click('[data-act=logset][data-f=who][data-v=both]'); await p.waitForTimeout(150); R.toBoth = await p.evaluate(() => (S.eaten[TODAY()].entries.find(e => e.id === 'bo1') || {}).who);
  ok(R.toKami === 'partner' && R.toBoth === 'both', 'diary who chips do not write: ' + R.toKami + ' ' + R.toBoth);
  // no "both" control anywhere in the page's styles paints a split
  R.split = await p.evaluate(() => [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch (e) { return []; } }).map(r => r.cssText || '').filter(t => /data-v="both"/.test(t) && /gradient/.test(t)));
  ok(!R.split.length, 'a split rule is still in the styles: ' + R.split.join(' '));
  ok(!errs.length, 'page errors: ' + errs.join(' | '));
  console.log(JSON.stringify({ moreways: R['moreways-light'], pickDark: R['pick-dark'], diary: R['diary-light'] }), fails.length ? '\nFAIL\n' + fails.join('\n') : '\nPASS both chips', errs.join('|') || 'no errors'); if (fails.length) process.exitCode = 1; await b.close(); })();
