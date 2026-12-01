#!/usr/bin/env python3
"""Tuning loop, build round 1 (cumulative patch on base144.html).
usage: python3 patch.py <target.html>   (the target is a copy of base144.html; patched in place)
Every anchor must match exactly once (asserted)."""
import sys
P = sys.argv[1]
s = open(P, encoding="utf8").read()

def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, f"anchor matched {n} times (want {count}): {old[:90]!r}"
    s = s.replace(old, new)

def between(start, end, new):
    """replace from start (inclusive) up to end (exclusive)"""
    global s
    assert s.count(start) == 1, f"start anchor x{s.count(start)}: {start[:80]!r}"
    i = s.index(start); j = s.index(end, i)
    assert s.count(end) >= 1
    s = s[:i] + new + s[j:]

# ---------------------------------------------------------------- CSS (one block before the single </style>)
CSS = r"""
/* tuning loop R1: per-person plates, a quiet budget line, tune these */
.idea .iplate { color: var(--muted) }
.idea .inote { color: var(--muted); font-style: italic }
.tunebox { display: grid; gap: 8px; padding: 8px 0 4px }
.tunebox .row { gap: 6px }
.schedgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px }
.schedgrid label.f input { width: 100% }
textarea.tunerules { width: 100%; min-height: 96px; font: inherit; padding: 8px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg); color: var(--ink); box-sizing: border-box }
"""
rep("</style>", CSS + "</style>")

