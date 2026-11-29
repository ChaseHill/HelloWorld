import { useEffect, useMemo, useState } from 'react';
import { aiError, aiOn, explainFeedback } from '../ai';
import { CFG } from '../config';
import { cat, examples, pick, secOf, skillIn } from '../content';
import type { SectionContent } from '../content-types';
import { addTime, advance, angleCheck, clearMissRun, countAngle, dueTomorrow, finishSession, prerequisite, ratingFor, record, setMistakeWhy } from '../engine';
import { getState, useStore, type Step } from '../store';
import { Credit, Html, inDays, Loading, plural, useSection } from './common';
import { Lesson } from './Lesson';
import { Problem } from './Problem';
import { Sprint } from './Sprint';

const PART: Record<Step['k'], string> = { sprint: 'Warm-up', warm: 'Warm-up', concept: 'Warm-up', refresh: 'Refresher', lesson: 'New idea', mixed: 'Mixed set', quiz: 'Weekly quiz', explain: 'Explain it', wrap: 'Wrap' };

function Practice({ sec, step, onNext }: { sec: SectionContent; step: Extract<Step, { k: 'warm' | 'mixed' | 'quiz' }>; onNext: (insert?: Step[]) => void }) {
  const skill = skillIn(sec, step.skill);
  const chosen = useMemo(() => pick(skill, getState().cards[step.skill]?.recent, aiOn()), [step.skill, sec.id]);
  const [insert, setInsert] = useState<Step[] | undefined>();
  useEffect(() => { if (!chosen) onNext(); }, [chosen]);
  if (!chosen) return null;
  const intro = step.k === 'warm' ? 'From an earlier topic. Recall first; help stays hidden until you try.' : step.k === 'quiz' ? 'Mixed quiz across everything so far.' : 'Mixed set. Decide which method fits before you start.';
  return (
    <>
      <p className="chip">{cat().byId.get(step.skill)?.title}</p>
      <Problem key={chosen.item.id} sec={sec} skill={skill} item={chosen.item} ex={chosen.ex} graded intro={intro}
        onResult={(r) => {
          const rating = ratingFor(r.correct, r.usedHelp, r.ms);
          const days = record(step.skill, chosen.item.id, rating, r.ms, step.k, r.given);
          // repeated misses route to the earlier skill for a quick refresher, then back
          const c = getState().cards[step.skill];
          if (c && c.missRun >= CFG.missesToRefresher && step.k !== 'quiz') {
            const pre = prerequisite(step.skill);
            if (pre) { setInsert([{ k: 'refresh', skill: pre.id, forSkill: step.skill }, { k: 'mixed', skill: step.skill }]); clearMissRun(step.skill); }
          }
          // a second angle: once a skill is well known, a right answer is followed by a "why" question
          if (r.correct && !r.usedHelp && step.k !== 'quiz') {
            const id = angleCheck(getState(), step.skill);
            if (id) { setInsert([{ k: 'concept', id, why: true }]); countAngle(); }
          }
          return days;
        }}
        traps={sec.key?.traps} onDiagnose={(w) => setMistakeWhy(chosen.item.id, w)}
        onNext={() => onNext(insert)} nextLabel={insert ? (insert[0].k === 'refresh' ? 'Quick refresher' : 'Now the why') : 'Next'} />
    </>
  );
}

