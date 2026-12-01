# lo(k+c)ve: everything we have discussed

A running record of every request, decision and rule from the build conversation (236 messages, Nov 28 to Nov 30, 2026), so nothing is lost between sessions. Message numbers (M1 to M236) refer to the conversation in order. Later decisions replace earlier ones: a replaced request is kept for history and marked "replaced".

The app is `whole-table.html` (a claude.ai Artifact). Status is as of the latest audit; "not yet checked" means the automated check for that area did not run yet.

## Standing rules

1. The app's name is "lo(k+c)ve". It appears in the header and the page title. The earlier names "Kami & Chase tracker" and "C ♥ K" are retired. *(M70, M122, M123, M126)*
2. The app is a private two-person tracker for Chase and Kami (data key "partner") on one claude.ai Artifact page, not a hosted web app. Every recipe, plan and suggestion respects both profiles at once. Each phone is bound to its person, so Kami's phone always shows Kami and never Chase. *(M1, M2, M8, M151)*
3. Base look: an ivory page, a single indigo ink, a serif for titles and the mono/typewriter face for text. The interface is simple, mobile-friendly and never busy. Keep the current fonts. The Soft Focus restyle and its illustrations/animations stay removed. *(M1, M4, M19, M20, M34, M37)*
4. The design direction leans heavily on the iOS app "1 good thing: memory jar": mostly blank space, short lowercase lines of text, cute, fun and homemade, with charming elements. The feel is hand-drawn elements mixed with really stable UI. *(M86, M88, M110, M114, M189)*
5. Subtly sophisticated and premium. Every module explains itself. Every piece of on-screen text earns its place, so cut repetition and obvious helper text. Optimise readability, and make headers clearly recognisable as headers. *(M52, M53, M76, M156)*
6. Pages are as short and condensed as possible, with features nested elsewhere rather than piled on the first page. Links and text should be slightly bigger than they were at M234; don't shrink them further. *(M95, M99, M110, M216, M234)*
7. No card containers, boxes or outlines; use soft tinted shapes where a shape is needed. No divider lines between sections on Today. Divider lines that remain (e.g. on the Cookbook) are thin. *(M100, M114, M156, M216)*
8. No round or pill buttons. Actions and navigation are plain text links written as "(icon) underlined Text >". The one deliberate exception is the existing grey rounded key style (like the "i ate this" button), which the water subtract button copies. *(M91, M94, M114, M208, M209, M214)*
9. Underlines carry meaning and are used consistently. A dotted underline marks something that reveals more detail. A solid underline with a trailing ">" marks a link that goes somewhere or starts something. *(M77, M219)*
10. Icons are only Chase's own hand-drawn marks, never stock icons. Each one appears only as "(icon) underlined Text >" and is proportional to its line. Icons are normalised to each other, sized like the swirl and set by the tight, stacked line height, and they carry a white sticker-style border. Drawings and icons never go in headers or headings. *(M95, M101, M103, M218, M219, M228)*
11. Drawing assignments: carrot = "food log >", blueberries = "what did you eat? >", cup = "water >". The swirl marks loading and anything Claude makes or works on (get ideas, weekend steps, the Plan builder links). His hand-drawn Venn rings are used on Shop, and his table/sun/heart sketch is the small header glyph. The apple drawings and the notebook drawing are no longer used. *(M70, M95, M105, M190, M192, M202)*
12. Tick states use his drawings: unticked is his circle, and ticked is his check inside the circle with the exploding rays. The tick appears in place at the same size, with no jump or bounce, and never renders as a filled square. His drawn plus and minus are the same size, and the plus works as a real button. *(M105, M107, M124)*
13. The loader is his hand-drawn swirl. Its current size and animation are "perfect", and it spins in the corrected direction. It must actually be visible whenever Claude is working, on the line that was tapped. *(M95, M105, M124, M127, M198, M231)*
14. No handwritten letters or text anywhere. His hand-drawn digits are used only for big numbers: the calories-left number and the Day seal. *(M112, M113, M115, M208)*
15. Names and labels (e.g. the Venn labels) use the app's mono font, never Comic Sans or any comic-style font. *(M196)*
16. No wavy lines, rules or underlines. Any line that shows or tracks a value (progress bars, meters, charts) is straight and stable, e.g. the thin calorie bar that replaced the ring. *(M61, M121)*
17. Small pops of colour against the ivory and indigo are welcome: the yellow starburst Day seal, the coral favourite star and the yellow stamp. *(M65, M66, M68)*
18. Person colours: each person chooses one of 5 energetic, fun colours (the standard blue, plus purple, green, orange and red, with shades tuned to sit well with the blue). The choice is shown once per person as small chips. Everything that belongs to a person is shown in their colour. *(M156, M163, M168, M169, M170)*
19. The drawing pad always draws in the original blue ink plus the yellow highlighter, never in a person colour. It keeps the simple tool set: pen, marker, crayon, highlighter, undo, clear mine. *(M118, M170)*
20. On iPhone, no page ever zooms or resizes, on any page, including when "what did you eat?" opens. A tap updates only what changed, in place, with no blink or refresh. Haptics accompany interactions. *(M39, M124, M216)*
21. Every screen and flow has an obvious way back. Anything that can be added (logged meals, plans, pantry items, ideas) can be cleared or removed. *(M127, M181)*
22. Slow jobs run in place. The user stays where they are, a small loader shows on the line they tapped, and every page that shows the result (e.g. Shop) also shows the loader and then the result. Never force navigation to another page and leave the user waiting without feedback. *(M198, M199)*
23. Keep what he approved: Today's fun vibe, the weekend 3-step block (swirl + underlined link + ">") as the model for action lines, and the weight/BMI graph and data presentation, unchanged. *(M27, M147, M153, M221)*
24. Food rules: one house rule set called "Whole30*". Whole foods come first. Beans, oats/muesli and Ezekiel/sprouted-grain bread are allowed, and no other grains. Meals Chase names can be allowed as exceptions. Heart-conscious for Chase, less red meat, and DASH/Mediterranean/Blue Zones compliant. Judge a food as a whole against others of its kind; Ezekiel bread is never flagged. A swap is one short note on the offending line, not a separate section. *(M1, M8, M9, M10, M78, M147)*
25. Suggestions must make sense for the dish and the person (never salmon on oatmeal). They use that person's habits, recent logs, goals, preferences, the pantry and the time of day. Nothing is added to the food log without the person choosing it. *(M79, M81, M84, M93, M140)*
26. Recipes live only in the Cookbook and do not appear in the logging flow. A Cookbook row is a single line holding only the recipe title, with no icons or flags; details show only after opening it. *(M181, M201)*
27. Targets are never typed in. They are derived from TDEE, the latest weigh-in, BMI, the chosen outcome and the heart-health/DASH/Mediterranean lean, and they adapt automatically. A weigh-in (marked AM/PM) is the only thing that must be tracked. The numbers are accurate and identical everywhere. Pantry, logging, steps and water are all factored together. Sodium has a heart-healthy ceiling and a safe floor. *(M36, M40, M137, M138, M139, M140)*
28. Never invent nutrition data or store availability: say when something could not be confirmed, and show sources for recipes and product claims. The app is general wellness guidance, not medical advice. *(M1)*
29. When rules or intent are unclear, ask or interview Chase and explain the understanding back, rather than guessing. *(M9, M78)*
30. The tracker view is retired (M250): one set of numbers for both people. Kami's stored history (household kt_<k>) is kept as data and read only for her weigh-ins on the chart; nothing writes it. *(M171, M179, M250)*
31. Text and log images take inspiration from siezar.com/travel/cdmx and its field-notes log table: how the text sits on the page, and images shown with a white border and no caption. *(M55, M56)*
32. Process: capture every ask, treat everything not done as outstanding, and work through it all one by one. Verify with code review, Playwright and calculation-checking agents. A feature, and the app overall, passes only at 8.5/10 or better from a brutal critic. When a batch is done, publish it to the same claude.ai page. *(M13, M44, M49, M51, M167, M169)*

## Requests, by area

