// The lesson loop for each new idea:
// puzzle first -> the why -> worked example -> fading -> practice until smooth -> apply it.
import { useEffect, useMemo, useState } from 'react';
import { aiError, aiOn, applyProblem, whyLines, type Applied, type Ctx } from '../ai';
import { CFG } from '../config';
import { cat, examples, pool, skillIn, type Ex } from '../content';
import type { Item, SectionContent } from '../content-types';
import { accuracy, lessonDone, lessonFailed, record, ratingFor, schedule, setMistakeWhy } from '../engine';
import { equivalent } from '../lib/mathexpr';
import { getState, type Rating } from '../store';
import { Html, inDays } from './common';
import { Problem } from './Problem';
import { visualFor } from './Visuals';

type Phase = { k: 'puzzle' } | { k: 'why' } | { k: 'worked'; ex: Ex; hide: 'none' | 'last' | 'rest' } | { k: 'practice'; item: Item; ex?: Ex; i: number; n: number } | { k: 'apply' } | { k: 'done' };

function Worked({ ex, hide, ctx, onNext }: { ex: Ex; hide: 'none' | 'last' | 'rest'; ctx: Ctx; onNext: () => void }) {
  const total = ex.steps.length;
  const start = hide === 'none' ? Math.min(1, total) : hide === 'last' ? Math.max(1, total - 1) : Math.min(1, total);
  const [shown, setShown] = useState(start);
  const [why, setWhy] = useState<string[] | null>(null);
  useEffect(() => {
    setShown(start); setWhy(null);
    if (aiOn() && total) whyLines(ex.id, { ...ctx, question: ex.q }, ex.steps).then(setWhy, () => {});
  }, [ex.id]);
  const all = shown >= total;
  const title = hide === 'none' ? 'Worked example' : hide === 'last' ? 'Your turn: finish the last step' : 'Your turn: only the first step is given';
  const prompt = hide === 'last' ? 'Work out the last step on paper, then reveal it to compare.' : hide === 'rest' ? 'Carry on from here on paper, then reveal the rest to compare.' : 'Read each step and say to yourself why it works before moving on.';
  return (
    <div>
      <h3>{title}</h3>
      <p className="muted small">{prompt}</p>
      <div className="card q"><Html h={ex.q} className="big" /></div>
      <div className="steps">
        {ex.steps.slice(0, shown).map((h, i) => (
          <div className="step" key={i}><span className="n">{i + 1}</span><div><Html h={h} />{why?.[i] && <p className="why"><b>Why:</b> {why[i]}</p>}</div></div>
        ))}
      </div>
      <div className="actions">
        {!all
          ? <button className="btn primary" onClick={() => setShown(hide === 'none' ? shown + 1 : total)}>{hide === 'none' ? 'Next step' : hide === 'last' ? 'Reveal the last step' : 'Reveal the rest'}</button>
          : <button className="btn primary" onClick={onNext}>Continue</button>}
      </div>
    </div>
  );
}

function Apply({ sec, ctx, id, onNext }: { sec: SectionContent; ctx: Ctx; id: string; onNext: () => void }) {
  const [p, setP] = useState<Applied | null>(null);
  const [err, setErr] = useState('');
  const [val, setVal] = useState('');
  const [state, setState] = useState<'open' | 'right' | 'wrong' | 'shown'>('open');
  const book = sec.everyday.find((e) => e.a) ?? sec.everyday[0];
  useEffect(() => { if (aiOn()) applyProblem(id, ctx).then(setP, (e) => setErr(aiError(e))); }, [id]);
  useEffect(() => { if (!book && (!aiOn() || err)) onNext(); }, [err]);
  if (aiOn() && !p && !err) return <div className="card center muted">Writing a problem from your world…</div>;
  if (!book && !p) return null;
  return (
    <div>
      <h3>Apply it</h3>
      {p ? (
        <>
          <p className="muted small">A real-world problem ({p.domain}). Not graded.</p>
          <div className="card q"><p className="big">{p.problem}</p></div>
          {state !== 'shown' && <input className="plain-input" value={val} onChange={(e) => setVal(e.target.value)} placeholder="Your answer" aria-label="Your answer" />}
          {state === 'right' && <p className="msg good">Correct. {p.solution}</p>}
          {state === 'wrong' && <p className="msg bad">Not yet. Try once more, or see the solution.</p>}
          {state === 'shown' && <p className="msg info"><b>{p.answer}</b>. {p.solution}</p>}
          <div className="actions">
            {state === 'open' || state === 'wrong'
              ? <><button className="btn primary" onClick={() => setState(!val.trim() ? state : equivalent(p.answer, val) ? 'right' : 'wrong')}>Check</button>
                <div className="row"><button className="btn ghost" onClick={() => setState('shown')}>See the solution</button></div></>
              : <button className="btn primary" onClick={onNext}>Continue</button>}
          </div>
        </>
      ) : (
        <>
          {err && <p className="msg info">{err}</p>}
          <p className="muted small">An everyday problem from the book. Work it on paper. Not graded.</p>
          <div className="card q"><Html h={book.q} className="big" /></div>
          {state === 'shown' && <div className="msg info"><b>Book answer</b>{book.a ? <Html h={book.a} /> : <p>The book gives no answer for this one.</p>}</div>}
          <div className="actions">
            {state === 'open' && book.a ? <button className="btn primary" onClick={() => setState('shown')}>Compare with the book</button> : <button className="btn primary" onClick={onNext}>Continue</button>}
          </div>
        </>
      )}
    </div>
  );
}

