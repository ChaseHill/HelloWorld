# lo(k+c)ve: what's outstanding

Kept current as items close. The full history of every request is in `requirements.md`.

## Being built now

| # | Item | Where it stands |
|---|---|---|
| 1 | **Retire the tracker view.** One experience ("ours") for both of you: no view switch, no tracker cards, settings, targets, coach, check-in or "tracker vs ours", and no tracker wording anywhere. Kami's stored data is left untouched; the weigh-ins in it stay on her weight chart. | Mapping, removal, then an independent hand-check of every number for both of you, every page (light and dark, normal and small phone) and the code, then fixes. |
| 2 | **"Both of us" chip.** A normal chip with one dot in each person's colour, not a two-colour split button. | Part of item 1. |
| 3 | **"What did you eat?" page.** Three options as links: recent > (tick from the last 10), saved foods > (search, tick, amount), ask claude > (swirl). A clear "log it" button that says how many. The "save to my foods" checkbox is back. | Building, then a strict usability critique at iPhone size, then revision. |
| 4 | **Recipe quality gate.** Generated recipes must actually cook: proven base recipes and ratios, never a dish that's missing what holds it together, a full method with heat, times and doneness cues, a test-kitchen check that fixes or rejects a recipe before you see it, an "it didn't work >" link that feeds back, and "fix this recipe >". | Building, then a simulated test kitchen (including the oat, banana and milk case) and a code review, then revision. |
| 6b | **The deficit card**, kept from the tracker on the app's own numbers: tap the deficit line and the weight page opens at a chart of the last two weeks (burned minus eaten each day against your goal's target, days that aren't fully logged shown faintly, an average, "6 of 6 days at target", tap a day for its numbers) with your cushion ("over the last week you're 1,980 ahead of plan, about 0.6 lb of cushion"). | Built and tested on a copy; goes in with item 6. |
| 6 | **Daily briefing**, kept from the tracker and made part of the app's own numbers. Tapping the big number sentence opens: yesterday against that day's goal; this morning's weigh-in against your goal weight, with your pace and weeks to go; how today's goal is made (burn, the cut for your goal, the trend adjustment, movement); and this week's deficit from fully logged days. | Built and tested on a copy; goes in right after item 1 merges. |
| 7 | **Pantry-aware logging.** When you describe what you ate, each thing is matched to the pantry item it came from and uses that item's label; the item is drawn down by what you ate (the next can opens when one runs out); the toast says what it took, and undo restores both. Running low: the toast says so with "add to the list", and Pantry shows "running low" with "put these on the shopping list >". | Next, right after item 3 merges (it changes the same logging code); then a scenario check of the numbers and drawdowns. |
| 8 | **Practical suggestions that get better and stay better.** Each person's usual day in settings (wake, lunch time and length, dinner time and cooking budget) so every suggestion fits that meal's time; suggestions built from the whole pantry at once and checked against it (nothing you don't have, like hummus and carrots); a "tune these >" button after any batch with quick reasons that regenerates and saves a lasting rule you can see and edit; a fixed set of practicality tests so it can't slide back. **Meal sizes, finer and looser:** each person's share per meal (presets as starting points, weekdays and weekends can differ); portions (½ to 2 servings) do the fitting instead of rejecting dishes; the day total is the firm line and meal shares are targets with room to move; only clear outliers get replaced. | A tuning loop is running: each round, judges run 12 real-life kitchen scenarios through the app in parallel (including the oats, bananas and milk with no eggs case, a 30-minute lunch, a tired weeknight dinner, a snack with no hummus or carrots, a week plan, a no-oven kitchen) and grade what you'd see; a builder fixes what lost points without letting any scenario slip back. It stops when every scenario scores 8+ and the average is 9+ (5 rounds at most), and the best round is merged after the quality gate. |
| 5 | **Per-ingredient nutrition** (approved earlier, deferred). Scaling, "as cooked" and the Whole30* version update without another Claude call. | Built on top of item 4. |

## Published (version 143)

- Shopping: what the pantry already covers stays off the list, with one quiet line saying what was left off (cart ideas too).

## Published (version 142)

- One way to finish a recipe: "log it" also marks it cooked and takes what went in out of the pantry; the hovering "done cooking" bar is gone.
- The idea log can be cleared (two taps, undo); "not for me" is still remembered.

## Published (version 141)

- Plan: logged meals as one short line per person, full width (chip on the left, the first two things, how many more, calories).

## Published (version 140)

- Log a recipe from its card ("add to my food log >": for chase · kami · both, as breakfast · lunch · dinner · snack, sized plates, a clear "log it", undo). "Done cooking" opens it.
- One place for a recipe's actions under the title; change this recipe, two plates and add to the plan open in place; no copies at the bottom.
- A banner photo on each recipe (add, change, remove, undo).
- "Had lately" shows what you just had first, per person.
- Logging and pantry polish; the plan saves one meal at a time.

## Waiting on you

- **On Kami's phone:** tap the chip at the top once and choose "kami's". After that her phone always opens as hers.
- **Try a generated recipe again** once the quality gate is live, and use "it didn't work >" if anything fails.

## Not now (your call)

- A camera screen with your drawn frame.
- Barcode scanning.
- Importing steps from Apple Health. Typing today's steps already works.

## After the merges

- One more independent whole-app check: every number by hand for both of you, every page, every button. Then fix anything it finds and publish.
- Update `requirements.md` with everything since the record was last written.
