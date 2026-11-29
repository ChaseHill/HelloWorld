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
};

export type SkillRef = { id: string; title: string; n: number };
export type SectionRef = { id: string; n: string; title: string; skills: SkillRef[]; rev?: number; pre?: string[] };
export type ChapterRef = { n: number; title: string; sections: SectionRef[] };
export type BookRef = { slug: string; title: string; subject: string; url: string; chapters: ChapterRef[] };
export type ContentIndex = { built: string; license: string; books: BookRef[] };
