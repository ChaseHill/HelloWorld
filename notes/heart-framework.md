# The household's heart framework, reconciled with Whole30*

## FIRST: simple, wholesome, from the pantry (Chase, Dec 1, binding over everything below except safety)

"The recipes should be very wholesome: yogurt, blueberries, oatmeal, honey, carrots, hummus, zucchini chips,
avocado. Very simple. It doesn't have to be 20 ingredients long; it should favor fewer ingredients, things that
are very easy to prepare, things we gravitate towards. We've given you our preferences. It should just produce
things that are simple and easy to make, healthy, and available because they're in our pantry. Don't overthink it."

So, for every suggestion:
- Few ingredients: snacks 2–3, breakfasts 3–5, mains about 4–7 (salt, pepper, oil, water and a squeeze of lemon
  don't count). A shorter list wins a tie, every time.
- Easy: assemble, toss, warm, roast on one sheet pan, air-fry, or one pot. Minimal chopping; no sub-recipes; no
  more than one cooking method per dish unless it's a weekend batch.
- Wholesome and recognisable: whole foods they already like and eat (their likes, saved recipes, the foods they
  log again and again), e.g. yogurt with blueberries and honey; oatmeal with banana and peanut butter; hummus
  with carrots; avocado on Ezekiel toast with an egg; zucchini chips in the air fryer; a sheet-pan chicken with
  sweet potato and broccoli; black beans and rice with avocado. Not novelty dishes, not restaurant plating.
- From the pantry: only what is there (plus water, salt, pepper, oil). If one thing is missing, say so, don't
  invent around it.
- The heart rules below are a quiet check on these simple dishes (pick the lower-sodium option, olive oil over
  butter, add a vegetable or a handful of nuts), not a reason to make a dish longer or fancier. When the two
  pull apart, choose the simpler dish and nudge it (swap butter for olive oil, halve the cheese) rather than
  building something elaborate to hit a target.

## THE REAL HOUSEHOLD (from the app's own saved settings, Dec 1)

- Whole30* switches ON: beans, oats, Ezekiel/sprouted bread, other whole grains, dairy, honey, peanuts, wine in
  cooking. OFF: soy. (So yogurt, honey, oatmeal, rice, peanut butter and cheese in small amounts are all fine.)
- ALLERGIES (hard, never suggest, never "a little"): mayonnaise, FISH (no salmon, sardines, tuna, trout, cod,
  fish sauce, anchovy, Worcestershire with anchovy), CUMIN. Every scenario has been updated to carry these.
  The framework's fish and cumin advice below does NOT apply to this household: get omega-3 from walnuts,
  ground flax and chia; use other spices (smoked paprika, oregano, coriander, chili, garlic, lime) where a
  grid says cumin.
- Kitchen: stovetop, microwave, toaster, air fryer, pressure cooker, Dutch oven, sheet pans (no oven listed in the
  real settings, so sheet-pan dishes go in the air fryer unless a scenario lists an oven).
- The app must treat settings().allergies as a hard filter on every suggestion and check it client-side.


Source: Chase's own research package (built with OpenEvidence), unpacked read-only in
`scratchpad/bz/`: `framework.txt` (heart-focused eating framework), `menu.txt` (Blue Zones guide and
7-day menu), `zip/bluezone_recipe_system/` (engine, docs/SYSTEM_SPEC.md, docs/RESEARCH_AND_RULES.md,
data/*.csv). Read those for detail; this file is the binding summary for the tuning loop.
Do not copy health details from those files into the app or the repo. Clinical sections (LDL, Lp(a),
statins, calcium scores) are OUT OF SCOPE for the app: recipes never make medical claims.

## 0. Precedence (when rules disagree)

1. Safety, allergies, won't-eats, and each person's Whole30* switches (`allow(k)`, `alsoAllowed()`,
   `HOUSE` in the app). A switch that is off removes those foods from every slot below.
2. What is actually in the pantry (plus water, salt, pepper, olive/avocado oil) and leftovers.
3. The meal's real time window and the kitchen's equipment.
4. This framework's per-meal and per-day budgets and slot formula.
5. Variety, taste and "would we actually want to eat this".

App defaults (for a new household): beans/lentils/chickpeas ON, oats/muesli ON, Ezekiel sprouted bread ON;
other grains, soy, peanuts, dairy, honey, wine OFF. THIS household has changed them: see "The real household" above. Canola and other refined oils are banned by HOUSE
("refined oil"): use olive oil (avocado oil for high heat) wherever the framework says canola.
So with the app defaults (not this household):
- plant protein anchor = beans, lentils, chickpeas, black-eyed peas, fava (not tofu/tempeh/edamame/soy milk
  unless `allow("soy")`);
- starch = oats, Ezekiel bread, potato with skin, sweet potato, plantain, squash, beans themselves
  (barley, farro, brown rice, quinoa, corn tortillas only if `allow("grains")`);
- no yogurt, ricotta, feta, pecorino unless `allow("dairy")`; nut butters other than peanut are fine.

## 1. Main meal formula (7 slots; change one slot at a time for a new dish)

1. Protein anchor: legume ½–1 cup cooked (or 150 g tofu if soy allowed); OR fish 4–5 oz; poultry
   optional (0–2 servings a week is the framework's figure; this household eats more chicken, so treat
   chicken as allowed but steer toward fish and legumes when chicken was eaten recently).
2. Intact starch: ½–1 cup cooked, 1 medium tuber, or 1 slice Ezekiel (see allowed list above).
3. At least two vegetables, one leafy or bitter (spinach, kale, chard, collards, arugula, broccoli rabe,
   bok choy, dandelion, cabbage counts as a second veg).
4. Unsaturated fat: 1 tbsp olive oil, or 1 oz unsalted nuts, or 1 tbsp tahini, or ½ avocado.
5. Acid: lemon, lime, vinegar, tomato.
6. Aromatics and umami: garlic, onion, ginger, herbs, toasted spices, mushrooms, tomato paste, smoked
   paprika, seaweed.
7. Optional garnish or fish (dairy garnishes only if allowed; coconut aminos by the teaspoon).

Snack: fruit + unsalted nuts, or vegetables + a bean dip, assemble-only, 2–3 pantry items.
Breakfast patterns that fit by default: oats cooked in water or unsweetened almond milk with nuts,
fruit, chia/ground flax; smashed white beans on Ezekiel toast with tomato and an egg; egg and greens
skillet with potato; a savory bean-and-vegetable hash.

## 2. Budgets (derive from each person's own daily numbers; never one-size)

The app already sets, per person, `targets(k)`: `sodium` (1500 if heart, else 2300 or the chosen cap),
`satFat` (6% of calories if heart, else 10%), `fiber` (14 g per 1,000 kcal).
- Sodium per main meal ≈ (daily cap − snack allowance) ÷ 3: about 450–500 mg on a 1,500 mg day,
  about 650–700 mg on 2,300. Snack ≤ 100 mg on a 1,500 mg day. Today's already-logged sodium is
  subtracted before allocating what's left (a salty lunch makes dinner lower).
- Saturated fat per main meal ≈ daily ceiling × 0.3 (about 4 g at 13 g/day); snack ≤ 1.5 g.
- These replace the app's flat "600 mg / 5 g a meal" checks in `house()`/`dashAt()` and the
  suggestion filters, using the person (or the stricter of the two for a shared dish) and the meal.
- Fiber: legumes daily, produce at every meal; viscous fiber sources each day (oats, beans, okra,
  eggplant, apples, pears, citrus, berries, chia, psyllium if in the pantry).
- Daily foods to steer toward (soft, across the day, not forced into every dish): legumes ≥ 1 cup;
  unsalted nuts 1–1.5 oz; ≥ 5 vegetable servings with a leafy/bitter green; 2–3 fruit; olive oil as the
  main fat.
- Weekly (soft): fish 2–3 times, mostly oily low-mercury (salmon, sardines, trout, herring, Atlantic
  mackerel); eggs a few times; red meat rarely; processed meat never (already HOUSE).
- Energy: match each person's calorie goal and today's movement bonus. When a plate must grow (a big
  movement day, a person on maintain), add energy from olive oil, nuts, avocado, tahini or more intact
  starch, never from salt or saturated fat. Sodium stays absolute as portions grow.
- Portions do the fitting: the same dish plated per person (e.g. "Chase 1½ servings, Kami 1"), not
  separate dishes, unless their meals genuinely differ.

## 3. Flavor without salt

- Regional grid (filter each slot by the switches): Okinawa (sweet potato, greens, mushrooms, ginger,
  scallion, seaweed, rice vinegar or citrus); Sardinia (fava, chickpeas, fennel, tomato, zucchini,
  rosemary, garlic, bay); Ikaria (black-eyed peas, lentils, potato, chard, kale, eggplant, lemon, dill,
  oregano, mint, walnuts); Nicoya (black beans, plantain, squash, sweet pepper, cabbage, avocado,
  pumpkin seeds, lime, cilantro, cumin); Loma Linda (lentils, oats, carrots, beets, greens, walnuts,
  almonds, lemon, cider vinegar, thyme, sage); Galicia (white beans, potato, collards/turnip greens,
  smoked paprika, garlic, sherry vinegar); Caribbean (pigeon peas, red beans, yam, plantain, okra,
  pumpkin, lime, thyme, allspice, scallion); Indian (dal, spinach, tomato, cumin, ginger, lemon).
- Keep dishes culturally coherent; label fusion as fusion; no random mash-ups.
- No-salt flavor bases worth suggesting for batch days: lemon-tahini sauce, sofrito, ginger-scallion
  oil (olive oil), herb salsa verde, mushroom-kombu broth.
- Sodium swaps: no-salt-added canned beans/tomatoes; unsalted or homemade broth; salt measured
  (⅛ tsp ≈ 290 mg) and added at the end; coconut aminos by the teaspoon; olives 2–3 chopped; Ezekiel
  slices counted. Layer flavor: toast spices, brown onion and tomato paste, finish with acid and herbs.
- Saturated-fat swaps: olive oil for butter/ghee; never coconut oil; nuts/fruit for chocolate.

## 4. Numbers are calculated, not invented

- Nutrition comes from per-ingredient values (the app's per-ingredient nutrition and scanned labels),
  summed by grams; a missing value is unknown, never zero; a suggestion says "about".
- A model's nutrition numbers are drafts; client-side checks recompute or at least sanity-check
  sodium and saturated fat per serving from the ingredient list where the app can.

## 5. What a judge checks, per suggestion (in addition to the practicality checks)

- Slots: a main meal has a protein anchor, an intact starch (or a clear reason none), ≥ 2 vegetables
  with one leafy/bitter, an unsaturated fat, an acid, aromatics.
- Fits that person's (or the stricter person's) per-meal sodium and saturated-fat budget after what
  they already ate today; a snack fits the snack budget.
- Uses only switched-on food groups; never canola/refined oil, coconut oil, butter, processed meat.
- Moves the day/week toward legumes, nuts, greens, viscous fiber and fish without forcing an odd dish
  (no chicken at breakfast just to hit protein; no legumes on a 30-minute lunch unless canned/leftover).
- Portions sized per person to their meal share; extra energy from unsaturated fat or intact starch.
- Coherent cuisine, proven technique, real time window, real equipment, only the pantry.

## 6. What the app should gain (builder backlog from this framework)

1. A shared `heartText(k|both, meal, date)` prompt block for every suggestion prompt (meal ideas, cook
   this, invent from the pantry, plan the week and replacements, round-out, snacks, build a recipe):
   the slot formula for that meal type, the per-meal sodium and sat-fat budget remaining for that
   person today, the allowed food groups, the day's still-missing foods (legumes/nuts/greens/fish this
   week), and the flavor-without-salt rules. Short: under ~900 characters.
2. Per-person, per-meal budgets in the checks (replacing flat 600 mg / 5 g), and a soft "slots" check
   that flags a main without a vegetable pair or protein anchor.
3. Pantry-aware swaps: prefer no-salt-added items already in the pantry; when a high-sodium item is the
   only option, use less and say so.
4. Weekly planner: fish 2–3×, legumes daily, variety across regions, leftovers and batch bases on the
   weekend (one pot of beans, a tray of roasted tubers and squash, a flavor base, washed greens).
5. Keep it invisible-simple in the UI: no new screens. At most one quiet line on a card when a budget
   decided something ("lighter on salt tonight: lunch used most of today's").