Overall: 202 done, 65 done (this pass), 40 replaced, 10 partly, 2 open, 1 to check, 1 replaced (M238 to M240: the sentence hero was asked for and approved).

### Today page

| # | Request | From | Status |
|---|---|---|---|
| R19 | The home screen shows today's meals for both people, a quick-ask box, this week's shopping list and today's walking progress. *(replaced by R126/R138/R313: Today was condensed to a near-empty page. Meals, the shopping preview, Movement and the ask box moved off Today.)* | M1 | replaced |
| R76 | The Movement module explains itself: what it measures, what +10/+20 mean (units, minutes of what) and how it relates to goals. | M53 | done |
| R83 | Remove the circular calorie ring/graph from Today. Daily calories show as a thin straight progress bar. | M61 | done |
| R126 | The front page has too many features. Move features to other tabs so the first page is concise and condensed. | M95, M99 | done (this pass) |
| R137 | The "goal − food = left" calorie equation stays, but is less front and centre and more artsy. | M110 | done |
| R138 | Rebuild the front page like the reference app: mostly blank space with a little text, fun to use, homemade feel. Freedom to try to wow him. | M110 | done (this pass) |
| R146 | He approved this Today hero ("looks sick"): the big hand-drawn number with "left to eat today >", a thin line under it, and the yellow Day seal with his digits. Parts of that layout changed later: the line must be straight (R150), the label is not handwritten (R284), the water circles went (R307), and the meal lines moved to the food log (R313). | M116, M117 | replaced (M238 to M240: the sentence hero was asked for and approved) |
| R180 | Tapping the big number on Today opens a collapsed drill-down with the whole equation behind the daily calories and macros, explaining why the number is what it is. | M137 | done (this pass) |
| R238 | Today shows the day's deficit (and its trend) at a glance as a motivating cue: small, not prominent, but always there. | M180, M181, M187 | done (this pass) |
| R259 | Give the deficit at a glance on Today a completely new design; the first one looked really bad. | M182, M187 | done |
| R274 | Tapping an action in the Today banner shows a small loader right on that line, so the user knows something is happening. | M198 | done |
| R290 | Replace the big boxed "+" on Today with an underlined link with a ">" caret and a fitting icon. It opens the "what did you eat?" flow. | M214 | done |
| R293 | Water and the food-logging link sit in an area above "choices", as plain links with their icon next to them. | M215 | done |
| R296 | No divider lines or breaks between sections on Today. | M216 | done |
| R315 | Stack the Today link lines (food log, what did you eat, water) directly on top of each other with no gaps. The line height sets the icon size, so icons are small. Keep the swirl as it is. | M228 | done |

### Food log and logging food

| # | Request | From | Status |
|---|---|---|---|
| R52 | Logging food is obvious, immediately reachable and not buried. It works like common calorie-tracking apps (quick add, recents, a per-meal diary, servings), because Kami will otherwise stop using the app. Treat this aggressively. | M28, M86, M92 | done |
| R78 | After eating, a person can mark which planned meals they actually ate. | M54 | done |
| R80 | Log entries can carry photos, shown the way the siezar.com field-notes log shows images: no caption, just the image with a white border. | M55, M56 | done (this pass) |
| R82 | "Turn up the gas" on logging: make it impressive enough to wow. | M58 | to check |
| R89 | "Add a meal" accepts a free-text description of a whole meal (e.g. "2 scrambled eggs with bell pepper and 2 pieces of Ezekiel raisin bread, light butter, 1 sliced kiwi"). The app estimates the macros and adds it to that person's tracker. | M69 | done |
| R96 | When a branded food is typed (e.g. "raisin ezekiel bread", misspellings allowed), the app identifies the exact product and uses its label macros: his own scanned labels first, otherwise the published label. The log names the product. | M75 | done (this pass) |
| R99 | The food log shows only what was actually eaten. An auto-added add-on (e.g. "+ 4 oz baked salmon" on oatmeal) is never logged without the person's choice. | M79 | done |
| R100 | Remove the add-on feature (the salmon add-on) entirely, and repair entries already logged with it so they show only the real food and calories. | M81, M83 | done |
| R114 | A real calorie-counter/logging experience where meals are tracked, with the result showing in the food log reached from the main page. | M86 | done |
| R115 | Keep the food log card look Kami found cute. *(replaced by R130: "too married to this card". Cards were dropped and the food log became a plain list.)* | M86 | replaced |
| R158 | Logged meals have an easy, clear way to delete or purge them. | M127 | done |
| R170 | Pressing + to log food does not focus the text field or raise the keyboard. The sheet opens showing all the choices and suggestions, with search as one option, and the keyboard appears only when search is tapped. | M132 | done (this pass) |
| R181 | Photo calorie estimation: a food photo plus a short description gets as accurate an estimate as possible, with an explicit ± margin of error that reflects how hard that kind of food is to judge. | M137 | done |
| R198 | A photo can be added later to an earlier logged entry (e.g. one first logged by voice). | M148 | done |
| R199 | An additional photo can be added to an existing entry. It is analysed and either merged into that same entry or added as its own separate entry; both must be possible. | M148 | done |
| R200 | Log from a photo plus a short spoken or typed description, including food-scale weights per component and in total (e.g. oatmeal X g with apple Y g). Scale weights are used exactly. Dictation is accepted, and this works inside "what did you eat?" so Kami can log and move on. | M148, M181, M187 | done |
| R232 | A dedicated calorie-counting/logging tab between Today and Cookbook, with its connected experiences, whose numbers stay consistent with every other calculation. *(replaced by R243: the Log tab was removed. Logging lives in "what did you eat?" and the food log reached from Today (R317).)* | M179 | replaced |
| R233 | A one-tap button on the logging view switches between the app's own algorithm and Kami's tracker lens, at a glance. | M179 | retired by M250 |
| R235 | The Log page looks really bad. Rewrite it from scratch (a page-one rewrite). *(replaced by R243: the Log tab was removed altogether.)* | M180 | replaced |
| R243 | Remove the Log tab from the tab bar. | M181, M187 | done |
| R244 | "What did you eat?" must not show recipe or recipe-card items. Too many recipes there frustrated Kami, and recipes live only in the Cookbook. | M181, M187 | done |
| R247 | "What did you eat?" opens straight onto the food log, with logging as the page's primary experience, so Kami can log on the fly. *(replaced by R317: the two links now split. "food log >" shows the day's log and overview, and "what did you eat?" is the quick add flow.)* | M181, M187 | replaced |
| R248 | Logged entries can easily be modified afterwards (e.g. when what was eaten changed). | M181, M187 | done |
| R249 | Logging accepts all kinds of weights and amounts, including grams and ounces, because Kami weighs her food. | M181, M187 | done |
| R250 | The meal photo is saved with the log entry so it can be looked at later to remember the meal. | M181, M187 | done |
| R251 | The food log is reachable from somewhere other than "what did you eat?". | M181, M187 | done |
| R264 | When less than the affordable amount is logged, the app says how much more he could afford, or how much the smaller portion adds to his deficit for that period. | M185 | done |
| R310 | Remove the day view he disliked from the log page: the "last seven days" strip of day boxes with calories. | M226 | done |
| R313 | Move the meal list (Breakfast, Lunch, Dinner, Snacks, each with +) off Today onto the "food log >" page. | M227 | done |
| R317 | "what did you eat?" and "food log" must not do the same thing. "food log >" goes straight to the day's log (what has been eaten so far) with a heads-up overview of today's macros and intake. "what did you eat?" is the add flow. | M231 | done |

### Water

| # | Request | From | Status |
|---|---|---|---|
| R51 | Water logging is obvious and easy to find. | M28 | done |
| R291 | Move water up on Today to somewhere easy to use. Remove the long row of cup icons beside it and the big boxed "+". | M215 | done |
| R294 | Tapping the water link adds a glass and shows the count as simple dots, perhaps with the water icon. *(replaced by R307: the dots are a miss; show only x/n.)* | M215 | replaced |
| R307 | Remove the water dots. The water link shows only x/n (glasses drunk / goal). | M222 | done |
| R318 | The water link feels too small. Its icon and line should match the swirl, whose size and animation are exactly right. | M231 | done |
| R320 | The bare "—" water minus becomes a proper button labelled "subtract" or "minus", styled like the grey rounded "i ate this" button and sitting opposite the water link (right-aligned on the same line). "The what button" most likely means the water link, though it could mean "what did you eat?". | M232, M234 | done |

