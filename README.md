# Daily Math

A personal phone app for a daily, roughly 25-minute math workout: due reviews, one new idea, a mixed set and a short "explain it". Built on OpenStax textbooks, for one user on one phone. Personal, non-commercial use only.

## What is in this build (phase 1)

- **Content pipeline** (`pipeline/build-content.ts`): parses OpenStax CNXML into JSON under `public/content/`. Currently *Prealgebra 2e* and *Elementary Algebra 2e*: 131 sections, 485 skills, about 7,800 auto-gradable problems.
- **Learning engine** (`src/engine.ts`): FSRS scheduling (ts-fsrs, 90% target retention), automatic ratings with no self-grading, mastery levels, pacing toward 80–85% accuracy, prerequisite refreshers after repeated misses, a capped warm-up so missed days never produce a wall of reviews.
- **Answer checking** (`src/lib/mathexpr.ts`): mathematical equivalence, so `x=5`, `5` and `10/2` all pass.
- **App** (`src/ui/`): placement quiz, Today, session (warm-up, lesson loop, mixed set, explain it, wrap), weekly quiz, progress, mistakes, settings, KenKen cooldown.
- **Optional AI tutor** (`src/ai.ts`): with your own Claude API key, adds "Why:" lines, hints, photo checking, grading of problems the book has no answer for, and Apply-it problems. Without a key the app runs on book answers alone.

- **Strict-teacher layer** (`pipeline/keystones/`): for every chapter and section, the one idea the rest is built on, what it unlocks, the common traps, and three "prove it" questions. The app shows the idea before each lesson, holds lessons to a pass standard (at most one first-try miss, otherwise the lesson is retaken next session), and schedules the prove-it questions like any other review. These notes are original, written on top of the OpenStax sections; see `pipeline/keystones/AUTHORING.md`.

- **Practices adopted from learning research** (all original to this app, not from OpenStax):
  - *Fluency sprint* (`src/ui/Sprint.tsx`): 100 seconds of generated basics at the start of each session, weighted toward the fact families that are slow or shaky.
  - *Name the mistake*: after a miss, pick which of the section's traps it was (or a slip, or not knowing how to start). The Mistakes screen shows what keeps going wrong.
  - *Now the why*: once a skill is Familiar, a correct unaided answer is followed by a why-question from its section.
  - *Review credit*: an unaided correct answer pushes back, once, the nearly due skills it is truly built on (the book's Be Prepared links and the section's keystone skill).
  - *Weekly hard problem* (`pipeline/challenges/`, `src/ui/Challenge.tsx`): 63 original non-routine problems, three per chapter. One stays open for a week with earned hints and a write-up; see `pipeline/challenges/AUTHORING.md`.

Every tunable number is in `src/config.ts`.

## Run it

```
npm install
npm run dev        # develop
npm test           # unit tests
npm run build      # static site in dist/, installable as a phone app (PWA)
```

`dist/` is a plain static site with relative paths; host it anywhere over HTTPS, open it on the phone and choose "Add to Home Screen". Progress is stored on the phone (IndexedDB); use Settings → Export backup.

## Rebuild or extend the content

```
npm run content
```

This clones the OpenStax source repos into `.sources/` (text only, no media) and regenerates `public/content/`. To add books, add the repo and slugs to `BOOKS` at the top of `pipeline/build-content.ts`. Images are not copied; they load from the OpenStax GitHub repo at a pinned commit and are cached on the phone.

## Credits and license

Lessons, examples and exercises are adapted from [Prealgebra 2e](https://openstax.org/details/books/prealgebra-2e) and [Elementary Algebra 2e](https://openstax.org/details/books/elementary-algebra-2e) by OpenStax, available free at [openstax.org](https://openstax.org/subjects/math). That content, including everything under `public/content/`, is licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Changes made: the books were split into skills and problems and answers were converted to a checkable form. Not affiliated with or endorsed by OpenStax. No commercial use.
