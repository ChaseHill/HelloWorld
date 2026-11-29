// First run: an adaptive quiz that walks the path, moving forward on correct answers and backing up on misses.
import { useEffect, useRef, useState } from 'react';
import { CFG } from '../config';
import { cat, loadSection, pool, type Catalog } from '../content';
import type { Item, SectionContent, Skill } from '../content-types';
import { applyPlacement } from '../engine';
import type { ChapterLevel } from '../store';
import { Credit, Loading } from './common';
import { Problem } from './Problem';

type Q = { item: Item; sec: SectionContent; skill: Skill };
type Chapter = Catalog['chapters'][number];

async function questionsFor(ch: Chapter): Promise<Q[]> {
  const out: Q[] = [];
  // chapter review exercises first (they live in the chapter's last section), then try-its from each section
  const withReview = ch.ch.sections.filter((s) => s.rev);
  for (const ref of withReview) {
    const sec = await loadSection(ref.id);
    const items = sec.review.filter((r) => r.c && !r.q.includes('<img'));
    const groups = [...new Set(items.map((r) => r.g ?? ''))];
    for (const g of groups.sort(() => Math.random() - 0.5)) {
      const of = items.filter((r) => (r.g ?? '') === g);
      out.push({ item: of[Math.floor(Math.random() * of.length)], sec, skill: sec.skills[0] });
    }
  }
  if (out.length < CFG.placementPerChapter) {
    for (const ref of [...ch.ch.sections].sort(() => Math.random() - 0.5)) {
      const sec = await loadSection(ref.id);
      for (const sk of sec.skills) { const p = pool(sk).filter((x) => !x.item.q.includes('<img')); if (p.length) { out.push({ item: p[Math.floor(Math.random() * p.length)].item, sec, skill: sk }); break; } }
      if (out.length >= CFG.placementPerChapter) break;
    }
  }
  // spread across the chapter
  const step = Math.max(1, Math.floor(out.length / CFG.placementPerChapter));
  return out.filter((_, i) => i % step === 0).slice(0, CFG.placementPerChapter);
}

export function Placement() {
  const chapters = cat().chapters;
  const [stage, setStage] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [idx, setIdx] = useState(Math.min(2, chapters.length - 1));
  const [qs, setQs] = useState<Q[] | null>(null);
  const [qi, setQi] = useState(0);
  const [error, setError] = useState('');
  const right = useRef(0);
  const tested = useRef<Record<number, number>>({}); // chapter index -> number right
  const bounds = useRef({ lo: -1, hi: chapters.length });
  const [asked, setAsked] = useState(0);

  const load = (i: number) => {
    setQs(null); setQi(0); right.current = 0; setError('');
    questionsFor(chapters[i]).then((q) => { if (q.length) setQs(q); else finishChapter(i, 0, 0); }, (e) => setError(String(e.message ?? e)));
  };
  useEffect(() => { if (stage === 'quiz') load(idx); }, [stage, idx]);

  function finishChapter(i: number, got: number, of: number) {
    tested.current[i] = of ? got / of : 0;
    const b = bounds.current;
    if (of && got / of >= 2 / 3) b.lo = Math.max(b.lo, i); else b.hi = Math.min(b.hi, i);
    const count = Object.keys(tested.current).length;
    // forward two chapters on a pass, back one on a miss, until the boundary is found
    let next = -1;
    if (b.lo + 1 < b.hi && count < CFG.placementMaxChapters) {
      if (b.hi === chapters.length) next = Math.min(b.lo + 2, chapters.length - 1); // no miss yet: jump ahead
      else next = b.hi - 1; // back up one from the miss
      if (tested.current[next] !== undefined) next = b.lo + 1;
    }
    if (next < 0 || tested.current[next] !== undefined) setStage('result'); else setIdx(next);
  }

  function levels(): { map: Record<string, ChapterLevel>; start: number } {
    const b = bounds.current;
    const start = Math.min(b.lo + 1, chapters.length - 1);
    const map: Record<string, ChapterLevel> = {};
    chapters.forEach((c, i) => {
      const t = tested.current[i];
      map[c.key] = i < start ? (t !== undefined ? 'solid' : 'assumed') : i === start ? (t !== undefined && t > 0 ? 'shaky' : 'start') : 'ahead';
    });
    return { map, start };
  }

  if (stage === 'intro') return (
    <div className="session"><main>
      <div className="card">
        <h1>Find your starting point</h1>
        <p>A short quiz of about 20 minutes walks along the path, from whole numbers toward algebra. It moves ahead when you’re right and backs up when you miss, so you start at your real level, not page 1.</p>
        <p className="muted">Work on paper if it helps. Don’t look anything up: a miss here just means that topic gets taught.</p>
        <div className="actions">
          <button className="btn primary" onClick={() => setStage('quiz')}>Start the quiz</button>
          <div className="row"><button className="btn ghost" onClick={() => applyPlacement({}, null)}>Skip it and start from the beginning</button></div>
        </div>
      </div>
    </main></div>
  );

  if (stage === 'result') {
    const { map, start } = levels();
    const solid = chapters.filter((c) => map[c.key] === 'solid' || map[c.key] === 'assumed');
    const st = chapters[start];
    return (
      <div className="session"><main>
        <div className="card">
          <h1>Your skill map</h1>
          <p className="big-line">
            {solid.length ? <>Solid through <b>{solid[solid.length - 1].ch.title}</b> · </> : null}
            {map[st.key] === 'shaky' ? <>Shaky on <b>{st.ch.title}</b> · </> : null}
            Start at <b>{st.ch.title}</b>
          </p>
          <ul className="map">
            {chapters.map((c) => <li key={c.key} className={map[c.key]}><span className="dot" />{c.book.title} {c.ch.n}: {c.ch.title}<em>{map[c.key] === 'solid' ? 'solid' : map[c.key] === 'assumed' ? 'solid (not tested)' : map[c.key] === 'shaky' ? 'shaky — start here' : map[c.key] === 'start' ? 'start here' : ''}</em></li>)}
          </ul>
          <p className="muted small">Skills you already know aren’t skipped forever. They come back as occasional low-priority reviews.</p>
          <div className="actions"><button className="btn primary" onClick={() => applyPlacement(map, st.key)}>Go to today’s session</button></div>
        </div>
      </main></div>
    );
  }

  const q = qs?.[qi];
  return (
    <div className="session">
      <header className="bar"><div className="progress"><i style={{ width: `${Math.min(100, (asked / (CFG.placementMaxChapters * CFG.placementPerChapter * 0.7)) * 100)}%` }} /></div><span className="part">Placement</span></header>
      <main>
        {!q ? <Loading error={error} retry={() => load(idx)} /> : (
          <>
            <p className="chip">{chapters[idx].ch.title}</p>
            <Problem key={q.item.id} sec={q.sec} skill={q.skill} item={q.item} graded={false} oneShot
              onResult={(r) => { if (r.correct) right.current++; setAsked((a) => a + 1); return null; }}
              onNext={() => { if (qi + 1 < qs!.length) setQi(qi + 1); else finishChapter(idx, right.current, qs!.length); }} />
            <div className="actions"><button className="btn ghost" onClick={() => { setAsked((a) => a + 1); if (qi + 1 < qs!.length) setQi(qi + 1); else finishChapter(idx, right.current, qs!.length); }}>I don’t know this one</button></div>
            <Credit sec={q.sec} />
          </>
        )}
      </main>
    </div>
  );
}