export function Lesson({ sec, skillId, onDone }: { sec: SectionContent; skillId: string; onDone: () => void }) {
  const skill = skillIn(sec, skillId);
  const flat = cat().byId.get(skillId)!;
  const ctx: Ctx = { section: `${sec.bookTitle} ${sec.n} ${sec.title}`, skill: skill.title, question: '' };

  const phases = useMemo<Phase[]>(() => {
    const exs = examples(skill);
    const p = pool(skill, aiOn());
    const out: Phase[] = [];
    if (p.length || exs.length) out.push({ k: 'puzzle' });
    out.push({ k: 'why' });
    if (exs[0]) out.push({ k: 'worked', ex: exs[0], hide: 'none' });
    if (exs[1] && exs[1].steps.length > 1) out.push({ k: 'worked', ex: exs[1], hide: 'last' });
    if (exs[2] && exs[2].steps.length > 1) out.push({ k: 'worked', ex: exs[2], hide: 'rest' });
    // practice until smooth: more problems when accuracy is low, fewer when it is high
    const acc = accuracy(getState());
    const n = Math.min(p.length, (sec.key?.keySkill === skillId ? CFG.keyPractice : CFG.lessonPractice) + (acc !== null && acc < CFG.accLow ? 1 : 0) - (acc !== null && acc > CFG.accHigh + 0.05 ? 1 : 0));
    const order = [...p.filter((x) => exs.indexOf(x.ex!) > 0), ...p.filter((x) => exs.indexOf(x.ex!) <= 0)].slice(1); // keep the first for the puzzle
    const chosen = (order.length >= n ? order : p).slice(0, n);
    chosen.forEach((c, i) => out.push({ k: 'practice', item: c.item, ex: c.ex, i, n: chosen.length }));
    if (sec.everyday.length || aiOn()) out.push({ k: 'apply' });
    out.push({ k: 'done' });
    return out;
  }, [skillId]);

  const [at, setAt] = useState(0);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [back, setBack] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const isKey = sec.key?.keySkill === skillId;
  const allowed = isKey ? CFG.keyPassMisses : CFG.lessonPassMisses;
  const phase = phases[at];
  const next = () => { setAt((a) => a + 1); window.scrollTo(0, 0); };

  useEffect(() => {
    if (phase.k !== 'done') return;
    const misses = ratings.filter((r) => r === 1).length;
    // the standard: a lesson that misses it is not learned and is taken again next session
    if (ratings.length >= 2 && misses > allowed && (getState().retakes[skillId] ?? 0) < CFG.lessonMaxRetakes - 1) { lessonFailed(skillId); setFailed(true); return; }
    lessonDone(flat);
    if (ratings.length) {
      // one scheduler update for the whole lesson
      const agg: Rating = misses >= 2 ? 1 : misses === 1 || ratings.some((r) => r === 2) ? 2 : 3;
      setBack(schedule(skillId, agg));
    }
  }, [phase.k]);

  const puzzle = pool(skill, false)[0] ?? pool(skill, true)[0];
  const firstEx = examples(skill)[0];
  const intro = skill.blocks.slice(0, Math.max(1, skill.blocks.findIndex((b) => b.t === 'ex'))).filter((b) => b.t === 'h');
  const rest = skill.blocks.filter((b) => b.t === 'h' && !intro.includes(b));

  return (
    <div className="lesson">
      <div className="lesson-h">
        <span className="chip">New idea · {at + 1} of {phases.length}</span>
        <h2>{skill.title}</h2>
        <a className="link" href={sec.url} target="_blank" rel="noopener">Read the full section ↗</a>
      </div>

      {phase.k === 'puzzle' && (puzzle?.item.c ? (
        <Problem key="puzzle" sec={sec} skill={skill} item={puzzle.item} ex={undefined} graded={false}
          intro="Puzzle first. Have a go before any teaching. Getting stuck is expected, and this isn’t graded."
          onResult={() => null} onNext={next} nextLabel="See how it works" />
      ) : (
        <div>
          <p className="muted small">Puzzle first. Think about how you might start this. Getting stuck is expected.</p>
          <div className="card q"><Html h={puzzle?.item.q ?? firstEx.q} className="big" /></div>
          <div className="actions"><button className="btn primary" onClick={next}>See how it works</button></div>
        </div>
      ))}
      {phase.k === 'puzzle' && puzzle?.item.c && <div className="actions"><button className="btn ghost" onClick={next}>I’m stuck — show me how it works</button></div>}

      {phase.k === 'why' && (
        <div>
          {sec.key && (
            <div className="core">
              <div className="core-h">The one idea{isKey ? ' · this is the keystone skill' : ''}</div>
              <p>{sec.key.core}</p>
              <p className="muted small">Get this and the rest follows: {sec.key.unlocks}</p>
            </div>
          )}
          <h3>The why</h3>
          {visualFor(sec.title, skill.title)}
          {intro.length ? intro.map((b, i) => b.t === 'h' && <Html key={i} h={b.h} className="prose" />) : <p className="muted">This idea is taught through its examples. Watch for why each step is allowed.</p>}
          {rest.length > 0 && <details className="more"><summary>More from this part of the section</summary>{rest.map((b, i) => b.t === 'h' && <Html key={i} h={b.h} className="prose" />)}</details>}
          {sec.key && sec.key.traps.length > 0 && (
            <div className="traps"><div className="core-h">Where this goes wrong</div><ul>{sec.key.traps.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
          )}
          <div className="actions"><button className="btn primary" onClick={next}>Continue</button></div>
        </div>
      )}

      {phase.k === 'worked' && <Worked key={phase.ex.id + phase.hide} ex={phase.ex} hide={phase.hide} ctx={ctx} onNext={next} />}

      {phase.k === 'practice' && (
        <Problem key={phase.item.id} sec={sec} skill={skill} item={phase.item} ex={phase.ex} graded
          intro={`Practice until smooth · ${phase.i + 1} of ${phase.n}. On your own now; steps are there if you need them.`}
          onResult={(r) => {
            const rating = ratingFor(r.correct, r.usedHelp, r.ms);
            record(skillId, phase.item.id, rating, r.ms, 'lesson', r.given, false);
            setRatings((x) => [...x, rating]);
            return null;
          }}
          traps={sec.key?.traps} onDiagnose={(w) => setMistakeWhy(phase.item.id, w)}
          onNext={next} />
      )}

      {phase.k === 'apply' && <Apply sec={sec} ctx={{ ...ctx, question: firstEx?.q ?? skill.title }} id={skillId} onNext={next} />}

      {phase.k === 'done' && failed && (
        <div className="card">
          <h3>Not passed: {skill.title}</h3>
          <p>{ratings.filter((r) => r === 1).length} of {ratings.length} missed on the first try. The standard is at most {allowed}{isKey ? ', and this is the skill the rest of the section is built on' : ''}.</p>
          <p className="muted">It is not marked as learned. You take this lesson again next session, before anything new. Reread the one idea first.</p>
          {sec.key && <div className="core"><div className="core-h">The one idea</div><p>{sec.key.core}</p></div>}
          <div className="actions"><button className="btn primary" onClick={onDone}>Continue</button></div>
        </div>
      )}
      {phase.k === 'done' && !failed && (
        <div className="card center">
          <h3>Learned: {skill.title}</h3>
          <p className="muted">{ratings.length ? `It comes back ${inDays(back)}, then at longer and longer gaps.` : 'Nothing here can be checked automatically, so it is marked as read. Turn on the AI tutor in Settings to practise it with a photo of your work.'}</p>
          <div className="actions"><button className="btn primary" onClick={onDone}>Continue</button></div>
        </div>
      )}
    </div>
  );
}