# ---------------------------------------------------------------- helpers: usual day, heart budgets, recent food, pantry tags, tuning
HELPERS = r"""/* ---------- tuning loop R1: each person's usual day (settings().schedule), the household heart framework's per-person, per-meal
   budgets, what was eaten lately, the pantry with its amounts and warnings, and the household's own standing tuning rules.
   Times are only stated when the household set them; the minutes fall back to plain defaults. ---------- */
const SCHED0 = { breakfastMinutes: 15, lunchMinutes: 45, dinnerCookMinutes: 40, weekendCookMinutes: 90 };
const schedSet = k => !!((settings().schedule || {})[k]);
const schedOf = k => { const tl = num(settings().timeLimit); return { ...SCHED0, ...(tl > 0 ? { dinnerCookMinutes: tl } : {}), ...(((settings().schedule || {})[k]) || {}) }; };
const DOW = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], DAYW = "(sun|mon|tue|wed|thu|fri|sat)(?:day|sday|nesday|rsday|rs|urday)?s?\\.?";
/* the weekdays a bit of schedule text names ("Mon-Fri", "Tue and Thu", "Mon/Wed/Fri"), or null when it names none */
const daysIn = t => { let x = String(t || "").toLowerCase(); const out = new Set();
  x = x.replace(new RegExp("\\b" + DAYW + "\\s*(?:-|–|to|through)\\s*" + DAYW, "g"), (m, a, b) => { let i = DOW.indexOf(a); const j = DOW.indexOf(b); for (let n = 0; n < 7; n++) { out.add(i); if (i === j) break; i = (i + 1) % 7; } return " "; });
  x.replace(new RegExp("\\b" + DAYW + "(?![a-z])", "g"), (m, a) => { out.add(DOW.indexOf(a)); return m; });
  if (/\bweekdays\b/.test(x)) [1, 2, 3, 4, 5].forEach(d => out.add(d)); if (/\bweekends?\b/.test(x)) [0, 6].forEach(d => out.add(d)); return out.size ? out : null; };
const dowOf = date => pd(date || TODAY()).getDay();
const isWork = (k, date) => { const d = daysIn(String(schedOf(k).workdays || "").split(";")[0]); return d ? d.has(dowOf(date)) : dowOf(date) >= 1 && dowOf(date) <= 5; };
/* the parts of a person's schedule notes that are about this day ("Lifts Mon/Wed/Fri at 17:30" only on those days) */
const dayNotes = (k, date) => { const s = schedOf(k), dw = dowOf(date); return [...String(s.workdays || "").split(";").slice(1), ...String(s.notes || "").split(/\.\s+|\n/)].map(x => x.trim().replace(/\.$/, "")).filter(Boolean).filter(c => { const d = daysIn(c); return !d || d.has(dw); }); };
const hmOf = t => { const m = String(t || "").match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
const hhmm = d => String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
/* how long a person has to make a meal that day: { mins, at, packed, set } */
function mealWin(k, meal, date) { const s = schedOf(k), d = date || TODAY(), wk = isWork(k, d), n = v => num(v) > 0 ? num(v) : null, set = schedSet(k), notes = dayNotes(k, d).join(" ").toLowerCase();
  if (meal === "snack") return { mins: 5, at: (String(s.notes || "").match(/snack[^.;]*?(\d{1,2}:\d{2})/i) || [])[1] || s.snack || null, set };
  if (meal === "breakfast") return { mins: wk ? n(s.breakfastMinutes) || 15 : n(s.weekendBreakfastMinutes) || Math.max(n(s.breakfastMinutes) || 15, 30), at: s.breakfast || null, set };
  if (meal === "lunch") return { mins: wk ? Math.max(5, (n(s.lunchMinutes) || 45) - 10) : n(s.weekendLunchMinutes) || 45, at: s.lunch || null, packed: wk && /\bpacks?\b/.test(notes) && /lunch|office/.test(notes), set };
  return { mins: wk ? n(s.dinnerCookMinutes) || 40 : n(s.weekendCookMinutes) || 90, at: s.dinner || null, set }; }
/* the time window line for a prompt; mins is the shortest window of the people eating */
function timeText(meal, date, people) { const d = date || TODAY(), now = new Date(), today = d === TODAY(), ppl = people && people.length ? people : PEOPLE, W = ppl.map(k => [k, mealWin(k, meal, d)]), mins = Math.min(...W.map(x => x[1].mins));
  const bits = W.filter(([k]) => schedSet(k) || settings().timeLimit > 0).map(([k, w]) => { const late = today && w.at && hmOf(w.at) != null && now.getHours() * 60 + now.getMinutes() > hmOf(w.at) + 10, nt = dayNotes(k, d);
    return `${pname(k)}: ${meal}${w.at ? " usually at " + w.at : ""}, about ${w.mins} minutes to make it${w.packed ? " (an office day: it is packed and eaten away from home, so it must travel and taste right cold or microwaved later)" : ""}${late ? " (that time has passed, so it must be quick)" : ""}${nt.length ? "; today: " + nt.join("; ") : ""}`; });
  return { mins, set: W.some(([, w]) => w.set), text: `Time: ${today ? `it is ${hhmm(now)} on ${dayName(d, true)}` : `this is for ${dayName(d, true)} ${d}`}${W.some(([, w]) => w.set) ? (isWork(ppl[0], d) ? ", a workday" : ", a day off") : ""}.${bits.length ? " " + bits.join(". ") + "." : ""} Everything must be ready to eat within about ${mins} minutes of starting, counting preheating and batches; give the honest total in "minutes".` }; }
/* Per-person, per-meal sodium and saturated-fat budget (framework section 2): (daily cap minus a snack allowance) over 3 for a main
   meal, a snack allowance for a snack, and on today what is still left after the log, shared over the meals still to eat. */
function heartBudget(k, sk, date) { const T = targets(k), d = date || TODAY(), cap = T.sodium || 2300, sfd = T.satFat || 20, snNa = cap <= 1500 ? 100 : 200, snSf = 1.5;
  const stdNa = Math.round((cap - snNa) / 3 / 10) * 10, stdSf = Math.round(sfd * .3 * 10) / 10;
  if (sk === "s") return { na: snNa, sf: snSf, stdNa: snNa, stdSf: snSf, had: null, cap, sfd };
  if (d !== TODAY()) return { na: stdNa, sf: stdSf, stdNa, stdSf, had: null, cap, sfd };
  const ents = entriesFor(d, k), had = sumN(ents), order = ["b", "l", "d"], i = Math.max(0, order.indexOf(sk)), left = order.slice(i).filter(x => x === sk || !ents.some(e => e.meal === MEALKEY[x])).length || 1, keep = sk !== "d" && !ents.some(e => e.meal === "snack");
  const na = Math.max(0, Math.min(stdNa * 1.4, (cap - had.sodium - (keep ? snNa : 0)) / left)), sf = Math.max(0, Math.min(stdSf * 1.4, (sfd - had.satFat - (keep ? snSf : 0)) / left));
  return { na: Math.round(na / 10) * 10, sf: Math.round(sf * 10) / 10, stdNa, stdSf, had, cap, sfd }; }
/* the limit a single serving of a saved or built recipe is checked against: the stricter person's main-meal share, with 10% room */
const mealCap = () => { const b = PEOPLE.map(k => heartBudget(k, "d", "std")); return { na: Math.round(Math.min(...b.map(x => x.stdNa)) * 1.1 / 10) * 10, sf: Math.round(Math.min(...b.map(x => x.stdSf)) * 1.1 * 10) / 10 }; };
const LEGW = /\b(beans?|lentils?|chickpeas?|hummus|dal|garbanzos?|black-eyed peas|edamame)\b/, GREENW = /\b(spinach|kale|chard|collards?|arugula|greens|lettuce|salad|bok choy|romaine|cabbage|broccoli rabe|watercress)\b/, NUTSW = /\b(almonds?|walnuts?|cashews?|pecans?|pistachios?|peanuts?|hazelnuts?|nuts|trail mix|chia|flax)\b/, MEATW = /\b(chicken|turkey|beef|pork|lamb)\b/g;
/* what a person ate on a day and the days before it, as lower-case text */
const recentWords = (k, date, days) => { const d = date || TODAY(), out = []; for (let i = 0; i <= (days || 0); i++) (S.eaten[addDays(d, -i)]?.entries || []).forEach(e => { if ((e.who === k || e.who === "both") && e.what) out.push(e.what, e.hint || ""); }); return out.join(" ").toLowerCase(); };
function recentText(ppl, date, days) { const d = date || TODAY(), P = ppl && ppl.length ? ppl : PEOPLE, L = [];
  for (let i = 0; i <= (days ?? 2); i++) { const dt = addDays(d, -i), e = (S.eaten[dt]?.entries || []).filter(x => x.what && x.what !== "Photo" && (x.who === "both" || P.includes(x.who) || P.length < PEOPLE.length)); if (e.length) L.push(`${i === 0 ? "today" : i === 1 ? "yesterday" : dayName(dt, true)}: ${e.map(x => `${whoName(x.who)} ${x.meal}: ${x.what}`).join("; ")}`); }
  return L.length ? `What they ate lately (${L.join(". ")}). Don't repeat the main protein or the starch of the last 24 hours, and don't suggest a dish they had in the last 3 days.` : ""; }
/* The household heart framework as one short prompt block (framework section 6.1): the plate for this kind of meal, each person's
   sodium and saturated-fat budget for it, the foods still missing today, a nudge away from poultry eaten in the last day, extra
   energy for movement, and flavor without salt. */
function heartText(who, meal, date) { const d = date || TODAY(), sk = SKOF[meal] || (meal === "snack" ? "s" : "d"), ppl = Array.isArray(who) ? who : PEOPLE.includes(who) ? [who] : PEOPLE, fishOk = !wontEat("salmon").length, out = [];
  const plateOf = sk === "s" ? "a snack is fruit with unsalted nuts, or vegetables with a bean dip" + (allow("dairy") ? ", or plain yogurt with berries" : "") + ": assemble only, 2 to 3 items, no added salt"
    : sk === "b" ? `breakfast is 3 to 5 ingredients: a protein (eggs or egg whites${allow("dairy") ? ", plain yogurt" : ""}${allow("beans") ? ", beans" : ""}), fruit or a vegetable, and ${[allow("oats") && "oats", allow("sprouted") && "Ezekiel toast", "potato", "nuts"].filter(Boolean).join(", ")}; patterns that fit: ${[allow("oats") && "oats with nuts, fruit and chia or ground flax", allow("sprouted") && (allow("beans") ? "smashed beans or avocado on Ezekiel toast with an egg" : "avocado on Ezekiel toast with an egg"), "an egg-and-greens skillet with potato"].filter(Boolean).join("; ")}`
    : `a main is about 4 to 7 ingredients and one cooking method: a protein anchor (${[allow("beans") && "beans, lentils or chickpeas, ½ to 1 cup", fishOk && "fish 4 to 5 oz", "or a modest portion of chicken, turkey or eggs"].filter(Boolean).join("; ")}), an intact starch (potato or sweet potato with skin${allow("beans") ? ", beans" : ""}${allow("grains") ? ", brown rice, quinoa" : ""}${allow("sprouted") ? ", Ezekiel bread" : ""}${allow("oats") ? ", oats" : ""}) or say why none, two or more vegetables with one leafy or bitter green, an unsaturated fat (olive oil, avocado, nuts, tahini), an acid (lemon, lime, vinegar, tomato) and aromatics`;
  out.push(`Heart check (the household's own framework: a quiet check on simple food, never a reason to make it longer or fancier). Plate: ${plateOf}.`);
  const B = ppl.map(k => [k, heartBudget(k, sk, d)]);
  out.push(`Budget for this ${meal}, per person: ${B.map(([k, x]) => `${pname(k)} at most about ${x.na} mg sodium and ${x.sf} g saturated fat${x.had ? ` (${Math.round(x.had.sodium)} of ${x.cap} mg sodium eaten so far today)` : ""}`).join("; ")}. That is the whole plate: sodium stays fixed as a plate grows, so a bigger eater gets more olive oil, nuts, avocado or intact starch, never more of a salted sauce${ppl.length > 1 ? "; for one shared dish the stricter numbers rule" : ""}.`);
  const need = [], miss = (re, name) => { const w = ppl.filter(k => !re.test(recentWords(k, d, 0))); if (w.length) need.push(`${name} (${w.map(pname).join(", ")})`); };
  if (sk !== "s") { if (allow("beans")) miss(LEGW, "legumes"); miss(GREENW, "a leafy green"); } miss(NUTSW, "unsalted nuts or seeds");
  if (need.length) out.push(`Not eaten yet today: ${need.join("; ")}. Lean that way where it fits naturally.`);
  const poul = ppl.filter(k => /\b(chicken|turkey)\b/.test(recentWords(k, d, 1)));
  if (poul.length && sk !== "b" && sk !== "s") out.push(`${poul.map(pname).join(" and ")} had chicken or turkey in the last day: lead with ${allow("beans") ? "legumes" : "eggs"}${fishOk ? " or fish" : ""}, or keep poultry to a 3 oz supporting part.`);
  ppl.forEach(k => { const mb = d === TODAY() ? moveBonus(k, d).kcal : 0; if (mb > 0) out.push(`${pname(k)} moved a lot today (about ${mb} kcal more than usual): the extra goes on ${pname(k)}'s plate as intact starch, olive oil, avocado or nuts, never more salt.`); });
  if (!fishOk) out.push("Fish is a hard no here: omega-3 comes from walnuts, ground flax or chia.");
  out.push("Flavor without salt: no-salt-added canned beans and tomatoes (rinse regular canned beans), salt measured and added at the end (1/8 tsp is about 290 mg), coconut aminos by the teaspoon, olive oil over butter; flavor from garlic, onion, citrus, vinegar, herbs and toasted spices.");
  return out.join("\n"); }
/* what a pantry item can't be used for: use soon, a hard no or won't-eat in its label's ingredients, an additive off the house rules */
const itemNo = i => { const p = i.pid && S.products[i.pid]; return wontEat([i.name, ...(p ? [...strs(p.ingredients), ...strs(p.additives)] : [])].join(" ")); };
const itemTags = (i, noOff) => { const p = i.pid && S.products[i.pid], t = [];
  if (fresh(i).soon) t.push("use soon");
  const no = itemNo(i); if (no.length) t.push(no.map(h => h.k === "both" ? `contains ${h.name}: a hard no, don't use it` : `contains ${h.name}: ${pname(h.k)} won't eat it, keep it off their plate`).join("; "));
  const off = noOff ? null : lineNote(i.name); if (off) t.push(`off the house rules: ${off.why}`);
  const ad = p ? lineNote([...strs(p.additives), ...strs(p.addedSugars)].join(", ")) : null; if (ad && !(off && off.why === ad.why)) t.push(`its label has ${ad.why === "additive" ? "an additive" : ad.why} (${[...strs(p.additives), ...strs(p.addedSugars)].slice(0, 2).join(", ").toLowerCase()}): off the house rules`);
  return t; };
/* the household's own standing rules from "tune these" (shown and editable in Us) */
const tuneRules = () => ((S.household.tuning || {}).rules || []).map(String).filter(Boolean).slice(0, 24);
const TUNEQ = [["long", "too long", "Keep it well inside the time we have, with few steps."], ["have", "not what we have", "Only what is in our kitchen right now; nothing to buy."], ["fancy", "too fancy", "Simple, familiar food: fewer ingredients, no restaurant plating."], ["heavy", "too heavy", "Lighter plates: more vegetables, less oil and cheese."], ["light", "not filling", "More filling: a real protein and an intact starch on every main."], ["salty", "too salty", "Less salt: no-salt-added items, no salty sauces or toppings."], ["same", "same old", "More variety: a different main protein and cuisine from the last few days."], ["sweet", "too sweet", "Less sweet: no honey or dried fruit unless we ask."]];
/* their usual days, one line per person, from settings().schedule */
const usualDay = () => PEOPLE.filter(schedSet).map(k => { const s = schedOf(k); return `${pname(k)}: ${[s.workdays && "works " + s.workdays, s.wake && "up at " + s.wake, s.breakfast && `breakfast ${s.breakfast} (${s.breakfastMinutes} min to make it)`, s.lunch && `lunch ${s.lunch} (a ${s.lunchMinutes} minute break)`, s.dinner && `dinner ${s.dinner} (${s.dinnerCookMinutes} min to cook on workdays, ${s.weekendCookMinutes} on days off)`, s.notes].filter(Boolean).join("; ")}`; }).join(". ");
const MEALPL = { breakfast: "breakfasts", lunch: "lunches", dinner: "dinners", snack: "snacks" };
/* a long text cut at its last full sentence (or word) instead of mid-word */
const clipS = (t, n) => { t = String(t || "").trim(); if (t.length <= n) return t; const c = t.slice(0, n), i = Math.max(c.lastIndexOf(". "), c.lastIndexOf("; "), c.lastIndexOf("! ")); return i > n * .5 ? c.slice(0, i + 1).replace(/;$/, ".") : c.replace(/\s+\S*$/, "").replace(/[,;:]$/, "") + "…"; };
/* is a food a suggestion "uses" in the kitchen (any shared word with an item that isn't empty), a staple, or a leftover? */
const STAPLE = /^(?:water|ice|salt|kosher salt|sea salt|pepper|black pepper|salt and pepper|olive oil|extra virgin olive oil|avocado oil)$/i;
const onHand = (u, fr) => { const t = String(u || "").trim(), w = coreWords(t); if (!t || STAPLE.test(t) || !w.length) return true;
  if ((fr || leftovers()).some(l => t.toLowerCase().includes(l.title.toLowerCase()) || sameDish(l.title, t.replace(/^\s*left ?overs?:?\s*/i, "")) || (/left ?over/i.test(t) && coreWords(l.title).some(x => w.includes(x))))) return true;
  return pantryItems().some(i => levelOf(i) > 0 && (i.name.toLowerCase() === t.toLowerCase() || coreWords(i.name).some(x => w.includes(x)))); };
/* a saved recipe an idea is really a copy of ("Greek Chicken Sheet-Pan" and their own "Greek Chicken with Olives, Peppers and Lemon") */
const savedTwin = x => { const A = dishKey(x.title), P = (String(x.title).toLowerCase().match(MEATW) || [])[0];
  return (Object.entries(S.recipes).find(([, r]) => r && r.title && !r.candidate && kindOf(r) === "meal" && (sameDish(r.title, x.title) || (B => A.filter(w => B.includes(w)).length >= 3 && (!P || r.title.toLowerCase().includes(P)))(dishKey(r.title)))) || [])[0] || null; };
/* the week, day by day, for the planner: who works, the notes for that day, how long each meal can take, and the heart framework */
function weekText(dates) { const fishOk = !wontEat("salmon").length, any = PEOPLE.some(schedSet);
  const days = any ? dates.map(dt => `${dayName(dt, true)} ${dt}: ${PEOPLE.map(k => { const n = dayNotes(k, dt); return `${pname(k)} ${isWork(k, dt) ? "works" : "is off"}${n.length ? " (" + n.join("; ") + ")" : ""}`; }).join(", ")}; lunch within ${Math.min(...PEOPLE.map(k => mealWin(k, "lunch", dt).mins))} min${PEOPLE.some(k => mealWin(k, "lunch", dt).packed) ? ` (${PEOPLE.filter(k => mealWin(k, "lunch", dt).packed).map(pname).join(" and ")} packs it: a leftover or something good cold)` : ""}; dinner within ${Math.min(...PEOPLE.map(k => mealWin(k, "dinner", dt).mins))} min`).join("\n") : "";
  const hb = PEOPLE.map(k => { const b = heartBudget(k, "d", "std"); return `${pname(k)} about ${b.na} mg sodium and ${b.sf} g saturated fat a main meal`; }).join("; ");
  return `${days ? `Their week, day by day (how long each meal can take, from their usual day; a dinner that needs longer goes on a day off or comes from a leftover or a weekend batch):\n${days}\n\n` : ""}Heart framework for the week (soft, across the days): legumes every day${allow("beans") ? " (about 1 cup across the day)" : ""}; unsalted nuts or seeds most days (1 to 1.5 oz); a leafy or bitter green every day, not only spinach (kale, chard, arugula, cabbage); ${fishOk ? "oily low-mercury fish (salmon, sardines, trout) 2 to 3 times" : "fish is a hard no, so walnuts, ground flax or chia every day for omega-3"}; eggs a few times (egg breakfasts on 4 days at most); no main protein or starch more than 3 times in the week, and chicken or turkey at most 3 dinners. Per meal, per person: ${hb}. Sodium stays fixed as a plate grows: give the bigger plate more olive oil, nuts, avocado or intact starch, never 1½ servings of a salted dish.`; }
"""
rep("function ctx() {", HELPERS + "function ctx(o) {")

# ---------------------------------------------------------------- ctx(): schedule, kitchen text, tuning rules, the pantry with amounts and tags
rep("""    ...PEOPLE.map(k => nopes(k).length ? `${pname(k)} turned these down, so avoid them and dishes like them: ${nopes(k).slice(0, 12).map(x => x.t).join("; ")}.` : ""),""",
    """    ...PEOPLE.map(k => nopes(k).length ? `${pname(k)} turned these down, so avoid them and dishes like them: ${nopes(k).slice(0, 12).map(x => x.t + (x.h ? ` (${x.h})` : "")).join("; ")}.` : ""),""")
