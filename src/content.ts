import type { Block, BookRef, Challenge, ChapterRef, ContentIndex, Item, SectionContent, SectionRef, Skill } from './content-types';

export type FlatSkill = { id: string; title: string; n: number; sec: SectionRef; ch: ChapterRef; book: BookRef; order: number; chKey: string };
export type Catalog = { index: ContentIndex; skills: FlatSkill[]; byId: Map<string, FlatSkill>; chapters: { key: string; book: BookRef; ch: ChapterRef; skills: FlatSkill[] }[]; challenges: Record<string, Challenge[]> };

let catalog: Catalog | undefined;
const sections = new Map<string, Promise<SectionContent>>();
const base = import.meta.env.BASE_URL;

export async function loadCatalog(): Promise<Catalog> {
  if (catalog) return catalog;
  const index = (await (await fetch(`${base}content/index.json`)).json()) as ContentIndex;
  const skills: FlatSkill[] = [];
  const chapters: Catalog['chapters'] = [];
  for (const book of index.books) for (const ch of book.chapters) {
    const key = `${book.slug}/${ch.n}`;
    const list: FlatSkill[] = [];
    for (const sec of ch.sections) for (const s of sec.skills) {
      const f = { ...s, sec, ch, book, order: skills.length, chKey: key };
      skills.push(f); list.push(f);
    }
    chapters.push({ key, book, ch, skills: list });
  }
  const challenges = await fetch(`${base}content/challenges.json`).then((r) => (r.ok ? r.json() : {}), () => ({})) as Record<string, Challenge[]>;
  catalog = { index, skills, byId: new Map(skills.map((s) => [s.id, s])), chapters, challenges };
  return catalog;
}
export const cat = () => catalog!;

export function loadSection(id: string): Promise<SectionContent> {
  let p = sections.get(id);
  if (!p) {
    p = fetch(`${base}content/s/${id}.json`).then((r) => { if (!r.ok) throw new Error('Could not load this section. Check your connection.'); return r.json(); });
    p.catch(() => sections.delete(id));
    sections.set(id, p);
  }
  return p;
}

export const secOf = (skillId: string) => skillId.split('.')[0];
export const skillIn = (sec: SectionContent, skillId: string): Skill => sec.skills.find((s) => s.id === skillId) ?? sec.skills[0];
export type Ex = Extract<Block, { t: 'ex' }>;
export const examples = (skill: Skill): Ex[] => skill.blocks.filter((b): b is Ex => b.t === 'ex');

/** Auto-gradable exercises for a skill, each with the worked example it resembles. */
export function pool(skill: Skill, includeUngraded = false): { item: Item; ex?: Ex }[] {
  const exs = examples(skill);
  const out: { item: Item; ex?: Ex }[] = [];
  for (const ex of exs) for (const it of ex.tries) if (it.c || includeUngraded) out.push({ item: it, ex });
  const pr = skill.practice.filter((it) => it.c || (includeUngraded && it.a));
  pr.forEach((it, i) => out.push({ item: it, ex: exs.length ? exs[Math.min(exs.length - 1, Math.floor((i / Math.max(1, pr.length)) * exs.length))] : undefined }));
  return out;
}

/** Pick an exercise for a skill, avoiding recently used ones. */
export function pick(skill: Skill, recent: string[] = [], ai = false): { item: Item; ex?: Ex } | undefined {
  let p = pool(skill, false);
  if (!p.length && ai) p = pool(skill, true);
  if (!p.length) return undefined;
  const freshOnes = p.filter((x) => !recent.includes(x.item.id));
  const from = freshOnes.length ? freshOnes : p;
  return from[Math.floor(Math.random() * from.length)];
}

export const credit = (sec: SectionContent) => ({ book: sec.bookTitle, url: sec.url, label: `${sec.n} ${sec.title}` });
