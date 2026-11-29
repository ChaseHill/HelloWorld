import type { CheckPart } from './lib/mathexpr';

/** One exercise. `c` is present only when the book answer can be auto-graded. */
export type Item = {
  id: string;
  q: string; // question HTML
  i?: string; // instruction HTML ("In the following exercises, simplify.")
  a?: string; // book answer HTML
  c?: CheckPart[];
  x?: string[]; // expressions that appear in the question
};

export type Block =
  | { t: 'h'; h: string }
  | { t: 'ex'; id: string; title?: string; q: string; steps: string[]; tries: Item[] };

export type Skill = { id: string; title: string; blocks: Block[]; practice: Item[] };

/** The strict-teacher layer: the one idea a section rests on, authored in pipeline/keystones/. */
export type Keystone = {
  core: string;
  unlocks: string;
  keySkill: string;
  traps: string[];
  checks: { q: string; options: string[]; answer: number; why: string }[];
};
export type ChapterCore = { core: string; builds_on: string; unlocks: string };

export type SectionContent = {
  id: string;
  book: string;
  bookTitle: string;
  ch: number;
  n: string;
  title: string;
  url: string;
  objectives: string[];
  bePrepared: (Item & { pre?: { doc: string; target: string } })[];
  skills: Skill[];
  concepts: { f: string; b: string }[];
  review: (Item & { g?: string; test?: boolean })[];
  everyday: Item[];
  mixed?: Item[];
  key?: Keystone;
};

export type SkillRef = { id: string; title: string; n: number };
export type SectionRef = { id: string; n: string; title: string; skills: SkillRef[]; rev?: number; pre?: string[]; key?: string; core?: string; kc?: number };
export type ChapterRef = { n: number; title: string; sections: SectionRef[]; core?: ChapterCore };
export type BookRef = { slug: string; title: string; subject: string; url: string; chapters: ChapterRef[] };
export type Challenge = { id: string; title: string; problem: string; hints: string[]; answer: string; solution: string };
export type ContentIndex = { built: string; license: string; books: BookRef[] };
