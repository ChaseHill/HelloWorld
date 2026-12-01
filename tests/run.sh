#!/usr/bin/env bash
# Runs every app test against ../whole-table.html (or $APP). Each test loads the app in Chromium at iPhone width with Claude mocked
# and prints "no errors" when it passes. Needs Node and Playwright (require('playwright')). Screenshots and page.html land here and are ignored.
cd "$(dirname "$0")"
fail=0
for t in smoke.js size.t.js lg4.js la.t.js fv.t.js af.t.js w.t.js id.t.js fix.t.js chip.t.js shop.t.js cart.t.js dg.t.js jump.t.js phone.t.js \
         rc3.t.js rc4.t.js rb.t.js had.t.js pl2.t.js ilc.t.js sk.t.js \
         retire.t.js both.t.js nums.t.js sum.t.js fs.t.js hm.t.js idle.t.js ktw.t.js pg3.t.js tr.t.js wk2.t.js \
         add.t.js gate.t.js nutr.t.js brief.t.js dc.t.js nutwhy.t.js pantrylog.t.js burn.t.js own.t.js autofill.t.js crop.t.js sweep.t.js; do
  out=$(timeout 900 node "$t" 2>&1 | tail -1)
  if echo "$out" | grep -q "no errors\|every state"; then echo "pass  $t"; else echo "FAIL  $t  $out" | cut -c1-200; fail=1; fi
done
exit $fail
