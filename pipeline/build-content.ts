// Content pipeline: OpenStax CNXML sources -> clean JSON the app reads.
// Subject-agnostic: add a repo + book slugs to BOOKS and run `npm run content`.
// Sources are cloned into .sources/ (git-ignored). Output goes to public/content/.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOMParser } from '@xmldom/xmldom';
import { canParse, gradePart, UNIT_WORDS, type CheckPart } from '../src/lib/mathexpr';
import type { Block, Challenge, ChapterCore, ContentIndex, Item, Keystone, SectionContent, Skill } from '../src/content-types';

const BOOKS: { repo: string; subject: string; slugs: string[] }[] = [
  { repo: 'osbooks-prealgebra-bundle', subject: 'math', slugs: ['prealgebra-2e', 'elementary-algebra-2e'] },
];

const SRC = process.env.OPENSTAX_SRC ?? join(process.cwd(), '.sources');
const OUT = join(process.cwd(), 'public', 'content');
type El = any;

const parser = new DOMParser({ onError: () => {} });
const kids = (n: El): El[] => { const o: El[] = []; for (let c = n.firstChild; c; c = c.nextSibling) if (c.nodeType === 1) o.push(c); return o; };
const nodes = (n: El): El[] => { const o: El[] = []; for (let c = n.firstChild; c; c = c.nextSibling) o.push(c); return o; };
const ln = (n: El): string => n.localName ?? '';
const cls = (n: El): string => (n.getAttribute?.('class') ?? '').trim();
const hasCls = (n: El, c: string) => cls(n).split(/\s+/).includes(c);
const child = (n: El, name: string): El | undefined => kids(n).find((k) => ln(k) === name);
const all = (n: El, name: string): El[] => { const o: El[] = []; const w = (x: El) => { for (const k of kids(x)) { if (ln(k) === name) o.push(k); w(k); } }; w(n); return o; };
const text = (n: El): string => (n.textContent ?? '').replace(/\s+/g, ' ').trim();
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s: string) => esc(s).replace(/"/g, '&quot;');

let mediaBase = '';

// ---------- MathML -> HTML (native MathML Core) ----------
function mathHtml(n: El): string {
  const name = ln(n);
  if (n.nodeType === 3) return esc(n.nodeValue ?? '');
  if (n.nodeType !== 1) return '';
  const inner = () => nodes(n).map(mathHtml).join('');
  if (name === 'mfenced') {
    const open = n.getAttribute('open') ?? '(', close = n.getAttribute('close') ?? ')';
    const seps = (n.getAttribute('separators') ?? ',').replace(/\s/g, '') || '';
    const parts = kids(n).map(mathHtml);
    let body = '';
    parts.forEach((p, i) => { body += p; if (i < parts.length - 1 && seps) body += `<mo>${esc(seps[Math.min(i, seps.length - 1)])}</mo>`; });
    return `<mrow>${open ? `<mo>${esc(open)}</mo>` : ''}${body}${close ? `<mo>${esc(close)}</mo>` : ''}</mrow>`;
  }
  if (name === 'semantics') return kids(n).length ? mathHtml(kids(n)[0]) : '';
  if (name === 'annotation' || name === 'annotation-xml') return '';
  const keep = ['display', 'mathvariant', 'columnalign', 'notation', 'width', 'stretchy', 'fence', 'accent', 'linethickness', 'columnspan', 'rowspan'];
  let attrs = '';
  for (const a of keep) { const v = n.getAttribute(a); if (v) attrs += ` ${a}="${escAttr(v)}"`; }
  return `<${name}${attrs}>${inner()}</${name}>`;
}

// ---------- MathML -> checker expression ----------
class NoExpr extends Error {}
function mathExpr(n: El): string {
  if (n.nodeType === 3) return (n.nodeValue ?? '').trim() ? ' ' + n.nodeValue + ' ' : '';
  if (n.nodeType !== 1) return '';
  const name = ln(n);
  const ks = kids(n);
  const seq = (list: El[]): string => {
    let out = '';
    for (let i = 0; i < list.length; i++) {
      const a = list[i], b = list[i + 1];
      // mixed number: integer directly followed by a numeric fraction
      if (ln(a) === 'mn' && /^\d+$/.test(text(a)) && b && ln(b) === 'mfrac' && kids(b).every((k) => /^\d+$/.test(text(k)))) {
        out += `(${text(a)}+${text(kids(b)[0])}/${text(kids(b)[1])})`;
        i++;
        continue;
      }
      out += mathExpr(a);
    }
    return out;
  };
  switch (name) {
    case 'math': case 'mrow': case 'mstyle': case 'mpadded': case 'semantics':
      return seq(ks);
    case 'mn': return ' ' + text(n).replace(/(\d),(?=\d{3})/g, '$1') + ' ';
    case 'mi': return ' ' + text(n) + ' ';
    case 'mo': {
      const t = text(n);
      if (/[±∞∪∩∈∅≈…]/.test(t)) throw new NoExpr();
      return t;
    }
    case 'mtext': {
      const t = text(n);
      for (const w of t.toLowerCase().match(/[a-z]+/g) ?? []) {
        if (w.length > 1 && !UNIT_WORDS.has(w) && w !== 'or' && w !== 'and') throw new NoExpr();
      }
      return ' ' + t + ' ';
    }
    case 'mspace': return ' ';
    case 'mfrac': if (ks.length !== 2) throw new NoExpr(); return `((${mathExpr(ks[0])})/(${mathExpr(ks[1])}))`;
    case 'msup': if (ks.length !== 2) throw new NoExpr(); return `(${mathExpr(ks[0])})^(${mathExpr(ks[1])})`;
    case 'msqrt': return `sqrt(${seq(ks)})`;
    case 'mroot': if (ks.length !== 2) throw new NoExpr(); return `((${mathExpr(ks[0])})^(1/(${mathExpr(ks[1])})))`;
    case 'mfenced': {
      const open = n.getAttribute('open') ?? '(', close = n.getAttribute('close') ?? ')';
      if (open === '|') return `abs(${ks.map(mathExpr).join(',')})`;
      if (!'([{'.includes(open) || !')]}'.includes(close)) throw new NoExpr();
      return `(${ks.map(mathExpr).join(',')})`;
    }
    default: throw new NoExpr();
  }
}

// ---------- CNXML -> HTML ----------
function html(n: El): string {
  if (n.nodeType === 3) return esc(n.nodeValue ?? '');
  if (n.nodeType !== 1) return '';
  const name = ln(n);
  const inner = () => nodes(n).map(html).join('');
  switch (name) {
    case 'math': return `<math${n.getAttribute('display') === 'block' ? ' display="block"' : ''}>${nodes(n).map(mathHtml).join('')}</math>`;
    case 'para': return `<p>${inner()}</p>`;
    case 'title': return `<h4>${inner()}</h4>`;
    case 'emphasis': {
      const e = n.getAttribute('effect') ?? 'bold';
      const tag = e === 'italics' ? 'i' : e === 'underline' ? 'u' : 'b';
      return `<${tag}>${inner()}</${tag}>`;
    }
    case 'term': return hasCls(n, 'no-emphasis') ? inner() : `<b>${inner()}</b>`;
    case 'newline': return '<br>';
    case 'sup': case 'sub': return `<${name}>${inner()}</${name}>`;
    case 'span': return hasCls(n, 'token') ? `<span class="tok">${inner()}</span>` : inner();
    case 'list': {
      const ordered = (n.getAttribute('list-type') ?? '') === 'enumerated';
      const plain = (n.getAttribute('list-type') ?? '') === 'labeled-item';
      const t = child(n, 'title');
      const items = kids(n).filter((k) => ln(k) === 'item').map((k) => `<li>${nodes(k).map(html).join('')}</li>`).join('');
      return `${t ? `<p><b>${nodes(t).map(html).join('')}</b></p>` : ''}<${ordered ? 'ol' : 'ul'}${plain ? ' class="plain"' : ''}>${items}</${ordered ? 'ol' : 'ul'}>`;
    }
    case 'equation': return `<div class="eq">${kids(n).filter((k) => ln(k) !== 'label').map(html).join('')}</div>`;
    case 'figure': {
      const cap = child(n, 'caption');
      return `<figure>${kids(n).filter((k) => ln(k) !== 'caption' && ln(k) !== 'title').map(html).join('')}${cap ? `<figcaption>${nodes(cap).map(html).join('')}</figcaption>` : ''}</figure>`;
    }
    case 'subfigure': return inner();
    case 'media': {
      const img = child(n, 'image');
      if (!img) return '';
      const src = (img.getAttribute('src') ?? '').replace(/^.*\/media\//, '');
      return `<img loading="lazy" src="${mediaBase}${escAttr(src)}" alt="${escAttr(n.getAttribute('alt') ?? '')}">`;
    }
    case 'table': {
      const tg = child(n, 'tgroup');
      if (!tg) return '';
      const rows = (part: string, cell: string) => {
        const p = child(tg, part);
        if (!p) return '';
        return kids(p).filter((r) => ln(r) === 'row').map((r) => `<tr>${kids(r).filter((e) => ln(e) === 'entry').map((e) => {
          const st = e.getAttribute('namest'), en = e.getAttribute('nameend');
          const span = st && en ? Math.abs(parseInt(en.replace(/\D/g, '')) - parseInt(st.replace(/\D/g, ''))) + 1 : 1;
          return `<${cell}${span > 1 ? ` colspan="${span}"` : ''}>${nodes(e).map(html).join('')}</${cell}>`;
        }).join('')}</tr>`).join('');
      };
      return `<div class="tbl"><table${hasCls(n, 'unstyled') ? ' class="plain"' : ''}>${rows('thead', 'th')}${rows('tbody', 'td')}</table></div>`;
    }
    case 'note': {
      const t = child(n, 'title');
      const body = kids(n).filter((k) => ln(k) !== 'title').map(html).join('');
      const kind = hasCls(n, 'howto') ? 'howto' : 'def';
      return `<div class="note ${kind}">${t ? `<div class="note-t">${kind === 'howto' ? 'How to: ' : ''}${nodes(t).map(html).join('')}</div>` : ''}${body}</div>`;
    }
    case 'link': {
      const url = n.getAttribute('url');
      const t = inner().trim();
      if (url) return `<a href="${escAttr(url)}" target="_blank" rel="noopener">${t || 'link'}</a>`;
      return t || 'the earlier example';
    }
    case 'section': return inner();
    case 'exercise': case 'problem': case 'solution': case 'example': case 'content': case 'item': case 'commentary': case 'entry': case 'footnote': case 'quote': case 'preformat': case 'code': case 'cite': case 'foreign': case 'label': case 'caption':
      return name === 'label' ? '' : inner();
    case 'iframe': case 'video': case 'audio': case 'object': return '';
    default: return inner();
  }
}
const htmlOf = (els: El[]) => clean(els.map(html).join(''));
const clean = (s: string) => s.replace(/\s+/g, ' ').replace(/<p>\s*<\/p>/g, '').replace(/> </g, '><').trim();

// ---------- answers ----------
const TOKENS = 'ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟ';
const PLAIN_OK = /^[\d\s.,;:()\-−–+*/=<>≤≥%$×·÷|^]*$/;

function answerParts(sol: El): CheckPart[] | undefined {
  if (all(sol, 'image').length || all(sol, 'table').length || all(sol, 'figure').length) return undefined;
  // linearise into parts split at circled-letter tokens
  type Seg = { text?: string; math?: El };
  const parts: { l?: string; segs: Seg[] }[] = [{ segs: [] }];
  const walk = (n: El) => {
    for (const c of nodes(n)) {
      if (c.nodeType === 3) {
        let buf = '';
        for (const ch of c.nodeValue ?? '') {
          if (TOKENS.includes(ch)) { if (buf) parts[parts.length - 1].segs.push({ text: buf }); buf = ''; parts.push({ l: ch, segs: [] }); }
          else buf += ch;
        }
        if (buf) parts[parts.length - 1].segs.push({ text: buf });
      } else if (c.nodeType === 1) {
        if (ln(c) === 'math') parts[parts.length - 1].segs.push({ math: c });
        else if (ln(c) === 'title') continue;
        else {
          walk(c);
          if (['para', 'item', 'newline'].includes(ln(c))) parts[parts.length - 1].segs.push({ text: ' ; ' });
        }
      }
    }
  };
  walk(sol);
  const real = parts.filter((p) => p.segs.some((s) => s.math || (s.text ?? '').replace(/[;\s]/g, '')));
  if (!real.length || real.length > 6) return undefined;
  const out: CheckPart[] = [];
  for (const p of real) {
    const plain = p.segs.map((s) => s.text ?? '').join(' ').replace(/[;\s]+/g, ' ').trim();
    const hasMath = p.segs.some((s) => s.math);
    let part: CheckPart | undefined;
    const words = (plain.toLowerCase().match(/[a-z]+/g) ?? []);
    const plainOk = PLAIN_OK.test(plain) || words.every((w) => w.length === 1 || UNIT_WORDS.has(w) || w === 'or' || w === 'and');
    if (plainOk) {
      try {
        const expr = p.segs.map((s) => (s.math ? mathExpr(s.math) : s.text ?? '')).join(' ').replace(/\s*;\s*$/g, '').replace(/^\s*;\s*/, '').replace(/\s+/g, ' ').trim().replace(/[.]$/, '');
        if (expr.length <= 80 && canParse(expr)) part = { k: 'expr', v: expr };
      } catch (e) { if (!(e instanceof NoExpr)) throw e; }
    }
    if (!part) {
      // short word answers ("yes", "ten thousands", "no solution") are compared as text
      const whole = p.segs.map((s) => (s.math ? text(s.math) : s.text ?? '')).join(' ').replace(/[;\s]+/g, ' ').trim().replace(/[.]$/, '');
      const wc = whole.split(' ').length;
      if (!hasMath && wc <= 3 && whole.length <= 30 && /[a-z]/i.test(whole) && !/\d/.test(whole)) part = { k: 'text', v: whole };
      else if (hasMath && wc <= 3 && /^(no solution|undefined|none|no real solution|not a real number|all real numbers|identity|contradiction)$/i.test(whole)) part = { k: 'text', v: whole };
    }
    if (!part) return undefined;
    // self-check: the book's own answer must pass its grader (drops identities and undefined values)
    if (!gradePart(part, part.v).ok) return undefined;
    if (p.l) part.l = p.l;
    out.push(part);
  }
  // multi-part answers must be labelled consistently
  if (out.length > 1 && !out.every((p) => p.l)) {
    if (out[0].l === undefined && out.slice(1).every((p) => p.l)) return undefined;
  }
  return out;
}

let stats = { items: 0, checkable: 0, answered: 0, skills: 0, examples: 0, sections: 0, concepts: 0, unmatched: 0, withImg: 0, keystones: 0, keystoneWarnings: 0 };

function itemOf(ex: El, instr?: string): Item | undefined {
  const prob = child(ex, 'problem');
  if (!prob) return undefined;
  const sol = child(ex, 'solution');
  // "If you missed this problem, review ..." is pipeline metadata, not part of the question
  const q = htmlOf([prob]).replace(/(<br>\s*)?If you missed this problem, review[^<]*(<a[^>]*>[^<]*<\/a>)?[^<]*\.?/g, '');
  const it: Item = { id: ex.getAttribute('id') ?? '', q };
  if (instr) it.i = instr;
  stats.items++;
  if (sol) {
    stats.answered++;
    it.a = htmlOf(kids(sol).filter((k) => ln(k) !== 'title'));
    const c = answerParts(sol);
    if (c) {
      it.c = c;
      stats.checkable++;
      const qx: string[] = [];
      for (const m of all(prob, 'math')) { try { const e = mathExpr(m).trim(); if (e && e.length < 60) qx.push(e); } catch { /* skip */ } }
      if (qx.length) it.x = qx.slice(0, 6);
    }
  }
  if (q.includes('<img')) stats.withImg++;
  return it;
}

function stepsOf(sol: El): string[] {
  const steps: string[] = [];
  for (const k of kids(sol)) {
    const name = ln(k);
    if (name === 'title') continue;
    if (name === 'table' && child(k, 'tgroup') && !child(child(k, 'tgroup'), 'thead')) {
      const body = child(child(k, 'tgroup'), 'tbody');
      for (const row of body ? kids(body) : []) {
        const cells = kids(row).filter((e) => ln(e) === 'entry').map((e) => clean(nodes(e).map(html).join(''))).filter(Boolean);
        if (!cells.length) continue;
        if (cells.length === 1) steps.push(`<div class="st-m">${cells[0]}</div>`);
        else steps.push(`<div class="st-m">${cells.slice(1).join(' ')}</div><div class="st-w">${cells[0]}</div>`);
      }
    } else if (name === 'list') {
      for (const item of kids(k).filter((x) => ln(x) === 'item')) { const h = clean(nodes(item).map(html).join('')); if (h) steps.push(h); }
    } else {
      const h = clean(html(k));
      if (h) steps.push(h);
    }
  }
  return steps;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const slugify = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function parseModule(dir: string, id: string) {
  const xml = readFileSync(join(dir, 'modules', id, 'index.cnxml'), 'utf8');
  return parser.parseFromString(xml, 'text/xml').documentElement as El;
}

function buildSection(doc: El, base: Omit<SectionContent, 'skills' | 'bePrepared' | 'concepts' | 'objectives' | 'review' | 'everyday'>): SectionContent {
  const sec: SectionContent = { ...base, objectives: [], bePrepared: [], skills: [], concepts: [], review: [], everyday: [] };
  const abs = all(doc, 'abstract')[0];
  if (abs) sec.objectives = all(abs, 'item').map(text);
  const content = child(doc, 'content');
  if (!content) return sec;
  let introBuf: El[] = [];
  let k = 0;
  for (const top of kids(content)) {
    const name = ln(top), c = cls(top);
    if (name === 'note' && hasCls(top, 'be-prepared')) {
      for (const ex of all(top, 'exercise')) {
        const it = itemOf(ex);
        if (!it) continue;
        const link = all(ex, 'link').find((l) => l.getAttribute('target-id'));
        sec.bePrepared.push({ ...it, pre: link ? { doc: link.getAttribute('document') ?? base.id, target: link.getAttribute('target-id') } : undefined });
      }
      continue;
    }
    if (name !== 'section') { introBuf.push(top); continue; }
    if (!c) {
      const skill = buildSkill(top, `${base.id}.${k++}`);
      if (introBuf.length && !sec.skills.length) {
        const h = htmlOf(introBuf.filter((e) => !(ln(e) === 'note' && /media|manipulative|links/.test(cls(e)))));
        if (h) skill.blocks.unshift({ t: 'h', h });
      }
      introBuf = [];
      if (skill.blocks.length) sec.skills.push(skill);
      continue;
    }
    if (hasCls(top, 'key-concepts')) {
      for (const item of all(top, 'item')) {
        if (ln(item.parentNode.parentNode) === 'item') continue; // nested
        const b = kids(item).find((e) => ln(e) === 'emphasis');
        const full = clean(nodes(item).map(html).join(''));
        if (b && item.firstChild === b || (b && !(item.firstChild.nodeValue ?? '').trim() && kids(item)[0] === b)) {
          const front = text(b);
          const back = clean(nodes(item).filter((x: El) => x !== b).map(html).join('')).replace(/^(<br>)+/, '').replace(/^[:\s]+/, '');
          if (front && back.length > 15) { sec.concepts.push({ f: front, b: back }); stats.concepts++; continue; }
        }
        if (full.length > 20) sec.concepts.push({ f: '', b: full });
      }
      continue;
    }
    if (hasCls(top, 'section-exercises') || hasCls(top, 'practice-perfect') || hasCls(top, 'everyday') || hasCls(top, 'review-exercises') || hasCls(top, 'practice-test')) {
      collectExercises(top, sec, hasCls(top, 'review-exercises') ? 'review' : hasCls(top, 'practice-test') ? 'test' : 'practice');
    }
  }
  // spread any practice with no matching heading across skills
  return sec;
}

function collectExercises(root: El, sec: SectionContent, mode: 'practice' | 'review' | 'test' | 'everyday') {
  let heading = '', instr = '';
  let reviewGroup = '';
  for (const k of kids(root)) {
    const name = ln(k);
    if (name === 'title') { if (mode === 'review' || mode === 'test') reviewGroup = text(k); continue; }
    if (name === 'section') {
      const c = cls(k);
      const sub: typeof mode = mode === 'review' || mode === 'test' ? mode : hasCls(k, 'everyday') ? 'everyday' : hasCls(k, 'practice-perfect') ? 'practice' : (c ? 'everyday' : mode);
      if (hasCls(k, 'writing') || hasCls(k, 'self-check')) continue;
      collectExercises(k, sec, hasCls(k, 'review-exercises') ? 'review' : hasCls(k, 'practice-test') ? 'test' : sub);
      continue;
    }
    if (name === 'para') {
      const ks = nodes(k).filter((x: El) => x.nodeType === 1 || (x.nodeValue ?? '').trim());
      if (ks.length === 1 && ln(ks[0]) === 'emphasis') { heading = text(k); instr = ''; }
      else instr = clean(html(k));
      continue;
    }
    if (name !== 'exercise') continue;
    const it = itemOf(k, instr || undefined);
    if (!it) continue;
    if (mode === 'review' || mode === 'test') { sec.review.push({ ...it, g: heading || reviewGroup, test: mode === 'test' || undefined }); continue; }
    if (mode === 'everyday') { sec.everyday.push(it); continue; }
    const target = sec.skills.find((s) => norm(s.title) === norm(heading))
      ?? sec.skills.find((s) => norm(heading) && (norm(s.title).includes(norm(heading)) || norm(heading).includes(norm(s.title))));
    if (target) target.practice.push(it);
    else if (/mixed practice/i.test(heading) && sec.skills.length) { sec.mixed = sec.mixed ?? []; sec.mixed.push(it); }
    else if (sec.skills.length) { stats.unmatched++; sec.mixed = sec.mixed ?? []; sec.mixed.push(it); }
  }
}

function buildSkill(section: El, id: string): Skill {
  const title = text(child(section, 'title') ?? { textContent: '' });
  const skill: Skill = { id, title, blocks: [], practice: [] };
  let buf: El[] = [];
  const flush = () => { if (buf.length) { const h = htmlOf(buf); if (h) skill.blocks.push({ t: 'h', h }); buf = []; } };
  const walk = (parent: El) => {
    for (const k of kids(parent)) {
      const name = ln(k);
      if (name === 'title' && parent === section) continue;
      if (name === 'example') {
        flush();
        const ex = child(k, 'exercise');
        const t = child(k, 'title');
        const b: Extract<Block, { t: 'ex' }> = { t: 'ex', id: k.getAttribute('id') ?? '', q: '', steps: [], tries: [] };
        if (t) b.title = text(t);
        if (ex && child(ex, 'problem')) {
          b.q = htmlOf([child(ex, 'problem')]);
          const sol = child(ex, 'solution');
          if (sol) b.steps = stepsOf(sol);
        } else {
          b.q = htmlOf(kids(k).filter((x) => ln(x) !== 'title'));
        }
        skill.blocks.push(b);
        stats.examples++;
        continue;
      }
      if (name === 'note' && hasCls(k, 'try')) {
        flush();
        const last = [...skill.blocks].reverse().find((x) => x.t === 'ex') as Extract<Block, { t: 'ex' }> | undefined;
        for (const ex of all(k, 'exercise')) {
          const it = itemOf(ex);
          if (!it) continue;
          if (last) last.tries.push(it); else skill.practice.push(it);
        }
        continue;
      }
      if (name === 'note' && /media|manipulative|links-to|video|link-to/.test(cls(k))) continue;
      if (name === 'section') { flush(); const t = child(k, 'title'); if (t) buf.push(t); walk(k); continue; }
      buf.push(k);
    }
  };
  walk(section);
  flush();
  stats.skills++;
  return skill;
}

/** Load and validate the authored keystone file for a chapter, if there is one. */
function loadKeystones(slug: string, ch: number): { chapter?: ChapterCore; sections: Record<string, Keystone> } {
  const file = join(process.cwd(), 'pipeline', 'keystones', `${slug}-${ch}.json`);
  if (!existsSync(file)) return { sections: {} };
  const raw = JSON.parse(readFileSync(file, 'utf8'));
  const str = (x: unknown) => typeof x === 'string' && x.trim().length > 0;
  const sections: Record<string, Keystone> = {};
  for (const [id, k] of Object.entries<any>(raw.sections ?? {})) {
    const problems: string[] = [];
    if (!str(k.core) || !str(k.unlocks) || !str(k.keySkill)) problems.push('missing core/unlocks/keySkill');
    if (!Array.isArray(k.traps) || !k.traps.every(str)) problems.push('bad traps');
    const checks = (Array.isArray(k.checks) ? k.checks : []).filter((c: any) =>
      str(c.q) && str(c.why) && Array.isArray(c.options) && c.options.length >= 3 && c.options.length <= 4 && c.options.every(str)
      && new Set(c.options).size === c.options.length && Number.isInteger(c.answer) && c.answer >= 0 && c.answer < c.options.length);
    if (checks.length !== (k.checks ?? []).length) problems.push('invalid check dropped');
    if (problems.length) { console.warn(`keystone ${slug}-${ch} ${id}: ${problems.join(', ')}`); stats.keystoneWarnings++; }
    if (str(k.core) && str(k.unlocks)) sections[id] = { core: k.core, unlocks: k.unlocks, keySkill: k.keySkill, traps: (k.traps ?? []).filter(str), checks };
  }
  const c = raw.chapter;
  return { chapter: c && str(c.core) ? { core: c.core, builds_on: c.builds_on ?? '', unlocks: c.unlocks ?? '' } : undefined, sections };
}

function main() {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(join(OUT, 's'), { recursive: true });
  const index: ContentIndex = { built: new Date().toISOString().slice(0, 10), license: 'CC BY-NC-SA 4.0', books: [] };
  for (const src of BOOKS) {
    const dir = join(SRC, src.repo);
    if (!existsSync(dir)) {
      mkdirSync(SRC, { recursive: true });
      console.log('cloning', src.repo);
      execFileSync('git', ['clone', '--depth', '1', '--filter=blob:none', '--sparse', `https://github.com/openstax/${src.repo}`, dir], { stdio: 'inherit' });
      execFileSync('git', ['-C', dir, 'sparse-checkout', 'set', 'collections', 'modules'], { stdio: 'inherit' });
    }
    const sha = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD']).toString().trim();
    mediaBase = `https://raw.githubusercontent.com/openstax/${src.repo}/${sha}/media/`;
    for (const slug of src.slugs) {
      const col = parser.parseFromString(readFileSync(join(dir, 'collections', `${slug}.collection.xml`), 'utf8'), 'text/xml').documentElement as El;
      const title = text(all(col, 'title')[0]);
      const book: ContentIndex['books'][number] = { slug, title, subject: src.subject, url: `https://openstax.org/details/books/${slug}`, chapters: [] };
      let chN = 0;
      for (const sub of all(col, 'subcollection')) {
        chN++;
        const chTitle = text(child(sub, 'title')!);
        const chapter: ContentIndex['books'][number]['chapters'][number] = { n: chN, title: chTitle, sections: [] };
        let sN = 0;
        const ks = loadKeystones(slug, chN);
        if (ks.chapter) chapter.core = ks.chapter;
        for (const m of all(sub, 'module')) {
          const id = m.getAttribute('document');
          const doc = parseModule(dir, id);
          if (hasCls(doc, 'introduction')) continue;
          sN++;
          const sTitle = text(child(doc, 'title')!);
          const sec = buildSection(doc, {
            id, book: slug, bookTitle: title, ch: chN, n: `${chN}.${sN}`, title: sTitle,
            url: `https://openstax.org/books/${slug}/pages/${chN}-${sN}-${slugify(sTitle)}`,
          });
          if (!sec.skills.length) { sN--; continue; }
          // share out unlabelled practice evenly
          if (sec.mixed?.length) sec.mixed.forEach((it, i) => sec.skills[i % sec.skills.length].practice.push(it));
          delete sec.mixed;
          const key = ks.sections[id];
          if (key) {
            if (!sec.skills.some((s) => s.id === key.keySkill)) { console.warn(`keystone ${id}: unknown keySkill ${key.keySkill}`); stats.keystoneWarnings++; key.keySkill = sec.skills[0].id; }
            sec.key = key;
            stats.keystones++;
          } else if (Object.keys(ks.sections).length) { console.warn(`keystone missing for ${id} (${sec.n})`); stats.keystoneWarnings++; }
          stats.sections++;
          writeFileSync(join(OUT, 's', `${id}.json`), JSON.stringify(sec));
          const count = (s: Skill) => s.practice.filter((p) => p.c).length + s.blocks.reduce((a, b) => a + (b.t === 'ex' ? b.tries.filter((p) => p.c).length : 0), 0);
          chapter.sections.push({
            id, n: sec.n, title: sTitle,
            skills: sec.skills.map((s) => ({ id: s.id, title: s.title, n: count(s) })),
            rev: sec.review.filter((r) => r.c).length || undefined,
            key: sec.key?.keySkill, core: sec.key?.core, kc: sec.key?.checks.length || undefined,
          });
        }
        if (chapter.sections.length) book.chapters.push(chapter);
      }
      index.books.push(book);
    }
  }
  // resolve Be Prepared prerequisite links (example id -> skill id) into the index
  const exToSkill = new Map<string, string>();
  for (const b of index.books) for (const c of b.chapters) for (const s of c.sections) {
    const sec = JSON.parse(readFileSync(join(OUT, 's', `${s.id}.json`), 'utf8')) as SectionContent;
    for (const sk of sec.skills) for (const bl of sk.blocks) if (bl.t === 'ex') exToSkill.set(bl.id, sk.id);
  }
  let pre = 0;
  for (const b of index.books) for (const c of b.chapters) for (const s of c.sections) {
    const sec = JSON.parse(readFileSync(join(OUT, 's', `${s.id}.json`), 'utf8')) as SectionContent;
    const set = new Set<string>();
    for (const bp of sec.bePrepared) { const sk = bp.pre && exToSkill.get(bp.pre.target); if (sk) set.add(sk); }
    if (set.size) { s.pre = [...set]; pre += set.size; }
  }
  writeFileSync(join(OUT, 'index.json'), JSON.stringify(index));
  // weekly hard problems, authored per chapter in pipeline/challenges/
  const challenges: Record<string, Challenge[]> = {};
  let nCh = 0;
  for (const b of index.books) for (const c of b.chapters) {
    const file = join(process.cwd(), 'pipeline', 'challenges', `${b.slug}-${c.n}.json`);
    if (!existsSync(file)) continue;
    const str = (x: unknown) => typeof x === 'string' && x.trim().length > 0;
    const ok = (JSON.parse(readFileSync(file, 'utf8')) as Challenge[]).filter((p) => {
      const good = str(p.id) && str(p.title) && str(p.problem) && str(p.solution) && Array.isArray(p.hints) && p.hints.length > 0 && p.hints.every(str)
        && str(p.answer) && canParse(p.answer) && gradePart({ k: 'expr', v: p.answer }, p.answer).ok;
      if (!good) { console.warn(`challenge dropped: ${p.id} (answer "${p.answer}")`); stats.keystoneWarnings++; }
      return good;
    });
    if (ok.length) { challenges[`${b.slug}/${c.n}`] = ok; nCh += ok.length; }
  }
  writeFileSync(join(OUT, 'challenges.json'), JSON.stringify(challenges));
  console.log({ challenges: nCh });
  console.log(stats, { prereqLinks: pre });
}

main();