### Weight, BMI and the tracker (deficit, TDEE, goals)

| # | Request | From | Status |
|---|---|---|---|
| R2 | Profile goals: Chase is heart-conscious (lower sodium, less saturated fat, more fiber, healthy fats such as olive oil, nuts and fish, plenty of vegetables). The partner is calorie-conscious (filling, high-volume, high-protein meals at sensible calories). | M1 | done |
| R3 | Each person's protein and calorie targets are stored as values typed into their profile. *(replaced by R64: targets are never typed. The user only chooses an outcome and the app derives every target.)* | M1 | replaced |
| R15 | Each person logs daily walks and light exercise, with simple goals and streaks. | M1 | done |
| R35 | A TDEE calculator for both Chase and his partner, inside each profile in the Us section. | M14 | done |
| R38 | The TDEE sets how many calories each person should eat each day. | M16 | done |
| R39 | Food, recipes and macros logged each day are tracked against each person's target, and the app forecasts where intake and weight are heading. | M16 | done |
| R58 | Calories, protein, sodium and the other targets are derived from the TDEE, not typed in. | M36 | done |
| R59 | A concise interview-style questionnaire refines the targets where the TDEE alone is not enough. It is optional; nothing beyond choosing an outcome is mandatory (R64). | M36 | done (this pass) |
| R60 | Users never keep targets up to date themselves. The app forecasts and adapts them app-wide from what is logged. | M36 | done |
| R61 | The app is aware of water retention from salt in recipes and meals, and reflects it in targets, water and how weight is read. | M36 | done |
| R64 | The user never has to set calories, protein, sodium or other macros. They choose only an optimal weight or other outcome, and the app works out everything else. | M40 | partly |
| R68 | Fun flair when a goal is met, such as a check-off animation (the tick appears in place without bouncing, per R155). | M41 | done (this pass) |
| R187 | A weigh-in is the only thing that must be tracked. A new weight automatically updates TDEE and every value derived from it. | M139 | done (this pass) |
| R188 | Every weigh-in records whether it was taken in the AM or the PM. | M139 | done (this pass) |
| R189 | BMI is taken into account in the targets, and the app may tell him to eat more when that is right for his weight and BMI. | M140 | done |
| R190 | The app has its own BMI calculator, modelled on calculator.net's BMI calculator. | M140 | done |
| R191 | A very visual weight graph plots each weigh-in, marked AM or PM, against the healthy range. It shows where he sits in that range (well below, getting sketchy, well above) and includes a day-to-day trend analysis of whether he is gaining or losing. | M140 | done (this pass) |
| R192 | Improve the weight/BMI graph visual (the result was liked at M147 and must now be kept, R204). | M141, M143 | done |
| R193 | Calculate his optimal weight as accurately as possible. | M144 | done |
| R194 | Optimal weight (and exercise) takes age and diet into account, drawing on Blue Zones, DASH and Mediterranean approaches, to arrive at one number that balances all the factors. | M145, M147 | done (this pass) |
| R195 | Accept more body measurements (scale weight, pants size/waistline) and use them in the optimal-weight calculation. | M146, M147 | done |
| R196 | His partner gets the same optimal-weight and forecasting treatment. | M147 | done |
| R201 | Weight forecasting and the graphs need a visible way in; he couldn't find them. | M149 | done |
| R204 | Keep the current presentation of the weight data and graphs; don't change it. | M147, M153 | done |
| R205 | Optimal weight shows the hard calculated number (from BMI, age, sex and so on) plus interpretation "lenses" from healthy, long-lived cultures (Blue Zones, Mediterranean, other longevity diets), so a large suggested change can be weighed against them. | M153 | done |
| R227 | A "Kami tracker lens": a genuine calorie counter that honours how she has tracked in her own app (link supplied). It sits alongside the app's own lens for her to choose, without changing how ours works. | M171, M172 | retired by M250 |
| R228 | Show how her tracker's numbers drift from, or differ from, the app's own tracker. | M171 | done (this pass) |
| R229 | Her lens adopts her tracker's specific way of calculating weight goals. | M171 | done |
| R230 | Redo the tracker-lens graph view to a far higher standard. | M173 | done |
| R231 | The tracker charts need the same detail, polish and execution as the rest of the app; they are still missing "something". | M177 | partly |
| R239 | The deficit view and trend-line graphs he liked had no button. Give them a clear entry point. | M180 | done (this pass) |
| R270 | Fix everything the review found unfinished (only 3 of 8 items felt done; the tracker and Trends screens were weakest), plus anything else outstanding. | M197 | partly |
| R288 | The tracker said "behind plan · 0.1 lb over the goal line" with nothing eaten today. The status must be correct and make sense. | M212 | done |
| R311 | The trends link (from Today and the log) goes to the rich BMI/weight page with all the trend data and analysis. The cheap separate Trends page (Chase's Trends page) goes: merge it into the BMI page, unless it can justify itself with the same charm. | M226, M229 | done |
| R312 | Add a 7-day range to the BMI page's trend graph, alongside month, 6-month and everything, matching that page's range links. | M226 | done |

### Meal ideas and choices

| # | Request | From | Status |
|---|---|---|---|
| R103 | On the first open of the day in the morning, if breakfast hasn't been checked off, the app suggests breakfasts the person can make from what is in the pantry and fridge, taking the time of day into account. | M80, M140 | done |
| R104 | Any suggestion makes sense for the dish it is attached to (never salmon on oatmeal): things a person would reasonably eat with that meal. | M84 | done |
| R105 | Suggestions draw on each person's recent logs, habits and goals. For example, if a breakfast was light on protein, suggest an exact amount of a protein food that person often eats, or a fruit for fiber. | M84 | done (this pass) |
| R123 | Whenever the app is opened at a meal time and that person hasn't logged that meal today, it shows context-aware meal suggestions that use what is in the pantry, cupboard, fridge and freezer. | M93 | done |
| R135 | "Other ideas" works on every press and returns a genuinely different set each time. After the ideas are cleared, generating more must not bring the old ones back. | M108, M233 | done |
| R157 | A "get ideas" experience on the Today screen, with the swirl while it works. | M124 | done |
| R163 | A suggested recipe can be favourited/saved for later instead of eaten now. | M128 | done |
| R164 | A suggested recipe can be marked bad or not good, and later suggestions like it are ranked lower. | M128 | done |
| R165 | An idea log keeps every suggested recipe so any of them can be found again. | M129 | done (this pass) |
| R166 | Choosing a suggestion from the "other ideas" flow must not make the recipe vanish. It stays reachable. | M129 | done |
| R167 | A chosen idea becomes that day's recipe and stays as a candidate. After cooking it, the user can choose to save it permanently, then or later. | M129 | done |
| R168 | Once an idea is chosen, the full recipe shows: required ingredients and preparation instructions. | M129 | done |
| R197 | Recipes and suggestions put health first: less red meat and as many whole foods as possible. | M147 | done |
| R252 | A way to discard all 3 generated ideas ("other options") at once without generating a new set. Afterwards only the log remains on the page. | M181, M187 | done |
| R260 | For a chosen meal (e.g. pasta), the app suggests exact gram weights per component (grams of pasta, grams of sauce) so Kami stays within her calorie goal while keeping her existing deficit-cushion setting. She weighs portions on a food scale. | M184, M187 | done |
| R263 | Portion guidance also applies to Chase and uses natural units. For pizza, for example, it says how many slices (and how many wedges of a side) he can afford given where he is for the day. | M185 | done |
| R292 | Put the 3 builder links (get ideas, saved for later, idea log) together in a section titled "choices". | M215 | done |
| R298 | The "saved for later" and "idea log" links in choices have no icon; each is a plain line. (Get ideas keeps its swirl, R308.) | M216 | done |
| R308 | "Get breakfast ideas" (get ideas, for any meal) has the swirl icon. | M223 | done |

### Cookbook and recipes

| # | Request | From | Status |
|---|---|---|---|
| R5 | Diet rules are switchable rule sets: a 30-day Whole30 phase, a long-term Mediterranean/DASH/Blue Zones phase, and a heart-health layer that is always on for Chase. *(replaced by R29: replaced by one house rule set, Whole30*, with no phase switch.)* | M1 | replaced |
| R6 | Every recipe shows a compliance badge for each rule set, naming the failing ingredient and a swap. *(replaced by R27 and R34: no badges or separate section. A one-line swap note sits on the offending line, and a toggle switches between As written and Whole30*.)* | M1 | replaced |
| R7 | Gather a starter recipe library from reputable web sources (Mediterranean, DASH, Blue Zones, Whole30), saving title, source link, ingredients, steps, servings and nutrition. *(replaced by R32: every gathered recipe is removed. The cookbook holds only Chase's own imported recipes.)* | M1, M7 | replaced |
| R8 | Import the household's own recipes by pasting text or a link, always keeping the source link. | M1 | done (this pass) |
| R9 | A pattern-based recipe builder: describe a dish (e.g. a hearty vegetable goulash with no bouillon) and get an original recipe built from a vegetable base, a protein, a healthy fat and flavour builders. It draws on a library of whole-food flavour builders for savoury depth without bouillon. | M1 | done |
| R10 | Two-person portions: a shared recipe splits into two plates, each sized to that person's targets. Each plate shows calories, protein, fiber, sodium and saturated fat. | M1 | done (this pass) |
| R11 | Simple add-ons or swaps let one base meal fit both people. *(replaced by R100: the add-on feature (e.g. salmon added to oatmeal) is removed entirely.)* | M1 | replaced |
| R17 | Always show sources for recipes and product claims. | M1 | done |
| R21 | Recipes follow the Noods Cookbook app: each lands in one clean layout to cook from (tags, title, source, times, ingredients and steps you tick off, servings scaler, cookbook search). | M3 | done |
| R24 | Chase can say by voice what they want changed in a recipe, and the recipe is updated to match. | M5 | done |
| R26 | The recipe builder builds, and can save, only meals that comply with DASH, whole-food, Mediterranean and Blue Zones eating (and now the Whole30* house rules). | M8 | done |
| R27 | No separate substitution or diet-check section. When a recipe line breaks the rules, a short note on that same line gives the easy swap that fixes it, in one plain sentence. | M1, M9 | done (this pass) |
| R28 | Chase can look at a recipe and agree to it. The app then shows a version that satisfies Whole30*, Mediterranean, Blue Zones and DASH at once. | M9 | done |
| R29 | One house rule set called "Whole30*": Whole30 whole-food eating, but beans are allowed, oats/muesli are allowed (including the Red Mill muesli with dates and raisins), and Ezekiel bread is the allowed bread. No other grains. | M9 | done |
| R30 | Specific meals and recipes Chase names can be marked as allowed exceptions to the rules. | M9 | done |
| R32 | Remove every recipe that was in the app (the gathered starter library), so the cookbook holds only their own recipes. | M10 | done |
| R33 | Import Chase's exported Noods PDF recipes exactly as written, each one only once even when a file was sent twice. | M10, M11, M12 | done |
| R34 | Each imported recipe has a button that toggles between the original as written and its Whole30*/DASH version, showing how to change or augment it. The original is kept. | M10 | done |
| R44 | Two plates must be clear: what it is for, what the chips mean, and how each person's serving is sized. A partner's serving must never be larger for no visible reason (it was, because Chase had no target set). | M21 | done (this pass) |
| R65 | The app tunes recipes and portions to reach each person's chosen outcome, balancing between Chase and his partner. | M40 | done (this pass) |
| R72 | A recipe import or scan captures the recipe's real size (servings/yield). A missing or implausible serving count is never silently copied or replaced with a default. | M45 | done (this pass) |
| R75 | While cooking or logging a recipe, each ingredient amount can be adjusted with + and - to what was actually used (e.g. 2 tbsp butter instead of the 6 written), so the logged calories are correct. | M47 | done |
| R85 | Approved improvements that were deferred. (1) Recipes store nutrition per ingredient, so as-cooked changes and scaling update the numbers instantly without another Claude call. (2) The pantry tracks quantities, cooking subtracts what was used, and the shopping list buys only the shortfall. (3) A real-use shakedown with real photos and data. | M62, M67 | partly |
| R209 | The divider lines on the Cookbook page are too thick. Make them narrower. | M156 | done |
| R245 | Each Cookbook recipe is a single short line holding only its title, not a tall row. Details appear only after opening it. | M181, M187 | done |
| R246 | Optionally show something fun next to a recipe title, such as a cuisine/nationality flag. *(replaced by R281: he hates the recipe icons. Remove them and show titles only.)* | M181, M187 | replaced |
| R281 | Remove the icons (flags/emoji) from recipes and show only their titles. | M201 | done (this pass) |

### Plan and weekend steps

| # | Request | From | Status |
|---|---|---|---|
| R13 | Weekly plans have variety: proteins, cuisines and vegetables rotate, and no dinner repeats within a week. Plans include batch-cooking suggestions (e.g. a weekend stock) and planned leftovers. | M1 | done (this pass) |
| R36 | The planner keeps building the whole week at once. | M15 | done |
| R37 | The week planner looks at liked recipes and the cookbook, infers what they enjoy, and uses that to choose and invent meals. | M15 | done |
| R73 | Week planning reads each partner's goals and what is in the pantry, not only the cookbook, and says so while it works. | M46 | done |
| R77 | "Plan the week" plans only the days and meals still ahead, never days that have passed. | M54 | done |
| R79 | Building the week plan takes leftovers from meals already cooked into account. | M54 | done |
| R86 | A meal named as leftovers (e.g. "leftover goulash") is the rest of an existing recipe. "Build that recipe" must not generate a new recipe for it. It links to the original recipe, uses that recipe's numbers when eaten, counts against the leftovers, and adds nothing to cook or buy. | M63 | done (this pass) |
| R95 | The week view makes it easy to see who (Chase or Kami) ate what at each meal, including what each person ate instead of the plan, in a graceful two-person display. | M74 | done |
| R116 | Redesign the Plan page (each day with its meals) to suit two people using it. | M86 | done |
| R117 | Tapping a meal slot (e.g. breakfast) does not show a dropdown of all recipes. It opens a page that favours things eaten before: recent foods first, then leftovers, then recipes they would eat. Each can be slotted in quickly. | M86 | done |
| R159 | Plans have an easy, clear way to clear or delete a planned meal or a whole planned day. | M127 | done |
| R210 | Fix the Plan page's errors first, before any feature changes, and make sure it works correctly. | M157, M159 | done (this pass) |
| R211 | Planned meals show their calories at a glance on the plan, and in full when drilled into. | M159 | done |
| R212 | When building the week ("fill dinners" / "plan week from your taste"), per-meal calorie parameters (breakfast X kcal, dinner the most, and so on) act as guardrails so planned meals don't go overboard on calories. | M159 | done (this pass) |
| R213 | On Plan, the meal letter shows underneath the little bullet. It should sit next to it. | M161 | done |
| R216 | Drilling into a planned (forecast) meal shows that recipe with all its macros, not the cookbook. | M161 | done |
| R217 | A planned meal offers: regenerate this one, a "make these changes" field, and "I don't want this" / "I do want this". | M161 | done |
| R218 | In the planned-meal drill-in, cookbook and previous-meal suggestions, if shown at all, sit below the full recipe and macros. | M161 | done |
| R255 | Weekend rhythm: Saturday and Sunday are the shopping days and the days to choose the next week's meal plan, which they then plan and cook. | M182, M187 | done |
| R275 | Tapping "add what fills your gaps" on Today's weekend checklist runs the job in place with a loader on that line. The user stays on Today: no forced navigation to Shop and no second press there. | M199 | done |
| R283 | In the weekend checklist (choose next week's meals / build the week's list / add what fills your gaps), replace the empty circles with swirls and add ">" to show each line can be tapped. | M208 | done |
| R285 | On the Plan page, "plan the week from our taste" and "fill dinners from saved" become swirl links with underlined text and ">" instead of filled buttons. | M209 | done |
| R286 | Replace the C/K letter badges on each Plan meal row with chips. | M210 | done |
| R306 | Keep the weekend 3-step block (swirl + underlined link + ">") as it is; it is the model for similar lines. | M221 | done |

### Pantry

| # | Request | From | Status |
|---|---|---|---|
| R46 | Take panoramic photos of grocery receipts to update the Pantry. | M23 | done |
| R47 | Receipt capture is really easy: as few taps as possible, and reading starts automatically. | M24, M25 | done (this pass) |
| R48 | Receipt scanning handles a long receipt shot as 2-3 overlapping photos, and several stores from one trip, in one batch. | M26 | done |
| R66 | Recipes and plans are checked against the pantry to show what is on hand and what needs to be ordered. | M40 | done (this pass) |
| R74 | Scan product UPC barcodes. | M47 | partly |
| R81 | "Turn up the gas" on the pantry: make it impressive enough to wow. | M58 | partly |
| R101 | Pantry product scanning: photograph many products front and back in one go. The app OCRs them, captures name, ingredients and nutrition facts, and adds each product as a pantry card with its photo. | M80 | done |
| R102 | Each pantry item shows a bar of how much is left, which goes down as the food is used. | M80 | done (this pass) |
| R108 | Pantry moves out of Plan/Shop into its own tab in the bottom bar. | M85 | done |
| R109 | The photo-capture workflow for adding pantry items is complete, pushed and live right away, ready for a full cupboard scan. | M85 | done |
| R110 | Keep the fridge/freezer/cupboard shelf cards, but give each a different colour instead of all blue. | M85 | done |
| R111 | Tapping fridge, freezer or cupboard opens a well-designed view of that shelf's items with their photos. | M85 | done |
| R112 | Chase and Kami both upload pantry photos. Each item records who added it, and simultaneous scanning does not conflict. | M85 | done |
| R113 | Revert the newly redesigned fridge/freezer/cupboard shelf cards to the earlier versions he liked, still in distinct colours. | M86 | done |
| R124 | White-border item photos hug the item itself like a cut-out sticker instead of a rectangular frame. *(replaced by R176: the cut-out looked bad and was reverted. Photos are centred on the item instead (R177, R207).)* | M93 | replaced |
| R160 | Pantry items have an easy, clear way to remove or delete them. | M127 | done |
| R171 | Pantry scanning handles a packaging (front) photo and then a nutrition-label photo per item, and captures everything needed from both. Check the flow before his full restock. | M133 | done |
| R172 | The current pantry can be emptied to start fresh before a full rescan. | M133 | done |
| R173 | "Stickerize" pantry photos straight away: outline the item itself with a white border. *(replaced by R176: the cut-out was reverted.)* | M134 | replaced |
| R174 | Batch scanning: item 1 photos, next, item 2 photos, next, and so on, many items in one session without the flow ending after each item. | M134 | done |
| R175 | Pantry photo stickers match the drawing-album stickers: find the item's edge, cut it out, white border. *(replaced by R176: the cut-out looked bad and was reverted.)* | M135 | replaced |
| R176 | Revert the cut-out sticker effect on pantry photos. | M136 | done |
| R177 | After a pantry photo is taken, centre the item and use the centred image as the thumbnail (without over-cropping, R207). | M136 | done |
| R178 | Apply the same photo treatment retroactively to every photo already in the pantry. | M137 | done |
| R182 | Redesign the pantry item card shown when an item is tapped. It presents the nutrition-label details captured from the label photo in a reader-friendly, easy-to-scan layout. | M138 | done |
| R183 | A pantry item has an "order again" action that sends it to the shopping cart. | M138 | done |
| R206 | Add unlabelled produce (e.g. watermelon, banana, avocado, onion) through a produce section or a quick one-scan flow, with counts for several of the same item. | M154, M161 | done (this pass) |
| R207 | Centring crops too tightly, sometimes to just the label. Re-process all pantry photos, existing ones included, so they show the whole item without losing the photo and are never zoomed in on only the label. | M155 | done (this pass) |
| R215 | Items that need only one photo (eggs, milk, juice, produce) can be added with a single picture, skipping the front-and-label scan (e.g. a one-photo section beside the two-photo one). | M161 | done |

### Shop, cart and budget

| # | Request | From | Status |
|---|---|---|---|
| R12 | Product/brand finder. It accepts a product link, a label photo or a plain request, reads the ingredient list, judges it against the rules and suggests cleaner alternatives. It shows which nearby stores for their zip code carry the product (Vons, Trader Joe's, Whole Foods, Sprouts, Target), with product-page links. | M1 | done (this pass) |
| R14 | A plan becomes a shopping list grouped by store section and merged across recipes, with quantities, estimated cost and the store where each item is available. | M1 | done (this pass) |
| R69 | Find (product check) works inside the app and never leaves it for an outside website. | M43 | done |
| R254 | Using what is in the pantry, the app suggests shopping-cart items (fruits, vegetables, etc., e.g. "buy some eggplant") to fill pantry gaps and support a fuller diet. | M182, M187 | done |
| R256 | Shopping suggestions are driven by each person's macros, trends and goals: the items each of Chase and Kami needs to support their goals. | M182, M187 | done |
| R257 | Show a Venn diagram of what Chase needs vs what Kami needs, limited to foods within their preferences. *(replaced by R261 removed it, then R265 brought it back on the Shop page using his hand-drawn Venn.)* | M182, M187 | replaced |
| R258 | Suggestions take meal timing (breakfast, lunch, dinner) into account, along with what is already in the pantry for those meals. | M182, M187 | done |
| R261 | Undo/remove the Venn diagram. *(replaced by R265: he wants the Venn back on Shop, using his own drawing.)* | M185 | replaced |
| R265 | Bring the Venn diagram back on the Shop page, drawn with his hand-drawn rings instead of two geometric circles. His wants and her wants build the list, and the middle shows shared items. | M190, M192 | done (this pass) |
| R267 | Show the Venn drawing the normal way (circles side by side), not flipped or rotated. | M195 | done |
| R268 | The Venn names/labels use the app's mono font, not Comic Sans or any comic-style font. | M196 | done |
| R269 | "Build the week's list" / build the cart added only a couple of items. It must build a full list. | M197 | done |
| R272 | Honour specific preference items exactly. "Japanese sweet potato" (and Japanese yams, shiitake mushrooms) must not become generic "sweet potato". | M198 | done |
| R276 | While the gap-fill job runs, the Shop page also shows the loader and then the results, so the finished cart is there when he visits later. | M199 | done |
| R277 | Gap-filling must not undershoot. It fills every gap it finds, like the earlier run that produced roughly $200+ of items; going over the stated budget is acceptable. | M198, M200 | done (this pass) |
| R278 | Suggestions stay a simple check-off list, not an expanded list. | M200 | done (this pass) |
| R279 | Don't group suggestions into "for Chase" and "for Kami" sections. At most, put a small chip next to an item that supplements one person's diet. | M200 | done |
| R280 | Make gap-fill/shopping work better and more gracefully, make clear how the suggested items were arrived at, and add quality-of-life enrichments. | M200 | done |
| R287 | Fix the Shop page layout: move "ideas to fill our gaps" directly under "build the week's list", and the store picker up near the title instead of floating between the links. *(replaced by R309: still laid out weirdly; restated with the store picker beside the title and tabs and the gap removed.)* | M211 | replaced |
| R309 | Keep the store picker ("at Whole Foods ⌄") but fix the Shop layout: put the picker beside the title and tabs, move the build-list and ideas links up under the tabs, and remove the empty gap left behind. | M224 | done |

### Us page, notes, drawings and stickers

| # | Request | From | Status |
|---|---|---|---|
| R92 | A place where Chase writes Kami a cute message (and she him). The other person sees it the next time they open the app. | M71 | done |
| R93 | Restyle the note "like your drawing": no yellow paper or tape. The message sits on the page in the drawing's indigo ink, with the small heart from his drawing. Use no handwritten lettering (R284). | M72 | done |
| R119 | Sticker and drawing features like the reference app's (delivered through R136, R139, R147 and R149). | M90 | done |
| R136 | A shared drawing space where Chase and Kami draw back and forth. Each sees the other's strokes when they open the app. (It started in the note box area; it now lives at the bottom of Settings, R240.) | M109 | done |
| R139 | Add different brushes to the drawing space: pen, marker, crayon, highlighter. | M111 | done |
| R140 | The drawing space is borderless and confined to the lower part of the Today page (the bottom of the page is the floor). The whole area except the fields is drawable. *(replaced by R169 then R240: first moved lower to avoid accidental drawing, then moved to the very bottom of Settings. It stays borderless and minimal.)* | M111 | replaced |
| R144 | Keep and improve the much-loved drawing feature, which gained colours, sizes and an eraser. *(replaced by R147: reverted to the earlier, simpler drawing area with fewer options.)* | M114 | replaced |
| R147 | Revert the drawing area to the earlier, simpler version: four brush text links (pen, marker, crayon, highlighter), undo and clear mine. No colour dots, size dots, eraser or squiggle icons. | M118 | done |
| R148 | Remove the faint silhouette (the "C ♥ K I love you" drawing) from the drawing space, which is plain paper until someone draws. | M119 | done (this pass) |
| R149 | Drawings they like can be saved as stickers into a shared album: cut out with a white edge, viewable and removable. | M120 | done |
| R169 | Move the drawing area a bit further down the page so it isn't pulled up and drawn on by accident. *(replaced by R240: the drawing section moved to the very bottom of Settings.)* | M131 | replaced |
| R225 | The doodle/drawing never takes the person's chosen colour. It is always the original blue ink plus the yellow highlighter. | M170 | done |
| R240 | Move the drawing section to the very bottom of the Settings page. Drawing is only done or edited there. | M181, M187 | done |
| R241 | A drawing made in Settings can be shared with the other person, and then shows on their Today screen as a cute little sticker. | M181, M187 | done (this pass) |
| R242 | The drawing pad is minimal, drawn with a finger, and stays put while drawing; the canvas and page do not move (dictated wording garbled). | M181, M187 | done |

### Settings, profile, preferences and import

| # | Request | From | Status |
|---|---|---|---|
| R1 | The household is two people (Chase and his partner). Each has an editable profile, and every recipe and plan respects both profiles at once. | M1 | done |
| R4 | Shared household preferences are stored and editable: likes and dislikes, allergies and hard no's, favourite cuisines, cooking-time limits, weekly budget and zip code. | M1 | done |
| R31 | The rules algorithm favours whole foods as far as is beneficial, while allowing what makes whole food palatable for both (beans, oats, other liked items). The allowed list is extendable. | M9 | done |
| R106 | Settings holds a detailed per-person taste profile that may be "super specific", including how foods are prepared (e.g. eggs scrambled, egg whites, large eggs, sunny side up). It feeds the suggestion engine. | M84 | done |
| R107 | Settings asks what kitchen equipment and utensils the household has, and suggestions and recipes use the answers. | M84 | done |
| R121 | Each person's preferences list many more fruits and vegetables, each of which can be marked include or exclude. Excluded items are never suggested. | M93 | done (this pass) |
| R122 | The preference interview is much more exhaustive, so the app can build better dishes. | M93 | done |
| R202 | Kami can export everything from her long-used tracker app and import it here. Her history and trend carry over without loss and feed the graphs. The importer is ready for her to use. | M151, M156, M171, M178 | done (this pass) |
| R203 | The profile (Chase or Kami) is bound to the device/account, so Kami's phone always shows Kami and never Chase, 100% of the time. | M151 | done (this pass) |
| R219 | Each user (Chase and Kami alike) chooses their own colour from cute, fun colours that aren't girly. | M163 | done |
| R221 | Settings must not show every setting for each user all the time. Collapse or tidy the page so it isn't messy. | M165 | done |
| R222 | The colour picker appears 3 times per person. Show it once. | M168 | done |
| R224 | The colour-choice dots are too big. Use smaller chips. | M169 | done |
| R236 | Kami's imported data was doubled: a "day total (imported)" entry sat on top of the item entries. Fix all her data so each day counts once, and never double-count day totals with items. | M180 | done (this pass) |
| R237 | Use her three CSV exports (saved foods, daily summary, food log) to clear and reload her data. The importer understands that format. | M180 | done |
| R273 | The preferences field has more room. Typing an item and a comma turns it into a chip, more items can keep being added, and each chip has an X to remove it. | M198 | done |

### Design language, icons and typography

| # | Request | From | Status |
|---|---|---|---|
| R22 | Make the app look like the Noods app and stop it looking busy: ivory page, a single indigo ink, a serif for titles, a mono/typewriter face for text, no cards or coloured badges. (The 1 Good Thing direction was layered on later, see R143.) | M4 | done |
| R41 | Restyle the app with Chase's Soft Focus Design System. *(replaced by R42: reverted ("nope sorry please go back").)* | M18 | replaced |
| R42 | Undo the Soft Focus restyle and return to the previous Noods-style look. | M19 | done |
| R43 | Keep the app's look, but use Soft Focus for thoughtful flair and iconography across many different things, with a clear design direction. *(replaced by R56: all Soft Focus visuals removed. Iconography became his own hand drawings (R131).)* | M20 | replaced |
| R49 | The Soft Focus illustrations and animations are disliked and too large. Replacements must be smaller and better. *(replaced by R56: the visuals were removed altogether.)* | M27 | replaced |
| R50 | Audition new Soft Focus animations, going back to the design system and pushing hard. *(replaced by R56: the visuals were removed.)* | M27 | replaced |
| R53 | Illustrations/animations match the food: one per ingredient type, plus kitchen objects (boxes, utensils, appliances). *(replaced by R56: Soft Focus visuals removed.)* | M28 | replaced |
| R54 | Illustrations must actually depict the foods. *(replaced by R56: Soft Focus visuals removed.)* | M30 | replaced |
| R55 | Audition look C (soft photos) was the best but must be improved. *(replaced by R56: Soft Focus visuals removed.)* | M32 | replaced |
| R56 | Remove the recently added Soft Focus visuals. They look bad and the design system was not applied well. | M34 | done |
| R62 | Keep the fonts, but scale all type down because it was too large. (R321 later nudged links and text slightly back up.) | M37 | done |
| R67 | Fun, subtle animations in the style Claude uses. | M41 | done |
| R87 | Bring back the small yellow "NEW"-style stamp as a pop of colour (e.g. on new ideas or new pantry items). | M65, M66 | done |
| R88 | Flair from his screenshots: (1) a tilted yellow starburst "Day N" seal beside the date on Today, counting the Whole30* day, with the number in his hand-drawn digits; (2) a warm coral star marking favourite recipes in the cookbook. | M68, M112, M115 | done |
| R90 | Rename the app "Kami & Chase tracker" everywhere (header, title, food log heading, backup). *(replaced by R151-R153: renamed "C ♥ K", then "lo(k+c)ve".)* | M70 | replaced |
| R91 | Put his hand drawing (the table/sun/heart sketch of him and Kami) at the top of the app as a large image in the app's ink. *(replaced by R129: the drawing becomes a small header glyph.)* | M70 | replaced |
| R120 | The restyled pill buttons look weird. Revert them to the previous squared key style. *(replaced by R125: no round buttons; actions become plain text links ending in ">".)* | M91 | replaced |
| R125 | No round or pill buttons. Plain text links are an acceptable way to show actions. | M94 | partly |
| R128 | Place his and Kami's hand drawings inside the app (M97 sent a framed smiling portrait with a hand touching it, and stick figures "C ♥ K I love you"; more will come). | M95, M97 | done (this pass) |
| R129 | The table/sun drawing of him and Kami becomes a small glyph (a header mark), not a large image. | M95 | done |
| R130 | Drop the card container design (e.g. the food log card on Today). Things look simpler, without cards. | M100 | done (this pass) |
| R131 | Use his hand-drawn icon set: swirl, plus, minus, check, circle, digits 0-9 and the "exploding" rays. Iconography is small hand-drawn marks in his style, not stock icons. | M95, M101, M103 | done (this pass) |
| R132 | Circle, check and rays work together as the tick: unticked is his circle, and ticked is the check in the circle with rays. The swirl is reserved for loading. | M105 | done (this pass) |
| R133 | The ticked state must not render as a filled square. | M107 | done |
| R134 | His drawn minus is the same size as the plus, not huge, and his drawn plus works as a real button. | M107 | done |
| R141 | The big number on Today (calories left) is built from his own hand-drawn digits. | M112 | done |
| R142 | Use his hand-drawn alphabet sheet as the app's lettering (headings, meal names, names, notes). *(replaced by R145: the alphabet was reverted and only the digits kept. R284: no handwritten text at all.)* | M113 | replaced |
| R143 | Study the "1 good thing" app and update the whole app to match it: a near-empty home, short lowercase lines, links ending in ">", tiny drawn icon plus words, no boxes or outlines (soft tinted shapes), and Settings as rows of drawn icon + label + value. Apply the same treatment to Cookbook, Plan, Pantry, Shop and Us, not only Today; at v64 only Today had been done. | M114, M189 | partly |
| R145 | Revert his handwritten alphabet so letters return to the earlier typefaces. His drawn digits stay (big number and Day seal). | M115 | done |
| R150 | Remove wavy lines (rules, dividers, underlines). Lines that show or track values (progress bars, meters, charts) are straight. | M121 | done |
| R151 | Come up with a better name than "Kami and Chase tracker". *(replaced by R152: named "C ♥ K".)* | M122 | replaced |
| R152 | Name the app "C ♥ K". *(replaced by R153: renamed "lo(k+c)ve".)* | M123 | replaced |
| R153 | The app's name, in the header and the page title, is "lo(k+c)ve". | M126 | done |
| R155 | The select/check-off tick appears in place at the same size, with no jump or bounce. | M124 | done (this pass) |
| R161 | Make the swirl a bit smaller than the enlarged version. | M127 | done |
| R162 | The swirl animation spins the wrong way. Reverse its direction. | M127 | done |
| R208 | Each user has their own unique colour, and everything belonging to that user is shown in it, so Kami can tell which items are hers. | M156 | done (this pass) |
| R220 | Use the palette from his coolors.co screenshot for person colours (medium blue, light teal, golden sand, salmon pink, lilac). *(replaced by R223: rejected as dull/"eastery". Use 5 energetic colours including the standard blue.)* | M164 | replaced |
| R223 | Offer exactly 5 person colours, with the app's standard blue as one of them. They are energetic and fun, not dull or pastel/Easter-like. | M168 | done |
| R226 | Keep purple, green, orange and red, but adjust their shades so they don't clash with the app's blue. | M170 | done |
| R253 | Redo the previous pass (log tab removal, deficit, drawing move, cookbook rows); its design looked really off. | M182, M187 | done |
| R262 | Re-review everything built while the Opus model was in use and make sure it is visually correct and well done. | M185, M189 | done (this pass) |
| R282 | Use Chase's hand drawings (Venn rings, water cup, carrot, blueberries, and the apple at the time) around the app; more will follow. The apple was later dropped (R316). | M202 | done |
| R284 | Remove handwritten text (e.g. the handwritten "left to eat today") and use the normal typeface. Handwritten numbers are fine. | M208 | done |
| R295 | The food-log link shows the apple drawing. *(replaced by R316: the apple is out. Food log uses the carrot and "what did you eat?" uses the blueberries.)* | M215 | replaced |
| R297 | Make everything much shorter and more condensed; the last pass made things larger. | M216 | done |
| R300 | Use the second apple drawing (the better one). *(replaced by R305, then R316: a newer apple, then the apple dropped.)* | M217 | replaced |
| R301 | Use the carrot and blueberries drawings in the app as flair (now assigned per R316). | M217 | done |
| R302 | Normalise all icons/drawings so they are proportional to each other (e.g. the cup and the fruit look the same size). | M218 | done |
| R303 | Drawings and icons are never placed in headers or headings. | M218 | done (this pass) |
| R304 | Icons are only ever used as "(icon) underlined Text >", sized in proportion to the line. | M219 | done (this pass) |
| R305 | Use the newest apple drawing. *(replaced by R316: the apple is out entirely.)* | M220 | replaced |
| R314 | Use his new drawing (a notebook/book) as the food log icon. *(replaced by R316: the book is out; the food log uses the carrot.)* | M227 | replaced |
| R316 | Icon assignments: "food log >" uses the carrot and "what did you eat? >" uses the blueberries. The apple and the book are no longer used. | M228 | done |
| R319 | Give the drawn icons a white sticker-style border. | M231 | done |
| R321 | Make the links and text slightly bigger than they are now (at M234). | M234 | done |

### Platform: iPhone, voice, photos, loaders

| # | Request | From | Status |
|---|---|---|---|
| R20 | The app is a private claude.ai Artifact page, not a standalone hosted web app. | M2, M8 | done |
| R23 | Chase can log or update what he has eaten by voice. | M5 | done (this pass) |
| R25 | Pull daily steps from their health apps into movement tracking. Optional and deprioritised: finish all planned work first. | M6, M7 | open |
| R57 | The page loader is a classic round circle, not a squashed oval. *(replaced by R127: the loader became Chase's hand-drawn swirl.)* | M35 | replaced |
| R63 | Add haptic feedback. | M39 | done |
| R94 | Text fields (food log, note, describe a meal, pantry, ask boxes) have a microphone/Speak button that dictates speech into the field. Known limit: a page may not be able to switch on the mic on iPhone or in the Claude app. | M73 | done |
| R118 | Photo capture feels like the reference app's camera: a cute, simple capture screen with a hand-drawn frame. | M88 | open |
| R127 | The loading indicator/animation is his hand-drawn swirl. | M95, M105 | done |
| R154 | Tapping anything must not make the page blink, flash or look like it refreshes. Only the part that changed updates, in place. | M124 | done |
| R156 | The swirl loader actually shows while Claude is working; he had never seen it. | M124 | done |
| R271 | Starting the list build from Today sent him to Shop with no visible loader, so he waited without feedback. A loader must show while it works. | M198 | done (this pass) |
| R299 | Opening "what did you eat?", or any other page, must never resize or zoom the page on iPhone. Page size is protected on every page. | M216 | done |

### Data, maths and privacy

| # | Request | From | Status |
|---|---|---|---|
| R16 | Never invent nutrition data or store availability. Say when something could not be confirmed. | M1 | done |
| R18 | The app says it gives general wellness guidance, not medical advice, and suggests checking with a doctor about specific heart-health targets. | M1 | done |
| R40 | Review the whole app and fill feature gaps, obvious quality-of-life wins and usability improvements. | M17 | done (this pass) |
| R45 | Go through the whole app for errors, inconsistencies and anything out of place or faulty, and patch everything found. | M22, M42 | done (this pass) |
| R70 | Macro and calorie maths are correct. A whole-batch total must never be shown or logged as one serving. | M43 | done |
| R71 | Run a fresh full code review, patch everything it finds, then publish (repeated rounds). | M44, M50, M51, M57 | done (this pass) |
| R84 | Approved improvement list, first part. (1) Two phones never overwrite each other: log entries, pantry items, shopping items and the plan save as separate records (the week plan was still one shared record after M67). (2) Backup covers all data. (3) Today is trimmed. (4) A short first-run setup checklist (your details, partner's details, a few recipes, the kitchen, this week's plan) shows until done or hidden. | M62, M67 | partly |
| R97 | Ezekiel/sprouted-grain bread is never flagged as potentially bad. Sprouted grains pass. | M78 | done (this pass) |
| R98 | Food verdicts judge a food as a whole against others of its kind (e.g. sprouted-grain bread vs breads with additives or bleached flour), not by matching single ingredient words. Quantity, macros and sodium still count within reason. Interview Chase and explain back how foods are judged. | M78 | done |
| R179 | Daily calories, protein, sodium and the other macros come from TDEE adjusted for his heart-health, DASH and Mediterranean lean. They are calculated accurately and show the same values everywhere. | M137 | done (this pass) |
| R184 | Pantry, TDEE, food logging, steps and water are all factored together into the numbers; none stands alone. | M138 | done (this pass) |
| R185 | Sodium keeps a heart-healthy upper limit and also a safe minimum floor. The app flags intake that is too low (electrolytes, water retention), so the target strikes a balance. | M138 | done |
| R186 | Audit every calculation and all balancing in the app. Fix errors immediately and present numbers clearly. Make small QoL or logic improvements that don't change things in a large way, and report what changed. There should be no errors anywhere. | M138, M150, M156 | done (this pass) |
| R214 | Go through the whole app recursively and confirm that the code and calculations are correct and every screen looks and behaves as expected. | M161 | done (this pass) |
| R234 | Run a brutal AAA critic that exhaustively grades each feature and the app out of 10. Nothing passes until it scores at least 8.5/10. | M179 | partly |
| R266 | Check the whole app (with Playwright if needed): all equations and calculations balance and are correct, and every feature and button works. | M189 | done (this pass) |
| R289 | Run agents to verify that every calculation app-wide is correct and that no errors are throwing values off. | M212 | done (this pass) |

## Since the record was built (after M236)

- **Sticker edge on the big number** (M237): the hand-drawn calories number has the same white sticker edge as the icons, a little thicker for its size; in dark mode its digits keep a deep ink. Done.
- **Text a notch bigger; the number in a sentence** (M238): all text about 11% larger, the hand-written number kept at its size and set inside a one-line summary of the day ("1,090 left to eat today, kami. 800 eaten of 1,890 so far, 75 g of protein to go."). Done.
- **Lines through the digits** (M239): hairline seams inside the hand-drawn font (the 5 is built from two pieces) showed through the sticker edge; a thin ink outline closes them on every hand-drawn number. Done.
- **"A touch smaller"** (M240): the number in the sentence went from 47 to 40 px, and the sentence was approved ("really neat"). Done.
- **Patch every hole** (M241, M243): browser bug hunts across every area found 91 defects (36 in logging and the tracker, 55 in ideas, recipes, plan, shop, import, settings and layout); every one was reproduced independently, fixed and checked. The audit's open items were built in batches the same way (see the git log for Nov 30).
- **How many cans** (M242): every pantry item has a count ("Chickpeas × 3"): a how-many stepper on its page, a how-many field when scanning so one scan covers every can, a re-scan or restock adds to the count, the next one opens when the open one runs out, and used up takes one off with undo. Done.
- **Recipes that actually cook** (M244): a suggested oat, banana and milk "skillet cake" never set. Every generated recipe must follow a proven recipe with real ratios, technique, heat, times and doneness cues, never rely on a missing binder, and pass a test-kitchen check; "it didn't work >" feeds failures back. Published in version 144.
- **Grey buttons stay; camera, barcode and Health steps not now; goals as settings for both** (M245): answered in the app's questions.
- **Pages jumping when scrolling up** (M246): background redraws snapped the scroll back mid-glide on iPhone. Fixed: redraws wait until scrolling stops, and pantry photo re-centring saves once. Published.
- **Whose phone, at the top; plain icons** (M247): a chip beside "us" shows "chase's phone" or "kami's phone"; each phone remembers its own choice, which wins over the signed-in account. The white sticker edge is off the link icons (kept on the big number). Published.
- **Log a recipe; a more readable recipe card; link flair** (M248): "add to my food log >" on the recipe card (whose plate, which meal, sized plates, undo), actions as (icon) underlined links, one-line times, numbered steps. Published in version 140.
- **The "what did you eat?" page** (M249): three options as links (recent, saved foods, ask claude with the swirl), a clear "log it" button, and the "save to my foods" checkbox back. Published in version 144.
- **Retire the tracker view** (M250): only "ours" for everything, both people, every calculation checked; Kami's stored data untouched, her stored weigh-ins kept on the chart. Published in version 144; kept from it, on the app's own numbers: the daily briefing and the deficit card with the week's cushion.
- **"Both of us" chip** (M251): a normal chip with a dot in each colour, not a two-colour split. Published in version 144.
- **A banner photo on recipes** (M252): add, change or remove it, with undo. Published in version 140.
- **Everything outstanding, listed and worked through** (M253): see notes/outstanding.md, kept current.
- **Recipe actions in one place; "log it" finishes a recipe** (M254, M255): the recipe's actions sit under its title with no copies at the bottom; "done cooking" and its hovering bar are gone, and "log it" marks the recipe cooked and takes what went in out of the pantry. Published in versions 140 and 142.
- **"Had lately" updates, newest first** (M256): published in version 140.
- **Plan: logged meals as short lines** (M257): one line per person, full width. Published in version 141.
- **Clear the idea log** (M258): two taps, with undo. Published in version 142.
- **Pantry-covered items stay off the shopping list** (M259): one quiet line says what was left off. Published in version 143.
- **Daily briefing and deficit card kept from the tracker** (M260): rebuilt on the app's own numbers. Published in version 144.
- **Pantry-aware logging** (M261): describing what you ate matches each thing to the pantry item it came from, uses its label, draws it down, opens the next can, warns when running low and offers "add to the list"; undo restores both. The pantry is searchable from "saved foods" with ¼ to 2 servings (M268). Published in version 147.
- **Practical suggestions, meal sizes and a tuning loop** (M262, M263, M264): per-person schedules, the whole pantry checked, utensils, tastes, what was eaten and leftovers; "tune these >" with lasting rules; finer, looser meal sizes; a looping set of judges and a builder until suggestions are real-world quality. Running.
- **The household's heart framework** (M265): Chase's own research package (a Blue Zones and heart-focused framework, a 7-day menu, and evidence tables built with OpenEvidence) guides every suggestion: the main-meal slot formula, per-person per-meal sodium and saturated-fat budgets after what's already eaten, steering toward legumes, nuts, greens, viscous fiber and fish, flavor without salt, and extra energy from unsaturated fat or intact starch. It yields to the Whole30* switches, the pantry, time and equipment. Medical sections (lipids, statins, calcium scores) stay out of the app. Being folded into the tuning loop.
- **Number fixes from the independent check** (M266): "surplus" instead of a negative deficit, one week's deficit everywhere, the morning weigh-in on the weight page, one trend, past days' targets from their own calories, plate notes matching their figures, both formulas named; no "lens" wording. Published in version 145.
- **Simple, wholesome, from the pantry** (M267): suggestions favour few ingredients (snacks 2–3, breakfasts 3–5, mains about 4–7), easy preparation (assemble, one pan, air fryer, one pot), and whole foods they already like (yogurt, blueberries, oatmeal, honey, carrots, hummus, zucchini chips, avocado); only what's in the pantry. This comes before the heart framework, which only nudges a simple dish (olive oil over butter, add a vegetable). Fish, mayonnaise and cumin are allergies in settings and are hard exclusions everywhere; omega-3 comes from walnuts, flax and chia. Being folded into the tuning loop.
- **Pantry page order and one scan link** (M269): the ways to add sit at the top; the hand-and-photo drawing returns; each scan is one link that opens the phone's camera-or-library choice; no recipes on the Pantry page unless asked. Published in version 148.
- **Burned today from a wearable** (M270): Kami's Oura ring (or any watch) total, typed beside the weigh-in for today or yesterday, sets that day's deficit everywhere the deficit is shown; the calorie goal is unchanged. Published in version 148.
- **Override protein (and fiber, sat fat)** (M271): Kami can pencil in her own daily protein over the calculated forecast; the forecast stays visible beside it. Published in version 150.