rep("""    (st.gear || []).length && `Kitchen equipment they have: ${st.gear.join(", ").toLowerCase()}. Do not suggest anything that needs equipment not on this list.`,""",
    """    (st.gear || []).length && `Kitchen equipment they have: ${st.gear.join(", ").toLowerCase()}. Do not suggest anything that needs equipment not on this list.${st.gear.includes("Oven") ? "" : " There is no oven: anything roasted or baked goes in the air fryer (in batches) or on the stove."}`,
    st.kitchen && `Their kitchen, in their words: ${String(st.kitchen).slice(0, 300)}`,
    usualDay() && `Their usual days: ${usualDay()}.`,
    tuneRules().length && `Their own standing rules for every suggestion (follow these): ${tuneRules().join("; ")}`,""")
rep("""    (p => p.length && "In their pantry right now: " + p.slice(0, 80).map(i => i.name + (t => t ? ` (${t})` : "")(leftText(i))).join(", ") + ".")(pantryItems().filter(i => levelOf(i) > 0))""",
    """    !(o && o.noPantry) && (p => p.length && "In their pantry right now: " + p.slice(0, 220).map(i => i.name + (t => t ? ` (${t})` : "")(leftText(i)) + (i.qty ? ` (${String(i.qty).slice(0, 30)})` : "") + (t => t.length ? ` [${t.join("; ")}]` : "")(itemTags(i))).join(", ") + ".")(pantryItems().filter(i => levelOf(i) > 0))""")

# taste likes never carry a hard no (salmon or cumin liked, but an allergy)
rep("""(t[q] || []).length ? `${NAMES[q]} they like: ${t[q].join(", ").toLowerCase()}` : "",""",
    """(t[q] || []).filter(x => !wontEat(x).some(h => h.k === "both")).length ? `${NAMES[q]} they like: ${t[q].filter(x => !wontEat(x).some(h => h.k === "both")).join(", ").toLowerCase()}` : "",""")

# ---------------------------------------------------------------- rules text and the recipe checks: per-person per-meal budgets, not a flat 600 mg / 5 g
rep("""chicken or a little lean beef, at most 600 mg sodium and under 5 g saturated fat per serving.`;""",
    """chicken or a little lean beef, with sodium and saturated fat held to each person's own per-meal budget (about ${mealCap().na} mg sodium and ${mealCap().sf} g saturated fat a serving of a main meal for the stricter of them; each request says what is left today).`;""")
rep("""  const at = {}, na = n.sodium > 600 ? Math.round(n.sodium) : 0, sf = n.satFat >= 5 ? Math.round(n.satFat * 10) / 10 : 0; if (!na && !sf) return { at, loose: "" };""",
    """  const cap = mealCap(), at = {}, na = n.sodium > cap.na ? Math.round(n.sodium) : 0, sf = n.satFat > cap.sf ? Math.round(n.satFat * 10) / 10 : 0; if (!na && !sf) return { at, loose: "" };""")
rep("""  const NA = { what: "sodium", nums: `${na} mg`, lim: "the 600 mg DASH limit for a meal" }, SF = { what: "saturated fat", nums: `${sf} g`, lim: "the 5 g limit" };""",
    """  const NA = { what: "sodium", nums: `${na} mg`, lim: `the ${cap.na} mg meal budget` }, SF = { what: "saturated fat", nums: `${sf} g`, lim: `the ${cap.sf} g meal budget` };""")
rep("""over ${two ? "the 600 mg and 5 g limits" : parts[0].lim}""", """over ${two ? `the ${cap.na} mg and ${cap.sf} g meal budgets` : parts[0].lim}""")
rep("""  if (n && !r.asIs && !product) { if (n.sodium > 600) nut.push(`${Math.round(n.sodium)} mg sodium a serving is over the 600 mg DASH limit for a meal`); if (n.satFat >= 5) nut.push(`${n.satFat} g saturated fat a serving is over the 5 g limit`); }""",
    """  if (n && !r.asIs && !product) { const cap = mealCap(); if (n.sodium > cap.na) nut.push(`${Math.round(n.sodium)} mg sodium a serving is over the ${cap.na} mg meal budget`); if (n.satFat > cap.sf) nut.push(`${n.satFat} g saturated fat a serving is over the ${cap.sf} g meal budget`); }""")

# ---------------------------------------------------------------- cooking standard: simple, proven technique for the failures the judges saw
rep("""- Give every cooking step its pan and size, heat level, time and a doneness cue (golden at the edges, a knife comes out clean, 165°F inside for chicken), and name the one make-or-break step.`;""",
    """- Give every cooking step its pan and size, heat level, time and a doneness cue (golden at the edges, a knife comes out clean, 165°F inside for chicken), and name the one make-or-break step.
- Keep it simple: snacks 2 to 3 ingredients, breakfasts 3 to 5, mains about 4 to 7 (salt, pepper, oil, water and a squeeze of lemon don't count), one cooking method and no sub-recipes unless it is a weekend batch. The shorter list wins a tie.
- Mixed sheet pans: cut sweet potato or potato ¾ inch and start it 8 to 10 minutes before chicken breast pieces; two people need two rimmed sheet pans to keep one layer; preheating counts in the minutes.
- Skillets and stir-fries: no more than about 4 cups of wet vegetables in a 12-inch pan; cook frozen peas or cauliflower rice separately, or after the seared food comes out, so nothing steams to mush.
- Frozen fish or meat: thaw it sealed in cold water first, or add about half again to the roasting time and season once the surface has thawed.
- Air fryer: about ½ lb of cut vegetables per layer in a 5 to 6 quart basket; cook in batches and count every batch in the total time.
- Batch food that is reheated: cut tubers and squash ¾ to 1 inch and stop when just tender; stir greens in at the end. Cooked food keeps 4 days in the fridge: freeze anything for day 5 or later and thaw it in the fridge the night before.
- Lentils stay whole (brown or green, simmered until just tender) or are blended smooth; never a half-collapsed, mushy texture.`;""")
rep("""    + ((settings().gear || []).length ? "" : "\\n- Name the equipment each dish needs (blender, food processor, oven-safe skillet) where it is first used.")""",
    """    + ((settings().gear || []).length ? ((settings().gear || []).includes("Oven") ? "" : "\\n- There is no oven: roast or bake in the air fryer in batches, or cook on the stove.") : "\\n- Name the equipment each dish needs (blender, food processor, oven-safe skillet) where it is first used.")
    + (wontEat("cumin").some(h => h.k === "both") ? "\\n- Cumin is a hard no: where a dish normally uses it, use coriander, smoked paprika, chili, oregano and garlic, and name the dish honestly (a tomato chicken curry, not a tikka masala)." : "")""")
rep("""they will shop for it: never reshape or fail a dish because an ingredient isn't in their pantry.")""",
    """they will shop for it: never reshape or fail a dish because an ingredient isn't in their pantry. Still build from what they have first, and keep what must be bought to one or two items, named in \\"notes\\".")""")

# a plating or serving step needs no doneness cue
rep("""    const si = stepList.findIndex(x => HEATW.test(x) && !DONE.test(x.replace(/until (?:it is |it's )?(?:done|cooked)\\b/g, " ")));""",
    """    const si = stepList.findIndex(x => HEATW.test(x) && !/^(?:\\d+[.)]\\s*)?(?:serve|plate|squeeze|spoon|scatter|top|garnish|divide|make-or-break)\\b/.test(x.trim()) && !DONE.test(x.replace(/until (?:it is |it's )?(?:done|cooked)\\b/g, " ")));""")

# ---------------------------------------------------------------- idea cards: judge a house rule against the whole idea (Ezekiel in "uses" lets "Avocado Toast" through)
rep("""const offRule = l => { const n = lineNote(l); return !!n && n.why.split(", ").some(w => !SWAPONLY.test(w)); };""",
    """const offRule = (l, whole) => { const n = lineNote(l, allow("sprouted") && /ezekiel|sprouted/i.test(String(whole || ""))); return !!n && n.why.split(", ").some(w => !SWAPONLY.test(w)); };""")
rep("""  if (ideaIssue(x, pan)) return false; if ([x.title, how, ...strs(x.uses)].some(l => l && offRule(l))) return false;""",
    """  if (ideaIssue(x, pan)) return false; const whole = [x.title, how, ...strs(x.uses)].join(" "); if ([x.title, how, ...strs(x.uses)].some(l => l && offRule(l, whole))) return false;""")

# ---------------------------------------------------------------- plates: ½ to 2 servings do the fitting
rep("""if (raw != null) serv = Math.min(1.5, Math.max(.5, raw));""", """if (raw != null) serv = Math.min(2, Math.max(.5, raw));""")

