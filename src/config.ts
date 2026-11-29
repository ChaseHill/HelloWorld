// Every number marked "tunable" in the design lives here.
export const CFG = {
  sessionMinutes: 25, // default; adjustable in Settings
  warmupMax: 6, // reviews in a normal warm-up (scaled by session length)
  warmupLowPriority: 2, // of those, at most this many placement-known skills
  mixedCount: 8, // problems in the mixed set
  mixedNewShare: 0.4, // share of the mixed set on today's new skill
  lessonPractice: 3, // solo problems in "practice until smooth"
  keyPractice: 4, // ...and on a section's keystone skill
  lessonPassMisses: 1, // a lesson passes with at most this many first-try misses
  keyPassMisses: 0, // ...and none at all on a keystone skill
  lessonMaxRetakes: 3, // after this many failed attempts the lesson is let through, flagged for early review
  checksPerSession: 2, // keystone "prove it" questions asked after the mixed set
  targetRetention: 0.9, // FSRS target
  accLow: 0.8, // below this, slow down
  accHigh: 0.85, // above this, bring new material sooner
  accWindow: 40, // attempts in the rolling accuracy
  quickSeconds: 20, // "right quickly" => Easy
  masterMinDays: 3, // unaided-correct days needed for Mastered
  masterGapDays: 7, // the later one at least this long after learning
  missesToRefresher: 2, // misses in a row before routing to the prerequisite
  placementPerChapter: 3,
  placementMaxChapters: 8,
  weeklyQuizCount: 10,
  weeklyQuizEveryDays: 7,
  aiModel: 'claude-opus-5-5',
};
