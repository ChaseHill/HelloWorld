#!/usr/bin/env bash
# Runs every app test against ../whole-table.html (or $APP). Each test loads the app in Chromium at iPhone width with Claude mocked
# and prints "no errors" when it passes. Needs Node and Playwright (require('playwright')).
cd "$(dirname "$0")"
fail=0
for t in smoke.js size.t.js lg4.js la.t.js fv.t.js af.t.js w.t.js id.t.js fix.t.js chip.t.js shop.t.js cart.t.js dg.t.js jump.t.js phone.t.js rc3.t.js rc4.t.js rb.t.js had.t.js pl2.t.js ilc.t.js sk.t.js sweep.t.js; do
  out=$(timeout 600 node "$t" 2>&1 | tail -1)
  if echo "$out" | grep -q "no errors\|every state"; then echo "pass  $t"; else echo "FAIL  $t  $out" | cut -c1-200; fail=1; fi
done
exit $fail