# ---------------------------------------------------------------- meal ideas: who it is for, the time window, the heart block, recent food, per-person plates,
# client checks with reasons (time, pantry, allergy in leftovers and labels, today's repeat, salt), one retry with the reasons
MEALIDEAS = r"""async function mealIdeas(meal, auto) {
  const t = TODAY(), items = pantryItems(); if (!meal) return; if (!sample) { if (!auto) toast("Claude isn't available in this view."); return; }
  UI.ideaTried = { ...(UI.ideaTried || {}), [t + meal]: true };
  const snack = meal === "snack", sk = SKOF[meal] || "s", eatNow = PEOPLE.filter(k => !entriesFor(t, k).some(e => e.meal === meal)), ppl = snack ? [UI.me] : eatNow.length ? eatNow : PEOPLE, one = ppl.length === 1 ? ppl[0] : null;
  const soon = items.filter(i => fresh(i).soon && levelOf(i) > 0 && !itemNo(i).some(h => h.k === "both")).map(i => i.name), labels = items.filter(i => levelOf(i) > 0).map(i => { const p = i.pid && S.products[i.pid], f = fresh(i), l = levelOf(i), tg = itemTags(i, true); return `${i.name}${packs(i) > 1 ? " ×" + packs(i) : ""}${i.qty ? " (" + i.qty + ")" : ""}${(x => x ? " (" + x + ")" : "")(leftText(i))} [${f.where}${l != null && l <= .2 ? ", nearly out" : ""}${tg.length ? "; " + tg.join("; ") : ""}]${(n => n ? ` (off the house rules: ${n.why}; don't use)` : "")(lineNote(i.name))}${p && p.nutrition ? ` label per ${p.servingSize || "serving"}: ${Math.round(p.nutrition.calories)} kcal, ${p.nutrition.protein} g protein, ${p.nutrition.fiber} g fiber, ${Math.round(p.nutrition.sodium)} mg sodium, ${p.nutrition.satFat} g saturated fat` : ""}`; }); if (!items.length) labels.push("(Nothing is listed in their kitchen yet. Ignore the instruction to use only listed items: suggest simple dishes from everyday whole foods that fit their rules, and leave \"uses\" empty.)");
  const per = ppl.map(k => { const day = sumN(entriesFor(t, k)), so = `eaten so far today: ${Math.round(day.calories)} kcal, ${Math.round(day.protein)} g protein, ${Math.round(day.sodium)} mg sodium`;
    if (snack) { const sb = snackBudget(k, t); return `${pname(k)}: about ${sb ? Math.max(100, Math.min(300, Math.round(sb / 10) * 10)) : 150} kcal for this snack (${so})`; }
    const M = mealGoals(k, sk, t); return `${pname(k)}: ${M.cal ? `about ${Math.round(Math.min(M.cal, Math.max(250, M.day - day.calories)) / 10) * 10} kcal, ${M.protein || Math.round(60 * M.share)} g protein${M.fiber ? ` and ${M.fiber} g fiber` : ""} for this ${meal}, its share of their ${M.day} kcal day (${so})` : `a normal ${meal}`}`; }).join("; ");
  const loNo = x => wontEat([x.title, ...((S.recipes[x.id] || {}).ingredients || [])].join(" ")), fr0 = leftovers(), fr = fr0.filter(x => !loNo(x).length), frBad = fr0.filter(x => loNo(x).length);
  const loLine = x => { const r = S.recipes[x.id], n = r ? (r.asIs ? r : fitOf(r)).nutrition : null, had = PEOPLE.filter(k => entriesFor(t, k).some(e => e.rid === x.id || (e.what || "").toLowerCase().includes(x.title.toLowerCase()))); return `${x.title} (about ${frac(x.left)} servings${n ? `; about ${Math.round(n.calories)} kcal and ${Math.round(n.sodium)} mg sodium a serving` : ""}${had.length ? `; ${had.map(pname).join(" and ")} already had it today` : ""})`; };
  const yest = (S.eaten[addDays(t, -1)]?.entries || []).filter(e => e.meal === meal).map(e => `${whoName(e.who)}: ${e.what}`).join("; ");
  const prev = ideasToday(meal), todays = ideaLog().filter(x => x.meal === meal && x.d === t).map(x => x.title);
  const seen = [...new Set([...(prev ? [...(prev.seen || []), ...(prev.ideas || []).map(x => x.title)] : []), ...todays])].slice(-30);
  const recent = [...new Set(ideaLog().filter(x => x.meal === meal && x.d && x.d !== t && x.d >= addDays(t, -3)).map(x => x.title))].filter(x => !seen.includes(x)).slice(0, 12);
  const T0 = timeText(meal, t, ppl), rec = recentText(ppl, t, 2), JS = ppl.map(k => `"${k}":string`).join(","), JN = ppl.map(k => `"${k}":number`).join(",");
  const base = `Suggest up to 3 different ${MEALPL[meal] || meal + "s"} for ${one ? `${pname(one)} alone${snack ? "" : ` (${pname(one === "chase" ? "partner" : "chase")} already ate)`}` : "this household"} to make right now from ONLY what is in their kitchen (listed below, with where each is kept), plus water, salt, pepper and olive or avocado oil. Do not use anything that is not listed. Make them genuinely different from each other: no two share their main ingredients or base (for example one quick, one hearty, one lighter), and when someone prefers savory food, at least one is savory. Realistic for today, within the house rules, and suited to what each person likes and will not eat. Keep them simple and wholesome: few ingredients, easy methods, foods they already like. If what is here only supports one or two sound dishes, return only those; never pad the list.\n\n${ctx({ noPantry: true })}\n\n${cookRules({ pantry: items.length > 0 })}\n\n${T0.text}\n${heartText(ppl, meal, t)}\n\nIf their targets can\'t be met from what is allowed here, say so in "why"; never use an off-rule item or stretch a dish to hit them.\nTargets for this ${meal}: ${per}.\n${fr.length ? "Leftovers in the fridge to use first: " + fr.map(loLine).join("; ") + ". One idea should be those leftovers, perhaps with something fresh alongside, unless whoever is eating already had it today.\n" : ""}${frBad.length ? `Never suggest these leftovers: ${frBad.map(x => `${x.title} (${nopeNote(loNo(x))})`).join("; ")}.\n` : ""}${soon.length ? "Use up first: " + soon.join(", ") + ".\n" : ""}${rec ? rec + "\n" : ""}${yest ? `Yesterday's ${meal}: ${yest} (suggest something else).\n` : ""}${PEOPLE.map(k => nopes(k).length ? `${pname(k)} said these did NOT sound good: ${nopes(k).slice(0, 14).map(x => x.t + (x.h ? " (" + x.h + ")" : "")).join("; ")}. Avoid these and dishes like them: work out what they have in common (for example sweet breakfasts-for-lunch, a texture, a main ingredient) and steer away from it.\n` : "").join("")}${savedIdeas().length ? `Ideas they liked enough to save for later: ${savedIdeas().slice(0, 8).map(x => x.title).join("; ")}. More in that spirit is welcome, but do not repeat them.\n` : ""}${seen.length ? `Already suggested today and turned down: ${seen.join("; ")}. Suggest genuinely different dishes: not these, and not small variations of them (change the main ingredient or the way it is cooked).\n` : ""}${recent.length ? `Suggested for ${meal} on the last few days: ${recent.join("; ")}. Prefer something different from these as well.\n` : ""}\nIn the kitchen:\n${labels.join("\n")}\n\nWhere a label is given, use its figures for the amount in the dish. Reply with only JSON: {"ideas":[{"title":string (at most 7 words),"how":string (one to three short sentences, at most 240 characters: what goes in, with amounts for one standard portion, and how it's made),"minutes":number (total, from starting to eating),"uses":[string] (pantry items it uses, named exactly as listed),"portions":{${JS}} (each person's plate in plain words, such as "1 bowl" or "2/3 bowl plus 1 oz almonds", sized to their targets above; extra energy from olive oil, nuts, avocado or starch, never salt),"kcal":{${JN}} (calories of each person's plate),"why":string (a few words: what makes it a good pick now, such as "uses up the spinach" or "high in protein"),"base":string (the proven, widely cooked dish it follows, such as "stovetop oatmeal"),"keyStep":string (its make-or-break step, a few words, such as "simmer 5 minutes, stirring"),"needs":string|null (only a flavour or garnish that is not listed, such as "1 lemon"; anything that binds, sets or raises the dish (egg, flax, flour, baking powder, cheese) must already be in the kitchen, and if it isn't, choose a different dish; otherwise null),"calories":number,"protein":number,"fiber":number,"sodium":number,"satFat":number (for one standard portion as described in "how")}]}`;
  const capNa = Math.min(...ppl.map(k => heartBudget(k, sk, t).na)), prodOf = x => strs(x.uses).map(u => items.find(i => i.name.toLowerCase() === String(u).toLowerCase())).filter(i => i && i.pid && S.products[i.pid]).map(i => strs(S.products[i.pid].ingredients).join(" ")).join(" ");
  let out = null, last = null, note = "", seenAll = seen, block = [], isRepeat = () => false, good = [], soft = [], why = [];
  const check = (x, n) => { const all = [x.title, x.how, ...strs(x.uses)].join(" "), low = all.toLowerCase().replace(/\b(?:chicken|turkey|beef) (?:broth|stock|bone broth)\b/g, " ");
    if (isRepeat(x.title)) return { t: "it repeats one already suggested", hard: 1 };
    const no = wontEat(all + " " + prodOf(x), one || undefined); if (no.length) return { t: nopeNote(no), hard: 1 };
    const lb = frBad.find(l => sameDish(l.title, String(x.title).replace(/^\s*left ?overs?:?\s*/i, "")) || low.includes(l.title.toLowerCase())); if (lb) return { t: `the leftover ${lb.title} is out (${nopeNote(loNo(lb))})`, hard: 1 };
    if (!ideaSound(x)) return { t: "it wouldn't cook from what's here, or breaks the house rules", hard: 1 };
    const miss = strs(x.uses).filter(u => !onHand(u, fr)); if (miss.length) return { t: `${miss.join(", ")} ${miss.length === 1 ? "isn't" : "aren't"} in the kitchen`, hard: 1 };
    const m = num(x.minutes); if (m && T0.set && m > T0.mins + 5) return { t: `it takes ${m} minutes and there are about ${T0.mins}`, note: `takes ${m} min, longer than the usual ${T0.mins}` };
    if (sk === "l" || sk === "d") { const pw = [...new Set(low.match(MEATW) || [])].find(w => ppl.every(k => new RegExp("\\b" + w + "\\b").test(recentWords(k, t, 0)))); if (pw) return { t: `${one ? pname(one) : "both"} already had ${pw} today`, note: `${pw} again today` }; }
    if (capNa > 0 && n.sodium > capNa * 1.35) return { t: `about ${Math.round(n.sodium)} mg sodium a portion is well over the ${capNa} mg left for this meal`, note: `saltier than the ${capNa} mg left for this meal` };
    return null; };
  for (let pass = 0; pass < 2; pass++) {
    out = await callClaude("ideas", pass ? `Asking again for ${meal}` : `Looking in the kitchen for ${meal}`, base + note, { quiet: !!auto });
    /* another phone may have made a set while this one was asking: fold it in rather than writing over it */
    const cur = ideasToday(meal), moved = cur && (!prev || cur.at !== prev.at); if (auto && moved && cur.ideas && cur.ideas.length && !cur.cleared) return;
    seenAll = [...new Set([...seen, ...(moved ? [...(cur.seen || []), ...(cur.ideas || []).map(x => x.title)] : [])])].slice(-36);
    block = [...seenAll, ...ideaLog().filter(x => x.meal === meal && x.d === addDays(t, -1)).map(x => x.title), ...PEOPLE.flatMap(k => nopes(k).map(x => x.t))]; isRepeat = title => block.some(b => sameDish(b, title));
    const g = [], so = [], w = []; if (out) last = out;
    (out && Array.isArray(out.ideas) ? out.ideas : []).forEach(x => { if (!x || !x.title) return; const n = normN(x); if (!n) return; const r = check(x, n); if (!r) g.push({ x, n }); else { w.push(`"${clip(String(x.title), 50)}": ${r.t}`); if (!r.hard) so.push({ x, n, note: r.note || "" }); } });
    if (out && Array.isArray(out.ideas) && out.ideas.length) { good = g; soft = so.length ? so : soft; why = w; }
    if (good.length || auto || !out || !Array.isArray(out.ideas) || !out.ideas.length) break;
    note = `\n\nThe app turned down every idea in your last reply: ${why.slice(0, 6).join("; ")}. Suggest new ideas that avoid those problems.`;
  }
  /* no two cards are the same breakfast twice: an idea sharing 3 or more kitchen items with an earlier one is dropped */
  const div = []; good.forEach(o => { const u = strs(o.x.uses).map(v => v.toLowerCase()); if (!div.some(p => strs(p.x.uses).filter(v => u.includes(v.toLowerCase())).length >= 3)) div.push(o); });
  const pickd = div.length ? div.slice(0, 3) : soft.slice(0, 2), back = last && Array.isArray(last.ideas) ? last.ideas.filter(x => x && x.title && isRepeat(x.title)).length : 0;
  const porOf = x => { const p = x.portions, kc = x.kcal && typeof x.kcal === "object" ? x.kcal : {}, o = {}; ppl.forEach(k => { const v = p && typeof p === "object" ? p[k] : null, c = Math.round(num(kc[k]) || 0); if (v || (c > 0 && c < 4000)) o[k] = { s: v ? clipS(String(v), 60) : "", c: c > 0 && c < 4000 ? c : null }; }); return Object.keys(o).length ? o : typeof p === "string" && p.trim() ? { all: { s: clipS(p, 120), c: null } } : null; };
  const ideas = pickd.map(({ x, n, note: nt }) => { const por = porOf(x), salt = !nt && capNa > 0 && n.sodium > capNa ? `lighter on salt would suit: about ${capNa} mg is left for this meal` : "", uses = [...new Set(strs(x.uses).map(u => (items.find(i => i.name.toLowerCase() === u.toLowerCase()) || items.find(i => covers(i, u)) || {}).name).filter(Boolean))];
    return { title: String(x.title).slice(0, 80), how: clipS(x.how, 320), minutes: num(x.minutes), why: String(x.why || "").slice(0, 80), ...baseOf(x), uses, n, ...(por ? { por } : {}), ...(nt || salt ? { note: nt || salt } : {}) }; });
  if (ideas.length) { put("household", "ideas_" + meal, { d: t, meal, ideas, seen: seenAll, at: new Date().toISOString() }); put("household", "ideas_log", { list: packIdeas([...ideas.map(x => ({ ...x, meal, d: t })), ...ideaLog().filter(y => !ideas.some(x => x.title === y.title))]) }); } else if (!auto && last) toast(back ? "Only the same ideas came back. Try again." : why.length ? `Nothing that came back fit (${why[0].replace(/^"[^"]*": /, "")}). Try again.` : "No ideas came back. Try again.");
}
/* each person's plate on an idea card, in one quiet line */
const porText = x => x && x.por ? Object.entries(x.por).map(([k, v]) => `${k === "all" ? "" : pname(k) + " "}${v.s || ""}${v.c ? ` (~${v.c} kcal)` : ""}`.trim()).filter(Boolean).join(" · ") : "";
/* the afternoon snack is due when the person's usual snack time (from their schedule) is within 45 minutes and none is logged yet */
const snackDue = () => { const at = hmOf(mealWin(UI.me, "snack").at), now = new Date(), m = now.getHours() * 60 + now.getMinutes(); return at != null && m >= at - 45 && m <= at + 45 && !entriesFor(TODAY(), UI.me).some(e => e.meal === "snack"); };
"""
between("async function mealIdeas(meal, auto) {", "/* which meal the ideas are for", MEALIDEAS)

