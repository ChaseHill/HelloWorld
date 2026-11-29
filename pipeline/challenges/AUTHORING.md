# Weekly hard problems

One JSON file per chapter, named `<file key>.json` (the key is on line 2 of the chapter's digest in `pipeline/digests/`). These are original problems, in the tradition of problem journals such as KöMaL: non-routine, solvable with only the chapter's tools (and earlier chapters'), but needing an idea, not a procedure. The learner is an adult relearning math who gets a full week per problem and must write up a solution.

## What makes a good one

- It cannot be solved by copying a worked example. It needs the learner to notice something, combine two ideas, work backwards, or try cases in an organised way.
- It uses only what the chapter and earlier chapters teach. No later algebra. A prealgebra problem must be solvable without equations in two variables.
- The statement is short and concrete. Contexts from everyday life, IT (storage, networks, uptime), music (tempo, rhythm, intervals) or money are welcome but not required.
- It has exactly one final answer that can be typed: a number, a fraction, an expression, an ordered pair, or a short list of numbers.
- Difficulty: a capable learner who knows the chapter should need real thought, typically 10 to 40 minutes, not seconds.

## Schema

```json
[
  {
    "id": "<file key>-1",
    "title": "Short name, 2-5 words",
    "problem": "The full statement. Plain text.",
    "hints": ["A nudge about how to look at it", "A more concrete pointer", "The key step, without the answer"],
    "answer": "The final answer exactly as the learner should type it, e.g. 17 or 3/8 or (2, 5) or 4, 9",
    "solution": "A complete written solution in 3 to 8 short sentences, showing why the answer is forced, not just that it works."
  }
]
```

## Rules

- Exactly 3 problems per chapter, ids `<file key>-1` to `-3`, each drawing on a different part of the chapter.
- Exactly 3 hints each, increasing in strength; the last must not state the answer.
- `answer` must be a bare mathematical value with no words or units: digits, fractions like 3/8, decimals, negative signs, variables, ^ for powers, sqrt(), parentheses for ordered pairs, commas between several values. If the natural answer has units, phrase the question so the number alone answers it ("How many minutes...?").
- Solve every problem yourself, from scratch, twice by different routes where possible, before writing the answer. A wrong answer is the worst defect. If a problem has more than one valid answer, rewrite it.
- Plain text only, readable on a phone: 3/4, x^2, sqrt(5), <=. No LaTeX, markdown or HTML.
- Output must be valid JSON, UTF-8, nothing else in the file.
