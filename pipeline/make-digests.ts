// Compact per-chapter digests of the parsed content, used when authoring pipeline/keystones/*.json.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { ContentIndex, SectionContent } from '../src/content-types';
const txt = (h: string) => h.replace(/<img[^>]*alt="([^"]*)"[^>]*>/g, '[image]').replace(/<mfrac>(.*?)<\/mfrac>/g, (m) => { const p = m.match(/<m[noi][^>]*>[^<]*<\/m[noi]>|<mrow>.*?<\/mrow>/g) ?? []; return p.length === 2 ? `(${p[0].replace(/<[^>]+>/g, '')})/(${p[1].replace(/<[^>]+>/g, '')})` : m; }).replace(/<msup>(.*?)<\/msup>/g, (m, a) => a.replace(/<[^>]+>/g, '^').replace(/\^+/g, '^').replace(/^\^|\^$/g, '')).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const index = JSON.parse(readFileSync('public/content/index.json', 'utf8')) as ContentIndex;
mkdirSync('pipeline/digests', { recursive: true });
for (const b of index.books) for (const c of b.chapters) {
  let out = `# ${b.title} — Chapter ${c.n}: ${c.title}\nfile key: ${b.slug}-${c.n}\n`;
  for (const ref of c.sections) {
    const s = JSON.parse(readFileSync(`public/content/s/${ref.id}.json`, 'utf8')) as SectionContent;
    out += `\n## section ${s.id} — ${s.n} ${s.title}\nobjectives: ${s.objectives.join('; ')}\n`;
    for (const k of s.skills) {
      const exs = k.blocks.filter((x) => x.t === 'ex').slice(0, 2).map((x: any) => txt(x.q).slice(0, 160));
      out += `- skill ${k.id}: ${k.title}\n${exs.map((e) => `    e.g. ${e}\n`).join('')}`;
    }
    const kc = s.concepts.map((x) => txt((x.f ? x.f + ': ' : '') + x.b).slice(0, 220)).slice(0, 8);
    if (kc.length) out += `key concepts from the book:\n${kc.map((x) => `  * ${x}\n`).join('')}`;
  }
  writeFileSync(`pipeline/digests/${b.slug}-${c.n}.md`, out);
}