rep("""const ideaMeal = () => { const due = mealDue(),""", """const ideaMeal = () => { if (snackDue()) return "snack"; const due = mealDue(),""")
rep("""const cardMeal = el => { const m = el && el.dataset && el.dataset.meal; return ["breakfast", "lunch", "dinner"].includes(m) ? m : ideaMeal(); };""",
    """const cardMeal = el => { const m = el && el.dataset && el.dataset.meal; return ["breakfast", "lunch", "dinner", "snack"].includes(m) ? m : ideaMeal(); };""")
# a snack card is eaten, not planned or written out
rep("""const ideaBtns = (x, attrs, inSaved) => `${ideaBase(x)}<div class="row"><button class="btn sm pri" data-act="ideacook" ${attrs}>${recipeOfIdea(x) ? "Open the recipe" : "Cook this"}</button><button class="btn sm" data-act="ideaate" ${attrs}>I ate this</button><button class="btn sm quiet" data-act="ideaplan" ${attrs}>Plan it</button></div>""",
    """const ideaBtns = (x, attrs, inSaved) => `${ideaBase(x)}<div class="row">${/data-meal="snack"/.test(attrs) || x.meal === "snack" ? `<button class="btn sm pri" data-act="ideaate" ${attrs}>I ate this</button>` : `<button class="btn sm pri" data-act="ideacook" ${attrs}>${recipeOfIdea(x) ? "Open the recipe" : "Cook this"}</button><button class="btn sm" data-act="ideaate" ${attrs}>I ate this</button><button class="btn sm quiet" data-act="ideaplan" ${attrs}>Plan it</button>`}</div>""")
rep("""const prevE = clone(S.eaten[t]), prevP = clone(S.plans[w0]), planned = !slotOf(t, SKOF[meal], UI.me);""",
    """const prevE = clone(S.eaten[t]), prevP = clone(S.plans[w0]), planned = !!SKOF[meal] && !slotOf(t, SKOF[meal], UI.me);""")
# the Today card: snack heading, each person's plate, one quiet line when a budget or the clock decided something, and "tune these"
rep("""  const s = slotOf(t, SKOF[meal], UI.me);
  if (!m && !busy) return""", """  const s = SKOF[meal] ? slotOf(t, SKOF[meal], UI.me) : null;
  if (!m && !busy) return""")
rep("""<h3>${meal === "breakfast" ? "Good morning" : meal === "lunch" ? "Lunch ideas" : "Dinner ideas"}</h3>""",
    """<h3>${meal === "breakfast" ? "Good morning" : meal === "lunch" ? "Lunch ideas" : meal === "snack" ? "Snack ideas" : "Dinner ideas"}</h3>""")
rep("""<span class="small muted num">${[x.minutes ? x.minutes + " min" : "", `~${Math.round(x.n.calories)} kcal`, `${Math.round(x.n.protein)} g protein`, x.why].filter(Boolean).map(esc).join(" · ")}</span>${ideaBtns(x, `data-i="${i}" data-meal="${meal}"`)}</div>`).join("")}</div>`""",
    """<span class="small muted num">${[x.minutes ? x.minutes + " min" : "", `~${Math.round(x.n.calories)} kcal`, `${Math.round(x.n.protein)} g protein`, x.why].filter(Boolean).map(esc).join(" · ")}</span>${porText(x) ? `<span class="small iplate num">${esc(porText(x))}</span>` : ""}${x.note ? `<span class="small inote">${esc(x.note)}</span>` : ""}${ideaBtns(x, `data-i="${i}" data-meal="${meal}"`)}</div>`).join("")}</div>${tuneHTML(meal)}`""")

TUNE = r"""/* "tune these >": quick reasons (and a sentence) become lasting household rules, then the same meal is asked again */
function tuneHTML(meal) { if (!sample) return ""; if (UI.tune !== meal) return `<p class="idealine"><button class="link quietlink" data-act="tuneopen" data-meal="${meal}">tune these &gt;</button></p>`; const sel = UI.tuneSel || [];
  return `<div class="tunebox"><span class="small muted">What's off? It becomes a lasting rule for every suggestion (edit them in Us).</span><div class="row">${TUNEQ.map(([k, l]) => `<button class="chip" aria-pressed="${sel.includes(k)}" data-act="tunechip" data-v="${k}">${esc(l)}</button>`).join("")}</div><input type="text" id="tune-text" data-draft="tune-text" maxlength="160" value="${esc(UI.drafts["tune-text"] || "")}" placeholder="or say it: no eggs at dinner, more crunch…" aria-label="What to change"><div class="row"><button class="btn sm pri" data-act="tunego" data-meal="${meal}">Tune and ask again</button><button class="btn sm quiet" data-act="tuneopen" data-meal="${meal}">Cancel</button></div></div>`; }
async function tuneGo(meal) { if (!ready("household")) return toast(WAIT); const sel = UI.tuneSel || [], said = String(UI.drafts["tune-text"] || "").trim().slice(0, 160), M = meal[0].toUpperCase() + meal.slice(1);
  const add = [...TUNEQ.filter(([k]) => sel.includes(k)).map(([, , r]) => `${M}: ${r}`), ...(said ? [said[0].toUpperCase() + said.slice(1)] : [])]; if (!add.length) return toast("Tap a reason or say what's off.");
  const cur = tuneRules(), rules = [...cur.filter(r => !add.some(a => a.toLowerCase() === r.toLowerCase())), ...add].slice(-24); put("household", "tuning", { rules, at: new Date().toISOString() });
  UI.tune = null; UI.tuneSel = []; UI.drafts["tune-text"] = ""; toast(`Saved ${add.length === 1 ? "a rule" : add.length + " rules"}. Asking again.`); return mealIdeas(meal, false); }
"""
rep("/* After a meal is logged: what, if anything, would sensibly round it out for each person.", TUNE + "/* After a meal is logged: what, if anything, would sensibly round it out for each person.")
rep("""  morningagain: el => mealIdeas(cardMeal(el), false),""",
    """  morningagain: el => mealIdeas(cardMeal(el), false),
  tuneopen: el => { UI.tune = UI.tune === el.dataset.meal ? null : el.dataset.meal; UI.tuneSel = []; },
  tunechip: el => { const v = el.dataset.v, s0 = UI.tuneSel || []; UI.tuneSel = s0.includes(v) ? s0.filter(x => x !== v) : [...s0, v]; },
  tunego: el => tuneGo(el.dataset.meal),""")

# ---------------------------------------------------------------- cook this: their own recipe when the idea is one of theirs; plates sized per person; the heart block
rep("""  let id = recipeOfIdea(x), moved = false, note = "";
  if (!id) {""", """  let id = recipeOfIdea(x), moved = false, note = "";
  if (!id) { const tw = savedTwin(x); if (tw) { id = tw; toast(`That's your own ${clip(S.recipes[tw].title, 50)}, so here it is.`); } }
  if (!id) {""")
rep("""Keep the same dish and the same main ingredients; only add what is needed to make it work (seasoning, oil, water${pan ? ", from what is in their kitchen" : ", or the binder or leavening the proven version needs, named clearly"}).""",
    """Keep the same dish and its main ingredients; add what is needed to make it work (seasoning, oil, water${pan ? ", from what is in their kitchen" : ", or the binder or leavening the proven version needs, named clearly"}). If the plate lacks an intact starch or a leafy green, or a person's share falls short of their meal size, complete it from the kitchen with one simple side (potatoes on the same pan, a spinach or cucumber salad) rather than more of the salted dish. Their plates for this ${meal}: ${PEOPLE.map(k => `${pname(k)} about ${mealBudget(k, SKOF[meal] || "d", day || TODAY()) || "?"} kcal`).join(", ")}; give each person's share in "portions" (such as "Chase 2½ servings, Kami 1¾"), never equal shares when their sizes differ.""")
rep("""\\n${ctx()}\\n\\n${cookRules({ pantry: pan, needs: x.needs })}\\nReply with only JSON: {"type":"recipe","recipe":${RSHAPE}}`);""",
    """\\n${ctx()}\\n\\n${cookRules({ pantry: pan, needs: x.needs })}\\n\\n${heartText("both", meal, day || TODAY())}\\n${recentText(PEOPLE, day || TODAY(), 1)}\\n${(day || TODAY()) === TODAY() ? timeText(meal, TODAY()).text + "\\n" : ""}Reply with only JSON: {"type":"recipe","recipe":${RSHAPEP}}`);""")
rep("""    let r = out && out.recipe ? normRecipe(out.recipe) : null; if (!r || !r.ingredients.length || !r.steps.length) { if (out) toast("Couldn't write that recipe out. Try again."); return; }""",
    """    let r = out && out.recipe ? normRecipe(out.recipe) : null; if (!r || !r.ingredients.length || !r.steps.length) { if (out) toast("Couldn't write that recipe out. Try again."); return; }
    const plates = out.recipe.portions ? clipS(String(out.recipe.portions), 200) : "";""")
rep("""    id = uid(); put("recipes", id, { ...r, servings: r.servings || 2, servingsAsk: undefined, origin: "built", candidate: true, fromIdea: x.title, ideaOn: TODAY(), nutrition:""",
    """    id = uid(); put("recipes", id, { ...r, servings: r.servings || 2, servingsAsk: undefined, origin: "built", candidate: true, fromIdea: x.title, ideaOn: TODAY(), ...(plates ? { portions: plates, notes: [r.notes, "Plates: " + plates].filter(Boolean).join(" ") } : {}), nutrition:""")
rep("""const FACTS = '"kind":string""", """const RSHAPEP = RSHAPE.replace(/}$/, ',"portions":string (one short line plating it for each person by name, sized to their meal targets, such as "Chase 1½ servings + ½ avocado, Kami 1")}');
const FACTS = '"kind":string""")

