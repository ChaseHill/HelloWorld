# Keystone files: the strict-teacher layer

One JSON file per chapter, named `<file key>.json` (the key is on line 2 of the chapter's digest in `pipeline/digests/`). The pipeline merges these into the app content. They are original teaching notes written on top of the OpenStax sections; they never copy book text.

## The teacher

Write as an extremely strict, thorough teacher whose only goal is that the learner (an adult relearning math) understands and retains. For each section ask: **what is the one idea that, once truly understood and usable, makes the rest of this section and later sections easy or derivable?** Name that idea exactly. Not a topic label ("fractions") but a claim the learner can hold and use ("a fraction is one number: a count of equal parts, so the denominator names the size of the part and can never be added like a count").

Be blunt and exact. No praise, no padding, no "remember to". Say what is true, what it is built from, and where people fool themselves.

## Schema

```json
{
  "chapter": {
    "core": "The single idea the whole chapter rests on. 1-2 sentences.",
    "builds_on": "What earlier idea this chapter is built from. 1 sentence.",
    "unlocks": "What later work becomes easy once this is solid. 1 sentence."
  },
  "sections": {
    "<section id, e.g. m82463>": {
      "core": "The keystone idea of this section. 1-2 sentences, max 45 words.",
      "unlocks": "What in this section and later follows from it. 1 sentence.",
      "keySkill": "<skill id from the digest that most directly exercises the keystone, e.g. m82463.1>",
      "traps": ["1 to 3 specific, common errors, each one sentence, each naming the wrong move and why it is wrong"],
      "checks": [
        {
          "q": "A question that tests understanding of the keystone, not recall of a procedure name.",
          "options": ["3 or 4 options", "wrong options must be real misconceptions, not jokes", "..."],
          "answer": 0,
          "why": "One or two sentences: why the right option is right and the most tempting wrong one is wrong."
        }
      ]
    }
  }
}
```

## Rules

- Every section in the digest gets an entry. `keySkill` must be a skill id that appears under that section in the digest.
- Exactly 3 `checks` per section. Mix kinds: one "why does this work", one "spot the error in this worked line", one "which case does this apply to / what happens if". At least one check per section should use concrete numbers.
- Exactly one option is correct. `answer` is its zero-based index. Vary the position of the correct option across checks. Options are short (under 20 words) and of similar length, so the right one is not obvious by shape.
- Verify every check by working it out. A wrong answer key is the worst possible defect here. If a question could be argued two ways, rewrite it.
- Plain text only, readable on a phone: write math as 3/4, x^2, sqrt(5), -7, <=, 2(x + 3). No LaTeX, no markdown, no HTML.
- Stay inside what the section teaches (see its objectives and skills). Use the book's vocabulary.
- Output must be valid JSON, UTF-8, nothing else in the file.