function Refresher({ sec, step, onNext }: { sec: SectionContent; step: Extract<Step, { k: 'refresh' }>; onNext: () => void }) {
  const skill = skillIn(sec, step.skill);
  const ex = examples(skill)[0];
  const [shown, setShown] = useState(1);
  return (
    <div>
      <p className="chip">Quick refresher</p>
      <h2>{skill.title}</h2>
      <p className="muted small">Two misses in a row on “{cat().byId.get(step.forSkill)?.title}”. That usually means an earlier idea needs a moment. Walk through this, then you’ll go back.</p>
      {ex ? (
        <>
          <div className="card q"><Html h={ex.q} className="big" /></div>
          <div className="steps">{ex.steps.slice(0, shown).map((h, i) => <div className="step" key={i}><span className="n">{i + 1}</span><Html h={h} /></div>)}</div>
        </>
      ) : skill.blocks.map((b, i) => b.t === 'h' && <Html key={i} h={b.h} className="prose" />)}
      <div className="actions">
        {ex && shown < ex.steps.length ? <button className="btn primary" onClick={() => setShown(shown + 1)}>Next step</button> : <button className="btn primary" onClick={onNext}>Back to it</button>}
      </div>
    </div>
  );
}

/**
 * Keystone checks: "prove it" questions on the one idea a section rests on.
 * A miss shows why, and the question returns before the session can end.
 */
function CoreCheck({ sec, cardId, why, onNext }: { sec: SectionContent; cardId?: string; why?: boolean; onNext: () => void }) {
  const checks = sec.key!.checks;
  const queue0 = useMemo(() => {
    if (cardId) return [+cardId.split(':')[2].slice(1)].filter((i) => checks[i]);
    const cards = getState().cards;
    const all = checks.map((_, i) => i);
    const unseen = all.filter((i) => !cards[`c:${sec.id}:k${i}`]);
    return (unseen.length ? unseen : all.sort(() => Math.random() - 0.5)).slice(0, CFG.checksPerSession);
  }, [sec.id, cardId]);
  const [queue, setQueue] = useState(queue0);
  const [seen, setSeen] = useState<number[]>([]);
  const [pickd, setPick] = useState<number | null>(null);
  const [days, setDays] = useState<number | null>(null);
  const [t0, setT0] = useState(Date.now());
  const i = queue[0];
  const c = checks[i];
  const [round, setRound] = useState(0);
  const order = useMemo(() => (c ? c.options.map((_, k) => k).sort(() => Math.random() - 0.5) : []), [i, round]);
  useEffect(() => { if (!c) onNext(); }, [c]);
  if (!c) return null;
  const done = pickd !== null, right = pickd === c.answer;
  return (
    <div>
      <p className="chip">{why ? 'Now the why · you can do it; say why it works' : cardId ? 'Keystone review' : 'Explain it · prove the one idea'}</p>
      <p className="muted small">{sec.n} {sec.title}</p>
      <h2>{c.q}</h2>
      <div className="options">
        {order.map((k) => (
          <button key={k} className={`option ${done ? (k === c.answer ? 'right' : k === pickd ? 'wrong' : '') : ''}`} disabled={done}
            onClick={() => {
              setPick(k);
              const ms = Date.now() - t0;
              if (!seen.includes(i)) setDays(record(`c:${sec.id}:k${i}`, 'check', ratingFor(k === c.answer, false, Math.max(ms, CFG.quickSeconds * 1000 + 1)), ms, 'explain'));
              setSeen((x) => [...x, i]);
            }}>{c.options[k]}</button>
        ))}
      </div>
      {done && <div className={`msg ${right ? 'good' : 'bad'}`}><b>{right ? 'Right.' : 'Wrong.'}</b> {c.why}{!right && <p>You will get this one again before the session ends.</p>}{right && days !== null && seen.filter((x) => x === i).length === 1 && <p>Comes back {inDays(days)}.</p>}</div>}
      {done && <div className="actions"><button className="btn primary" onClick={() => { setQueue((q) => (right ? q.slice(1) : [...q.slice(1), i])); setPick(null); setRound((r) => r + 1); setT0(Date.now()); }}>Continue</button></div>}
      {!cardId && <div className="core"><div className="core-h">The one idea</div><p>{sec.key!.core}</p></div>}
    </div>
  );
}