# ---------------------------------------------------------------- round it out: the clock, the heart budget left in that meal, pantry first, variety
rep("""  const kitchen = pantryItems().map(i => { const pr = i.pid && S.products[i.pid]; return i.name + (pr && pr.nutrition ? ` (label per ${pr.servingSize || "serving"}: ${Math.round(pr.nutrition.calories)} kcal, ${pr.nutrition.protein} g protein, ${pr.nutrition.fiber} g fiber)` : ""); });""",
    """  const kitchen = pantryItems().filter(i => levelOf(i) > 0).map(i => { const pr = i.pid && S.products[i.pid], tg = itemTags(i); return i.name + (tg.length ? ` [${tg.join("; ")}]` : "") + (pr && pr.nutrition ? ` (label per ${pr.servingSize || "serving"}: ${Math.round(pr.nutrition.calories)} kcal, ${pr.nutrition.protein} g protein, ${pr.nutrition.fiber} g fiber)` : ""); });
  const now = new Date(), often = p => { const c = {}; for (let i = 0; i < 5; i++) entriesFor(addDays(t, -i), p).forEach(e => { const w = String(e.what || "").toLowerCase().replace(/\\s*\\(.*\\)\\s*$/, "").trim(); if (w) c[w] = (c[w] || 0) + 1; }); return Object.entries(c).filter(([, n]) => n >= 3).map(([w]) => w); };
  const ctxLine = who.map(p => { const hb = heartBudget(p, sk, "std"), mh = sumN(entriesFor(t, p).filter(e => e.meal === meal)), w = mealWin(p, meal, t), at = hmOf(w.at), mins = now.getHours() * 60 + now.getMinutes(), away = w.packed || (at != null && mins > at + 60), nt = dayNotes(p, t), of = often(p);
    return `${pname(p)}: what is added to this ${meal} has about ${Math.max(0, Math.round((hb.stdNa - mh.sodium) / 10) * 10)} mg sodium and ${Math.max(0, Math.round((hb.stdSf - mh.satFat) * 10) / 10)} g saturated fat left in its share${away ? `; ${at != null && mins > at + 60 ? `they ate it at about ${w.at}, over an hour ago` : "they are away from home"}, so suggest only portable, no-cook things (fruit, nuts) or nothing` : ""}${nt.length ? `; today: ${nt.join("; ")}` : ""}${of.length ? `; they had these 3 or more times in the last 5 days, so suggest something else: ${of.slice(0, 5).join(", ")}` : ""}.`; }).join("\\n");""")
rep("""For each, say whether the meal is fine as it is, and if it leaves a real gap in protein or fiber, suggest up to two small things to have WITH it.""",
    """For each, say whether the meal is fine as it is, and if it leaves a real gap in protein, fiber, or a food still missing today (nuts, fruit, greens, legumes), suggest up to two small things to have WITH it.""")
rep("""If nothing sensible fits, suggest nothing. Lean first on what that person often eats and says they like, then on what is in the kitchen. Give an exact amount.\\n\\n${ctx()}\\n\\nAnything you suggest that needs cooking follows this:\\n${cookRules()}\\n\\n${lines.join("\\n")}\\n\\nIn the kitchen:""",
    """If nothing sensible fits, suggest nothing. Use what is in the kitchen (listed below), leaning on what that person likes; use-soon produce first; when saturated fat is tight, egg whites or 1 egg plus whites rather than 2 or more whole eggs, and nuts, chia or berries over more eggs. Give an exact amount.\\n\\n${ctx()}\\n\\nAnything you suggest that needs cooking follows this:\\n${cookRules({ pantry: pantryItems().length > 0 })}\\n\\nIt is ${hhmm(now)} on ${dayName(t, true)}.\\n${lines.join("\\n")}\\n${ctxLine}\\n${heartText(who, meal, t).split("\\n").filter(l => /^Not eaten yet|^Fish is a hard no/.test(l)).join("\\n")}\\n\\nIn the kitchen:""")
rep("""inKitchen: !!(a && a.inKitchen), n: normN(a) })).filter(a => a.what && a.n && !wontEat(a.what, x.who).length).slice(0, 2) })) : null;""",
    """inKitchen: onHand(plainName(String(a && a.what || "")) || String(a && a.what || "")), n: normN(a) })).filter(a => a.what && a.n && !wontEat(a.what, x.who).length).slice(0, 2) })) : null;""")

# ---------------------------------------------------------------- the planner: leftovers that exist and are safe, saved recipes sized per person, the week's
# days and heart framework, looser portion fitting, time, repeats and salt checked client-side
rep("""function guardKcal(v, sk, date, people) { let n = 0; people.forEach(p => { const b = mealBudget(p, sk, date), c = v.kc && v.kc[p] > 0 ? v.kc[p] : v.n && v.n.calories > 0 ? v.n.calories : null; if (!b || !c || c <= b * 1.1) return;""",
    """function guardKcal(v, sk, date, people) { let n = 0; people.forEach(p => { const b = mealBudget(p, sk, date), c = v.kc && v.kc[p] > 0 ? v.kc[p] : v.n && v.n.calories > 0 ? v.n.calories : null; if (!b || !c || c <= b * 1.25) return;""")
rep("""    const no = lo ? [] : wontEat([title, rid ? "" : m.idea, ...(rid ? (S.recipes[rid].ingredients || []) : strs(m.uses))].join(" "), one || undefined);
    if (no.length) return bad(nopeNote(no));""",
    """    const src = lo ? findLo(title) : null, no = lo ? (src ? wontEat([src.title, ...src.ing].join(" "), one || undefined) : []) : wontEat([title, rid ? "" : m.idea, ...(rid ? (S.recipes[rid].ingredients || []) : strs(m.uses))].join(" "), one || undefined);
    if (no.length) return bad(nopeNote(no));
    if (src && src.left != null) { const need = one ? 1 : PEOPLE.length; if (src.left < need) return bad(`only ${frac(Math.max(0, src.left)) || "0"} serving${src.left === 1 ? "" : "s"} of ${src.title} would be left by then`); src.left -= need; }
    const win = Math.min(...(one ? [one] : PEOPLE).map(p => mealWin(p, map[k], day.date).mins)), mins = rid ? num(S.recipes[rid].timeMinutes) : num(m.minutes);
    if (!lo && mins && (one ? [one] : PEOPLE).some(schedSet) && mins > win + 10) return bad(`it takes about ${mins} minutes and ${dayName(day.date, true)} ${map[k]} has about ${win}`);
    const mainP = lo ? null : ((rid ? S.recipes[rid].title : title + " " + (m.idea || "")).toLowerCase().match(/\\b(chicken|turkey|beef|pork|lamb|salmon|shrimp|eggs?)\\b/) || [])[1];
    if (k === "b" && mainP && /^eggs?$/.test(mainP) && eggB >= 4) return bad("eggs at breakfast on more than 4 days");
    if (k === "d" && mainP && /chicken|turkey/.test(mainP) && poulD >= 3) return bad("a fourth chicken or turkey dinner this week");""")
rep("""    const val = rid ? { rid } : { ...(Object.keys(kc).length ? { kc } : {}), ...(nn ? { n: nn } : {}), title, idea: String(m.idea || "").slice(0, 200), because: String(m.because || "").slice(0, 120), ...baseOf(m), portions: String(m.portions || "").slice(0, 200), uses:""",
    """    if (!rid && !lo && nn && nn.calories > 0) { const hot = (one ? [one] : PEOPLE).find(p => kc[p] > 0 && nn.sodium * kc[p] / nn.calories > heartBudget(p, k, "std").na * 1.4); if (hot) return bad(`${pname(hot)}'s plate would carry about ${Math.round(nn.sodium * kc[hot] / nn.calories)} mg sodium against about ${heartBudget(hot, k, "std").na} mg for the meal; grow the plate with oil, nuts or starch instead`); }
    if (k === "b" && mainP && /^eggs?$/.test(mainP)) eggB++; if (k === "d" && mainP && /chicken|turkey/.test(mainP)) poulD++;
    const val = rid ? { rid, ...(Object.keys(kc).length ? { kc } : {}), ...(m.portions ? { portions: clipS(String(m.portions), 200) } : {}) } : { ...(Object.keys(kc).length ? { kc } : {}), ...(nn ? { n: nn } : {}), title, idea: String(m.idea || "").slice(0, 200), because: String(m.because || "").slice(0, 120), ...baseOf(m), portions: clipS(String(m.portions || ""), 200), uses:""")
rep("""    d.slots[one ? key + "@" + one : key] = val; if (k === "d" && !lo) dinners.push({ t: title, rid, key }); }); });
  return fix;""",
    """    d.slots[one ? key + "@" + one : key] = val; if (k === "d" && !lo) { dinners.push({ t: title, rid, key }); const r0 = rid && S.recipes[rid], sv = rid ? (r0.servings || 0) - (neededServ(rid, r0.asIs ? r0 : fitOf(r0)) || PEOPLE.length) : num(m.servings) > 0 ? num(m.servings) - (one ? 1 : PEOPLE.length) : null; pool.push({ title, left: sv, ing: rid ? (r0.ingredients || []) : [...strs(m.uses), String(m.idea || "")] }); } }); });
  return fix;""")
rep("""  const map = { b: "breakfast", l: "lunch", d: "dinner" }, fix = { redo: [], trimmed: 0 }, isLo = t => /\\bleft[- ]?overs?\\b/i.test(t || "");""",
    """  const map = { b: "breakfast", l: "lunch", d: "dinner" }, fix = { redo: [], trimmed: 0 }, isLo = t => /\\bleft[- ]?overs?\\b/i.test(t || "");
  /* what each leftover can still give: the fridge, then the dinners placed in this plan; a "Leftover X" takes a serving per person */
  const pool = leftovers().map(x => ({ title: x.title, left: x.left, ing: (S.recipes[x.id] || {}).ingredients || [] }));
  const findLo = t0 => { const t = String(t0).replace(/^\\s*left[- ]?overs?:?\\s*(?:of\\s+)?/i, "").trim().toLowerCase(); return pool.find(p => sameDish(p.title, t) || (t.length > 3 && (p.title.toLowerCase().includes(t) || t.includes(p.title.toLowerCase())))) || null; };
  const wkT = Object.entries(d.slots || {}).filter(([key, x]) => x && dates.includes(key.split("_")[0])).map(([key, x]) => [(key.split("_")[1] || "")[0], String(slotTitle(x) || "").toLowerCase()]);
  let eggB = wkT.filter(([k, t]) => k === "b" && /\\beggs?\\b/.test(t)).length, poulD = wkT.filter(([k, t]) => k === "d" && !isLo(t) && /\\b(chicken|turkey)\\b/.test(t)).length;""")
rep("""  (Array.isArray(days) ? days : []).forEach(day => { if (!day || !dates.includes(day.date)) return; SLOTS.forEach(([k]) => {""",
    """  (Array.isArray(days) ? [...days].sort((a, b) => String(a && a.date).localeCompare(String(b && b.date))) : []).forEach(day => { if (!day || !dates.includes(day.date)) return; SLOTS.forEach(([k]) => {""")
rep("""    if (rid) { const over = (one ? [one] : PEOPLE).find(p => { const b = mealBudget(p, k, day.date), c = recipeKcal(rid, p, k); return b && c && c > b * 1.1; }); if (over) return bad(`it is too big for ${pname(over)}'s ${map[k]}`); }""",
    """    if (rid) { const over = (one ? [one] : PEOPLE).find(p => { const b = mealBudget(p, k, day.date), c = recipeKcal(rid, p, k); return b && c && c > b * 1.25; }); if (over) return bad(`it is too big for ${pname(over)}'s ${map[k]}`); }""")
# a saved recipe planned with a plate size shows that plate (Chase 1½ servings is 1½ servings on the plan)
rep("""  const pl = plate({ ...r, id: rid }, k, false, sk), t = pl.tot, n = {}; NUT.forEach(([f]) => n[f] = Math.round(t[f]));""",
    """  if (s && s.kc && s.kc[k] > 0 && r.nutrition.calories > 0) { const sv = Math.min(2.5, Math.max(.5, Math.round(s.kc[k] / r.nutrition.calories * 4) / 4)), n = {}; NUT.forEach(([f]) => n[f] = Math.round((Number(r.nutrition[f]) || 0) * sv)); return { n, serv: sv, est: true, desc: `${frac(sv)} serving${sv === 1 ? "" : "s"}` }; }
  const pl = plate({ ...r, id: rid }, k, false, sk), t = pl.tot, n = {}; NUT.forEach(([f]) => n[f] = Math.round(t[f]));""")
