# lo(k+c)ve: what's outstanding

Kept current as items close. The full history of every request is in `requirements.md`.

## Being built now

| # | Item | Where it stands |
|---|---|---|
| 1 | **Retire the tracker view.** One experience ("ours") for both of you: no view switch, no tracker cards, settings, targets, coach, check-in or "tracker vs ours", and no tracker wording anywhere. Kami's stored data is left untouched; the weigh-ins in it stay on her weight chart. | Mapping, removal, then an independent hand-check of every number for both of you, every page (light and dark, normal and small phone) and the code, then fixes. |
| 2 | **"Both of us" chip.** A normal chip with one dot in each person's colour, not a two-colour split button. | Part of item 1. |
| 3 | **"What did you eat?" page.** Three options as links: recent > (tick from the last 10), saved foods > (search, tick, amount), ask claude > (swirl). A clear "log it" button that says how many. The "save to my foods" checkbox is back. | Building, then a strict usability critique at iPhone size, then revision. |
| 4 | **Recipe quality gate.** Generated recipes must actually cook: proven base recipes and ratios, never a dish that's missing what holds it together, a full method with heat, times and doneness cues, a test-kitchen check that fixes or rejects a recipe before you see it, an "it didn't work >" link that feeds back, and "fix this recipe >". | Building, then a simulated test kitchen (including the oat, banana and milk case) and a code review, then revision. |
| 6 | **Daily briefing**, kept from the tracker and made part of the app's own numbers. Tapping the big number sentence opens: yesterday against that day's goal; this morning's weigh-in against your goal weight, with your pace and weeks to go; how today's goal is made (burn, the cut for your goal, the trend adjustment, movement); and this week's deficit from fully logged days. | Built and tested on a copy; goes in right after item 1 merges. |
| 7 | **Pantry-aware logging.** When you describe what you ate, each thing is matched to the pantry item it came from and uses that item's label; the item is drawn down by what you ate (the next can opens when one runs out); the toast says what it took, and undo restores both. Running low: the toast says so with "add to the list", and Pantry shows "running low" with "put these on the shopping list >". | Next, right after item 3 merges (it changes the same logging code); then a scenario check of the numbers and drawdowns. |
| 5 | **Per-ingredient nutrition** (approved earlier, deferred). Scaling, "as cooked" and the Whole30* version update without another Claude call. | Built on top of item 4. |

## Done, waiting to publish

- One place for a recipe's actions: change this recipe, two plates and add to the plan open under their links at the top; the bottom copies are gone.
- The log picker as plain words: "for chase · kami · both", "as breakfast · lunch · dinner · snack", one line per plate, and a clear "log it" (no split-colour button).
- "Had lately" shows what you just had first, per person (it was stuck on old favourites because it ranked by how often).

These are committed. They go live together with items 1 to 3, after the full test suite and a click-through of every button pass.

- Log a recipe from its card: "add to my food log >" picks whose plate (you, Kami or both) and the meal, sizes each plate, and can be undone. "Done cooking" opens the picker.
- A more readable recipe card: the actions sit under the title as (icon) underlined links, times read as one line, and steps have their number in the margin.
- A banner photo on each recipe: add, change or remove it, with undo.
- Logging and pantry polish (graded 8.6 by the critic).
- The plan saves one meal at a time, so the two phones never overwrite each other.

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