/** Explain it: usually pick the right statement from a few options; otherwise write one sentence. */
function Explain({ sec, cardId, onNext }: { sec: SectionContent; cardId?: string; onNext: () => void }) {
  const titled = sec.concepts.map((c, i) => ({ ...c, i })).filter((c) => c.f);
  const target = useMemo(() => {
    if (cardId) return titled.find((c) => c.i === +cardId.split(':')[2]);
    const cards = getState().cards;
    const unseen = titled.filter((c) => !cards[`c:${sec.id}:${c.i}`]);
    const from = unseen.length ? unseen : titled;
    return from[Math.floor(Math.random() * from.length)];
  }, [sec.id, cardId]);
  const options = useMemo(() => {
    if (!target) return [];
    const others = titled.filter((c) => c.i !== target.i && c.b !== target.b).sort(() => Math.random() - 0.5).slice(0, 2);
    return [...others, target].sort(() => Math.random() - 0.5);
  }, [target]);
  const [pickd, setPick] = useState<number | null>(null);
  const [text, setText] = useState('');
  const [fb, setFb] = useState<{ ok: boolean; s: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [days, setDays] = useState<number | null>(null);
  const [t0] = useState(Date.now());

  if (target && options.length >= 3) {
    const done = pickd !== null;
    return (
      <div>
        <p className="chip">Explain it</p>
        <h2>Which of these goes with “{target.f.replace(/[.:]$/, '')}”?</h2>
        <div className="options">
          {options.map((o) => (
            <button key={o.i} className={`option ${done ? (o.i === target.i ? 'right' : o.i === pickd ? 'wrong' : '') : ''}`} disabled={done}
              onClick={() => { setPick(o.i); setDays(record(`c:${sec.id}:${target.i}`, 'concept', ratingFor(o.i === target.i, false, Date.now() - t0), Date.now() - t0, 'explain')); }}>
              <Html h={o.b} />
            </button>
          ))}
        </div>
        {done && <p className={`msg ${pickd === target.i ? 'good' : 'bad'}`}>{pickd === target.i ? 'Right.' : 'Not that one. The right statement is marked.'} This idea comes back {inDays(days)}.</p>}
        {done && <div className="actions"><button className="btn primary" onClick={onNext}>Continue</button></div>}
      </div>
    );
  }
  const concept = sec.concepts[0]?.b ?? sec.objectives.join('; ');
  return (
    <div>
      <p className="chip">Explain it</p>
      <h2>In one sentence, how would you explain today’s idea to a friend?</h2>
      <p className="muted small">{sec.title}</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="One sentence is enough" aria-label="Your explanation" disabled={!!fb} />
      {fb && <p className={`msg ${fb.ok ? 'good' : 'info'}`}>{fb.s}</p>}
      {fb && !aiOn() && concept && <div className="msg info"><b>From the book</b><Html h={concept} /></div>}
      <div className="actions">
        {!fb ? (
          <button className="btn primary" disabled={busy} onClick={async () => {
            if (!text.trim()) { setFb(null); return; }
            if (!aiOn()) { setFb({ ok: true, s: 'Saved. Compare it with the book’s wording below.' }); return; }
            setBusy(true);
            try { const r = await explainFeedback({ section: `${sec.bookTitle} ${sec.n} ${sec.title}`, skill: sec.title, question: '' }, concept, text); setFb({ ok: r.correct, s: r.feedback }); }
            catch (e) { setFb({ ok: true, s: aiError(e) }); }
            setBusy(false);
          }}>{busy ? 'Reading…' : 'Done'}</button>
        ) : <button className="btn primary" onClick={onNext}>Continue</button>}
        {!fb && <div className="row"><button className="btn ghost" onClick={onNext}>Skip</button></div>}
      </div>
    </div>
  );
}

function Skip({ onNext }: { onNext: () => void }) { useEffect(() => { onNext(); }, []); return null; }

function Wrap({ onDone }: { onDone: () => void }) {
  const s = useStore();
  const ses = s.session!;
  const back = dueTomorrow(s);
  const c = cat();
  const mins = Math.max(1, Math.round((Date.now() - ses.startedAt) / 60000));
  return (
    <div className="card">
      <h2>{ses.quiz ? 'Quiz done' : 'Session done'}</h2>
      <div className="stats">
        <div><b>{ses.right}/{ses.total}</b><span>right first time</span></div>
        <div><b>{mins} min</b><span>this sitting</span></div>
        {!ses.quiz && <div><b>{ses.learned.length}</b><span>new {ses.learned.length === 1 ? 'idea' : 'ideas'}</span></div>}
      </div>
      {ses.learned.length > 0 && <p><b>Learned today:</b> {ses.learned.map((id) => c.byId.get(id)?.title).join('; ')}</p>}
      <p><b>Coming back tomorrow:</b> {back.length ? `${plural(back.length, 'review')}${back.length ? ' — ' + back.slice(0, 3).map((id) => c.byId.get(id)?.title).join('; ') + (back.length > 3 ? '…' : '') : ''}` : 'nothing due yet. A new idea is waiting.'}</p>
      {ses.waiting > 0 && <p className="muted small">{plural(ses.waiting, 'more review')} waiting; they’re spread over the next few days.</p>}
      <div className="actions"><button className="btn primary" onClick={onDone}>Finish</button></div>
    </div>
  );
}

export function Session({ onExit }: { onExit: () => void }) {
  const s = useStore();
  const ses = s.session;
  const step = ses?.steps[ses.at];
  const secId = !step || step.k === 'wrap' || step.k === 'sprint' ? undefined : step.k === 'explain' ? step.sec : step.k === 'concept' ? step.id.split(':')[1] : secOf(step.skill);
  const { sec, error, retry } = useSection(secId);

  // time on task, counted only while the app is visible
  useEffect(() => {
    let last = Date.now();
    const tick = () => { const now = Date.now(); if (document.visibilityState === 'visible' && now - last < 60000) addTime(now - last); last = now; };
    const id = setInterval(tick, 15000);
    return () => { tick(); clearInterval(id); };
  }, []);

  if (!ses || !step) return null;
  const next = (insert?: Step[]) => { advance(insert); window.scrollTo(0, 0); };
  const pct = Math.round((ses.at / Math.max(1, ses.steps.length - 1)) * 100);

  return (
    <div className="session">
      <header className="bar">
        <button className="icon" onClick={onExit} aria-label="Pause and go back">✕</button>
        <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${pct}%` }} /></div>
        <span className="part">{PART[step.k]}</span>
      </header>
      <main>
        {step.k === 'wrap' ? <Wrap onDone={() => { finishSession(); onExit(); }} />
          : step.k === 'sprint' ? <Sprint onDone={() => next()} />
          : !sec ? <Loading error={error} retry={retry} />
          : step.k === 'lesson' ? <Lesson key={step.skill} sec={sec} skillId={step.skill} onDone={() => next()} />
          : step.k === 'refresh' ? <Refresher key={ses.at} sec={sec} step={step} onNext={() => next()} />
          : step.k === 'explain' ? (sec.key?.checks.length ? <CoreCheck key={ses.at} sec={sec} onNext={() => next()} /> : <Explain key={ses.at} sec={sec} onNext={() => next()} />)
          : step.k === 'concept' ? (step.id.split(':')[2].startsWith('k') ? (sec.key ? <CoreCheck key={ses.at} sec={sec} cardId={step.id} why={step.why} onNext={() => next()} /> : <Skip onNext={() => next()} />) : <Explain key={ses.at} sec={sec} cardId={step.id} onNext={() => next()} />)
          : <Practice key={ses.at} sec={sec} step={step} onNext={next} />}
        {sec && step.k !== 'wrap' && step.k !== 'sprint' && <Credit sec={sec} />}
      </main>
    </div>
  );
}