# the cookbook the planner reads: a recipe with a hard no in it is marked, never scheduled
rep("""fitsOurRules: fits(r) || !!r.fit, ourException: !!r.asIs,""",
    """...(nb => nb.length ? { fitsOurRules: false, hardNo: nopeNote(nb) + ": never schedule it" } : { fitsOurRules: fits(r) || !!r.fit })(wontEat([r.title, ...(r.ingredients || [])].join(" ")).filter(h => h.k === "both")), ourException: !!r.asIs,""")
rep(""", fridge = leftovers();""", """, fridge = leftovers().filter(x => !wontEat([x.title, ...((S.recipes[x.id] || {}).ingredients || [])].join(" ")).length);""")
rep("""Plan ONLY these meals, and no others: ${Object.entries(openBy).map(([dt, l]) => `${dt}: ${l.join(", ")}`).join("; ")}.\\n\\n${ctx()}\\n\\n${cookRules()}\\n\\nLeftovers:""",
    """Plan ONLY these meals, and no others: ${Object.entries(openBy).map(([dt, l]) => `${dayName(dt, true)} ${dt}: ${l.join(", ")}`).join("; ")}.\\n\\n${ctx()}\\n\\n${cookRules()}\\n\\n${weekText(dates.filter(dt => dt >= TODAY()))}\\n${recentText(PEOPLE, TODAY(), 4)}\\n\\nLeftovers:""")
rep("""Size each person's portion to land within 10% of their figure for that meal and never more than 10% over it. If a dish cannot be portioned to fit, choose a different dish.""",
    """Portions do the fitting: plate each person ½ to 2 servings so they land near their own figure for that meal (the day total is the firm line); only if a dish cannot be portioned to fit, choose a different dish.""")
rep(""""uses":[string],"portions":string,"kcal":{"chase":number,"partner":number},"nutrition\"""",
    """"uses":[string],"portions":string,"minutes":number,"servings":number|null,"kcal":{"chase":number,"partner":number},"nutrition\"""", 2)
rep(""""because" is a few words tying a new idea to their taste, such as "like your tomato soup", or "" for a saved recipe or a leftover.`;""",
    """"because" is a few words tying a new idea to their taste, such as "like your tomato soup", or "" for a saved recipe or a leftover. "minutes" is the honest total time from starting to eating. "servings" is how many portions one batch of a new dinner makes, so a "Leftover" meal only takes servings that are really there; null otherwise.`;""")
rep("""was taken out because ${x.why}.`).join("\\n")}\\n\\n${ctx()}\\n\\n${cookRules()}\\n\\nAlready planned this week""",
    """was taken out because ${x.why}.`).join("\\n")}\\n\\n${ctx()}\\n\\n${cookRules()}\\n\\n${weekText(dates.filter(dt => dt >= TODAY()))}\\n\\nAlready planned this week""")
rep("""Size each person's portion to land within 10% of their figure for that meal and never more than 10% over it.\\n\\nRules:""",
    """Portions of ½ to 2 servings do the fitting: land each person near their figure; the day total is the firm line.\\n\\nRules:""")

# ---------------------------------------------------------------- one meal swapped on the plan: tonight from what they have, a real change, the heart block, one retry with the reason
SLOT = r'''async function slotRegen(change) {
  const p = UI.pick; if (!p) return; if (!sample) return toast("Claude isn't available in this view."); const [date, k] = p.key.split("_"), who = p.who, s = slotOf(date, k, who); if (!s) return;
  const name = SLOTS.find(x => x[0] === k)[1].toLowerCase(), title = slotTitle(s) || "", r = s.rid && S.recipes[s.rid], desc = r ? `${r.title}: ${r.ingredients.slice(0, 14).join("; ")}` : `${title}${s.idea ? " (" + s.idea + ")" : ""}`;
  const others = weekDates(monday(date)).flatMap(dt => SLOTS.map(([kk]) => dt === date && kk === k ? null : slotTitle(slotOf(dt, kk, UI.me)))).filter(Boolean), people = who === "both" ? PEOPLE : [who];
  const soonDay = date <= addDays(TODAY(), 1), mains = [...new Set(recentWords(UI.me, date, 5).match(/\b(chicken|turkey|beef|pork|shrimp|salmon|eggs?|lentils?|chickpeas?|beans?)\b/g) || [])];
  const pr = `Plan ONE ${name} for ${dayName(date, true)} ${date} for this household.\n\n${ctx()}\n\n${cookRules(soonDay ? { pantry: pantryItems().length > 0 } : {})}\n${soonDay ? `Cook only from what they have now (the pantry above); "needs" is null.\n` : ""}\n${date === TODAY() ? timeText(name, date, people).text + "\n" : ""}${heartText(people, name, date)}\n${recentText(people, date, 4)}${mains.length ? ` Main proteins in the last 5 days: ${mains.join(", ")}.` : ""}\nLeftovers in the fridge: ${(fr => fr.length ? fr.map(x => `${x.title} (about ${frac(x.left)} servings, cooked ${x.cooked})`).join("; ") : "none")(leftovers().filter(x => !wontEat([x.title, ...((S.recipes[x.id] || {}).ingredients || [])].join(" ")).length))}.\n\nCalorie guardrail for this ${name}: ${people.filter(x => mealBudget(x, k)).map(x => `${pname(x)} about ${mealBudget(x, k)} kcal`).join("; ") || "none set"}. Portions of ½ to 2 servings do the fitting: land each person near it.\n\nPlanned now: ${desc}.\n${change ? `They want it changed like this: "${change}". Keep it recognisably the same meal and apply exactly that change; adjust portions so it still fits the guardrail.` : "They want something different. Do not suggest this dish again or a close variation of it: change the main protein AND the cuisine or the kind of dish (not another bowl with the same spices)."}\nAlready planned this week, so do not repeat: ${others.join("; ") || "nothing"}.\n\nReply with only JSON: {"title":string,"idea":string (one short line describing the dish; for a batter, patty, fritter, crust or bake it names what binds or raises it (such as "bound with egg and oats")),"base":string (the proven dish it follows, a few words),"keyStep":string (its make-or-break step, a few words),"needs":string|null (only when ONE thing they don't have is essential, such as "1 egg"),"portions":string (one short line, at most 160 characters, on how to plate it for each person by name, or ""),"uses":[string] (pantry items it uses, named exactly as listed above),"minutes":number,"kcal":{"chase":number,"partner":number} (calories of each person's portion),"nutrition":{"calories":number,"protein":number,"fiber":number,"sodium":number,"satFat":number} (one standard portion; grams, sodium in mg)}`, T0 = date === TODAY() ? timeText(name, date, people) : null;
  let out = null, note = "", val = null, err = "";
  for (let pass = 0; pass < 2; pass++) {
    out = await callClaude("slot", pass ? "Asking once more" : change ? "Changing that meal" : `Finding a different ${name}`, pr + note);
    if (!out || !out.title) { if (out) toast("Nothing usable came back. Try again."); if (!val) return; break; }
    const kc = out.kcal && typeof out.kcal === "object" ? Object.fromEntries(PEOPLE.map(x => [x, Math.round(num(out.kcal[x]) || 0)]).filter(x => x[1] > 0 && x[1] < 4000)) : {}, nn = normN(out.nutrition);
    if (!UI.pick || UI.pick.key !== p.key) return; val = { ...(Object.keys(kc).length ? { kc } : {}), ...(nn ? { n: nn } : {}), title: String(out.title).slice(0, 120), idea: String(out.idea || "").slice(0, 200), ...baseOf(out), portions: clipS(String(out.portions || ""), 200), uses: strs(out.uses).filter(u => pantryItems().some(i => i.name.toLowerCase() === u.toLowerCase())).slice(0, 12), ...(change ? { because: "your change: " + change.slice(0, 80) } : {}) };
    const no = wontEat([val.title, val.idea, ...strs(out.uses), ...strs(out.uses).map(u => pantryItems().find(i => i.name.toLowerCase() === u.toLowerCase())).filter(i => i && i.pid && S.products[i.pid]).map(i => strs(S.products[i.pid].ingredients).join(" "))].join(" "), who === "both" ? undefined : who), twin = k === "d" && !/\bleft[- ]?overs?\b/i.test(val.title) ? weekDates(monday(date)).filter(dt => dt !== date).flatMap(dt => people.map(x => slotTitle(slotOf(dt, "d", x)))).find(t => t && !/\bleft[- ]?overs?\b/i.test(t) && sameDish(t, val.title)) : null;
    const miss = soonDay && pantryItems().length ? strs(out.uses).filter(u => !onHand(u)) : [], m = num(out.minutes);
    err = no.length ? nopeNote(no) : twin ? `it repeats ${twin} this week` : ideaIssue({ title: val.title, idea: val.idea, keyStep: val.keyStep, uses: out.uses }) ? "it wouldn't hold together as described" : miss.length ? `${miss.join(", ")} ${miss.length === 1 ? "isn't" : "aren't"} in the kitchen` : T0 && T0.set && m && m > T0.mins + 10 ? `it takes ${m} minutes and there are about ${T0.mins}` : "";
    if (!err) break;
    note = `\n\nThe app turned down your last answer ("${val.title}") because ${err}. Plan a different one that avoids that.`;
  }
  if (err) return toast(`${capFirst(err)}, so that one wasn't used. Try again.`);
  guardKcal(val, k, date, people); setSlot(date, k, val, who);
  UI.drafts["slot-change"] = ""; render(true);
}
'''
between("async function slotRegen(change) {", "function pickPage() {", SLOT)

# ---------------------------------------------------------------- the recipe builder: who asked, today's food and movement, the time window, the cookbook,
# pantry mode for "use what we have"/tonight, plates per person
BUILDCTX = r"""/* what a recipe build needs to know beyond ctx(): who asked, the meal and its window, today's food and the heart block, the cookbook */
const PANTRYASK = /\b(?:use what we have|what we have|from (?:the |our )?(?:pantry|kitchen|fridge|freezer)|what(?:'s| is) (?:here|in the (?:fridge|pantry|kitchen))|on hand|tonight|right now|this evening)\b/i;
function buildCtx(text, o) { o = o || {}; const t = TODAY(), low = String(text || "").toLowerCase(), meal = o.meal || (/\bbreakfast\b/.test(low) ? "breakfast" : /\blunch(?:es)?\b/.test(low) ? "lunch" : /\bsnacks?\b/.test(low) ? "snack" : /\bdinners?\b|\bsupper\b|\btonight\b/.test(low) ? "dinner" : mealDue() || "dinner"), date = o.date || t;
  const now = date === t && (mealDue() === meal || /\b(?:tonight|now|today|this (?:morning|evening|afternoon))\b/.test(low)) && !/\b(?:batch|week|meal prep|for the freezer)\b/.test(low);
  const recs = Object.values(S.recipes).filter(r => r && r.title && kindOf(r) === "meal" && !r.candidate).sort((a, b) => (b.cooked || 0) - (a.cooked || 0)).slice(0, 16);
  return [`Asked by ${pname(UI.me)}. A calorie or size limit in the request is for ${pname(UI.me)}'s plate unless it says both of us; size the other plate with "portions".`,
    now ? timeText(meal, date).text : "", heartText("both", meal, date), recentText(PEOPLE, date, 2),
    recs.length ? `Their saved recipes: ${recs.map(r => r.title).join("; ")}. Do not rebuild one of these: if the request lands on one, change one slot (the protein, the starch or the cuisine) and say in "notes" that it is a variant of that recipe.` : ""].filter(Boolean).join("\n"); }
"""
rep("async function askClaude(where, mode) {", BUILDCTX + "async function askClaude(where, mode) {")
rep("""  if (mode === "build") task = `Task: the user describes a dish they want. ${buildRules()}\\nReply with only JSON: {"type":"recipe","recipe":${RSHAPE}}`;""",
    """  const pan = (mode === "build" || mode === "auto") && pantryItems().length > 0 && (!!UI.buildPantry || PANTRYASK.test(text)), bo = UI.buildFor || {}; UI.buildPantry = false; UI.buildFor = null;
  if (mode === "build") task = `Task: the user describes a dish they want. ${buildRules({ pantry: pan })}\\n${buildCtx(text, bo)}\\nReply with only JSON: {"type":"recipe","recipe":${RSHAPEP}}`;""")
rep("""(b) They ask for a dish or meal idea: {"type":"recipe","made":"build","recipe":${RSHAPE}}. ${buildRules()}""",
    """(b) They ask for a dish or meal idea: {"type":"recipe","made":"build","recipe":${RSHAPEP}}. ${buildRules({ pantry: pan })}\\n${buildCtx(text, bo)}""")
rep("""const buildRules = () => `Build a meal in your own words""", """const buildRules = o => `Build a meal in your own words""")
rep(""""nutritionFrom" must be "estimate".\\n${cookRules()}`;""", """"nutritionFrom" must be "estimate".${o && o.pantry ? " They are cooking from what they have: use only what is in their kitchen (listed above) plus water, salt, pepper and olive or avocado oil; at most one missing item, named in \\"notes\\"." : ""}\\n${cookRules(o && o.pantry ? { pantry: true } : {})}`;""")
rep("""    const made = mode === "build" || out.made === "build" ? "built" : "imported", r = normRecipe(out.recipe);""",
    """    const made = mode === "build" || out.made === "build" ? "built" : "imported", r = normRecipe(out.recipe); if (made === "built" && out.recipe.portions) r.portions = clipS(String(out.recipe.portions), 200); if (made === "built" && pan) r.pan = true;""")
rep("""  const g = await testKitchen(where, x); if (UI.res[where] !== res) return;
  const k = settle(x, g, { preview: true, soft: replaceable(where), own: where === "tweak" && x.origin !== "built" });""",
    """  const g = await testKitchen(where, x, x.pan ? { pantry: true } : undefined); if (UI.res[where] !== res) return;
  const k = settle(x, g, { preview: true, soft: replaceable(where), own: where === "tweak" && x.origin !== "built", ...(x.pan ? { pantry: true } : {}) });""")
rep("""    <p class="lbl">${esc(fitLine(x))}</p>${where !== "tweak" ? servAskHTML(where, x) : ""}""",
    """    <p class="lbl">${esc(fitLine(x))}</p>${x.portions ? `<p class="small muted">${esc(x.portions)}${x.nutrition ? ` · about ${Math.round(x.nutrition.calories)} kcal and ${Math.round(x.nutrition.sodium)} mg sodium a serving` : ""}</p>` : ""}${where !== "tweak" ? servAskHTML(where, x) : ""}""")
# invent from the pantry: the whole kitchen, pantry mode, the meal that is due
rep("""  pantrybuild: () => { const soon = pantryItems().filter(i => fresh(i).soon).map(i => i.name), rest = pantryItems().filter(i => !fresh(i).soon && ["Produce", "Meat & Fish", "Refrigerated"].includes(i.section)).map(i => i.name).slice(0, 12); go("recipes"); UI.recMode = "build"; UI.drafts["ask-build"] = `A dinner made almost entirely from what is already in our kitchen.${soon.length ? " Use up first: " + soon.slice(0, 6).join(", ") + "." : ""}${rest.length ? " Also on hand: " + rest.join(", ") + "." : ""} Keep anything we would have to buy to one or two items.`; return askClaude("build", "build"); },""",
    """  pantrybuild: () => { const ok = i => levelOf(i) > 0 && !itemNo(i).some(h => h.k === "both"), soon = pantryItems().filter(i => ok(i) && fresh(i).soon).map(i => i.name), anchors = pantryItems().filter(i => ok(i) && !fresh(i).soon && /\\b(beans?|lentils?|chickpeas?|eggs?|chicken|turkey|shrimp|salmon|cod|fish|tofu)\\b/i.test(i.name)).map(i => i.name).slice(0, 10), meal = mealDue() || "dinner"; go("recipes"); UI.recMode = "build"; UI.buildPantry = true; UI.buildFor = { meal }; UI.drafts["ask-build"] = `A simple ${meal} made from what is already in our kitchen (the whole pantry is listed: combine across it).${soon.length ? " Use up first: " + soon.slice(0, 8).join(", ") + "." : ""}${anchors.length ? " Proteins on hand: " + anchors.join(", ") + "." : ""} Prefer a legume anchor when poultry was eaten in the last 2 days. Nothing to buy, or one item at most.`; return askClaude("build", "build"); },""")
rep("""UI.attach = { date: d, k, ...(who && who !== "both" && slotSplit(d, k) ? { who } : {}) }; UI.drafts["ask-build"] = s.title + (s.idea ? ". " + s.idea : ""); return askClaude("build", "build"); },""",
    """UI.attach = { date: d, k, ...(who && who !== "both" && slotSplit(d, k) ? { who } : {}) }; UI.buildFor = { meal: MEALKEY[k], date: d }; UI.buildPantry = d <= addDays(TODAY(), 1); UI.drafts["ask-build"] = s.title + (s.idea ? ". " + s.idea : "") + (s.portions ? ` Plates: ${s.portions}.` : ""); return askClaude("build", "build"); },""")

# ---------------------------------------------------------------- Us: our usual day (schedule) and the tuning rules, both editable
US = r"""  ${sec("day", "Our usual day", PEOPLE.filter(schedSet).length ? "times and minutes" : "not set", () => `<p class="small muted">When you're up, eat and how long you have to cook. Every suggestion is timed to fit, and the planner keeps long cooks for days off.</p>
    ${PEOPLE.map(k => { const s = schedOf(k), f = (fl, lab, ty, ph) => `<label class="f">${lab}<input type="${ty || "text"}" id="sch-${k}-${fl}" data-sched="${k}/${fl}" value="${esc(((settings().schedule || {})[k] || {})[fl] ?? "")}" placeholder="${esc(ph ?? (s[fl] ?? ""))}" ${ty === "number" ? 'inputmode="numeric" min="0" max="600"' : ""}></label>`;
      return `<span class="lbl who ${k}">${esc(pname(k))}</span><div class="schedgrid">${f("workdays", "Workdays", "text", "Mon-Fri")}${f("wake", "Up at", "time", "")}${f("breakfast", "Breakfast at", "time", "")}${f("breakfastMinutes", "Minutes to make it", "number")}${f("lunch", "Lunch at", "time", "")}${f("lunchMinutes", "Lunch break (min)", "number")}${f("dinner", "Dinner at", "time", "")}${f("dinnerCookMinutes", "Cooking on a workday (min)", "number")}${f("weekendCookMinutes", "Cooking on a day off (min)", "number")}</div>${f("notes", "Anything regular", "text", "lifts Mon/Wed/Fri at 17:30; snack around 15:30")}`; }).join("")}`)}
  ${sec("tune", "Tuning rules", tuneRules().length ? `${tuneRules().length} rule${tuneRules().length === 1 ? "" : "s"}` : "none yet", () => `<p class="small muted">Lasting rules every suggestion follows. "tune these" under a batch of ideas adds to them; one rule a line.</p><textarea class="tunerules" id="f-tunerules" data-tunerules="1" aria-label="Tuning rules, one a line">${esc(tuneRules().join("\n"))}</textarea>`)}
"""
rep("""  ${PEOPLE.some(k => nopes(k).length) ? sec("nopes", "Turned down",""", US + """  ${PEOPLE.some(k => nopes(k).length) ? sec("nopes", "Turned down",""")
LISTEN = r"""/* Us: the usual day and the tuning rules */
document.addEventListener("change", e => { const el = e.target; if (!el || !el.dataset) return;
  if (el.dataset.sched) { if (!ready("household")) return toast(WAIT); const [k, f] = el.dataset.sched.split("/"), st = S.household.settings || {}, sch = { ...(st.schedule || {}) }, v0 = String(el.value || "").trim(), v = /Minutes$/.test(f) ? (num(v0) > 0 ? Math.min(600, Math.round(num(v0))) : null) : v0.slice(0, 160) || null, me = { ...(sch[k] || {}) }; if (v == null) delete me[f]; else me[f] = v; sch[k] = me; put("household", "settings", { ...st, schedule: sch }); dirty = true; }
  else if (el.dataset.tunerules) { if (!ready("household")) return toast(WAIT); const rules = String(el.value || "").split(/\n+/).map(x => x.trim().slice(0, 200)).filter(Boolean).slice(0, 24); put("household", "tuning", { rules, at: new Date().toISOString() }); dirty = true; } });
"""
rep("""document.addEventListener("input", e => { if (e.target.id === "lg-s" && $("#lgsaved")) $("#lgsaved").innerHTML = lgSavedRows(); });""",
    """document.addEventListener("input", e => { if (e.target.id === "lg-s" && $("#lgsaved")) $("#lgsaved").innerHTML = lgSavedRows(); });
""" + LISTEN)

# ---------------------------------------------------------------- a built recipe with a household hard no (an allergy) never reaches "save": it is shown as failed, with the reason, before the cook check
rep("""  if (!replaceable(where) && (x.origin !== "built" || failsBuild(x))) return;""",
    """  const hn = x.origin === "built" && !replaceable(where) ? hardNos(x) : [];
  if (hn.length) { UI.res[where] = failRes(x.title, { problems: [`${capFirst(nopeNote(hn))}. Ask again for one without it.`], instead: "" }, { ...(res.forId ? { forId: res.forId } : {}), head: `${x.title} has a hard no in it, so it wasn't saved.` }); return; }
  if (!replaceable(where) && (x.origin !== "built" || failsBuild(x))) return;""")
rep("""<b>${esc(r.title)} wouldn't cook as written, so it wasn't saved.</b>""", """<b>${esc(r.head || r.title + " wouldn't cook as written, so it wasn't saved.")}</b>""")
rep("/* after a recipe preview is made (build, ask,", """/* a household hard no (an allergy) named in a recipe's title or ingredients */
const hardNos = r => wontEat([r.title, ...(r.ingredients || [])].join(" ")).filter(h => h.k === "both");
/* after a recipe preview is made (build, ask,""")
# a build with a hard no in it is sent back once with the reason (the same "Fixing" call as a house-rule break)
rep("""    if (made === "built" && failsBuild(r)) { UI.res[where] = { type: "recipe", recipe: r }; await fixBuild(where);""",
    """    if (made === "built" && (failsBuild(r) || hardNos(r).length)) { UI.res[where] = { type: "recipe", recipe: r }; await fixBuild(where);""")
rep("""  const cur = UI.res[where]?.recipe; if (!cur) return; const h = house(cur), bad = h.list.map(x => `${x.text}: ${x.why}. Use ${x.swap}.`).concat(h.nut); if (!bad.length) return;""",
    """  const cur = UI.res[where]?.recipe; if (!cur) return; const h = house(cur), bad = h.list.map(x => `${x.text}: ${x.why}. Use ${x.swap}.`).concat(h.nut, hardNos(cur).map(x => `${capFirst(nopeNote([x]))}: leave it out completely, use something else that works in this dish, and rename the dish if its title names it`)); if (!bad.length) return;""")
# the Ask box on the cookbook already shows its own result: it was drawn twice
rep("""${askBox("today", "Ask for a meal idea, or paste a recipe or an ingredient list", "auto", "Ask")}${resultHTML("today")}</section>""",
    """${askBox("today", "Ask for a meal idea, or paste a recipe or an ingredient list", "auto", "Ask")}</section>""")

open(P, "w", encoding="utf8").write(s)
print("patched", P)
