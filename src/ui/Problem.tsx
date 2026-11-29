import { useEffect, useMemo, useRef, useState } from 'react';
import { aiError, aiOn, checkWork, fileToImage, hintLadder, solutionSteps, type AiStep, type Ctx } from '../ai';
import type { Ex } from '../content';
import type { Item, SectionContent, Skill } from '../content-types';
import { gradePart } from '../lib/mathexpr';
import { Html, inDays, Keypad } from './common';

export type Result = { correct: boolean; usedHelp: boolean; ms: number; given: string };
type Props = {
  sec: SectionContent; skill: Skill; item: Item; ex?: Ex;
  graded: boolean; // ungraded problems (puzzle-first, faded practice) never reach the scheduler
  onResult: (r: Result) => number | null; // returns days until this type comes back
  onNext: () => void;
  nextLabel?: string;
  intro?: string;
  traps?: string[]; // the section's known traps, offered when naming a mistake
  onDiagnose?: (why: string) => void; // after a miss: which mistake was it?
  oneShot?: boolean; // placement: one attempt, no help
  givenSteps?: number; // faded support: this many example steps are shown from the start, free
};

export function Problem({ sec, skill, item, ex, graded, onResult, onNext, nextLabel = 'Next', intro, givenSteps = 0, oneShot = false, traps, onDiagnose }: Props) {
  const parts = item.c ?? [];
  const ai = aiOn();
  const tutorGraded = !item.c; // no auto-gradable book answer: the tutor checks typed work or a photo
  const [vals, setVals] = useState<string[]>(() => parts.map(() => ''));
  const [active, setActive] = useState(0);
  const [textKb, setTextKb] = useState(false);
  const [status, setStatus] = useState<'open' | 'right' | 'shown' | 'missed'>('open');
  const [wrong, setWrong] = useState(0);
  const [help, setHelp] = useState(false);
  const [shown, setShown] = useState(givenSteps);
  const [msg, setMsg] = useState<{ t: 'info' | 'bad' | 'good'; s: string } | null>(null);
  const [aiSteps, setAiSteps] = useState<AiStep[] | null>(null);
  const [hints, setHints] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [interval, setIntervalDays] = useState<number | null>(null);
  const [free, setFree] = useState('');
  const [why, setWhy] = useState<string | null>(null);
  const started = useRef(Date.now());
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const ctx: Ctx = { section: `${sec.bookTitle} ${sec.n} ${sec.title}`, skill: skill.title, question: item.q, instruction: item.i, bookAnswer: item.a };

  const vars = useMemo(() => {
    const src = (item.x ?? []).join(' ') + ' ' + parts.map((p) => (p.k === 'expr' ? p.v : '')).join(' ');
    const found = [...new Set(src.toLowerCase().replace(/sqrt|abs|pi|or|and/g, ' ').match(/\b[a-z]\b/g) ?? [])].slice(0, 3);
    return found.length ? found : ['x', 'y'];
  }, [item]);
  const textual = parts[active]?.k === 'text';
  useEffect(() => { if (textual) setTextKb(true); }, [textual]);

  const steps = ex?.steps ?? [];
  const totalSteps = aiSteps ? aiSteps.length : steps.length;

  function finish(correct: boolean) {
    const days = onResult({ correct: correct && wrong === 0, usedHelp: help, ms: Date.now() - started.current, given: tutorGraded ? free : vals.join(' ; ') });
    setIntervalDays(days);
    if (!correct) setMsg(null);
    setStatus(correct ? 'right' : 'shown');
  }

  function type(k: string) {
    const el = inputs.current[active];
    setVals((v) => {
      const cur = v[active] ?? '';
      const at = el?.selectionStart ?? cur.length, end = el?.selectionEnd ?? cur.length;
      const next = cur.slice(0, at) + k + cur.slice(end);
      requestAnimationFrame(() => el?.setSelectionRange(at + k.length, at + k.length));
      return v.map((x, i) => (i === active ? next : x));
    });
  }
  function back() {
    const el = inputs.current[active];
    setVals((v) => {
      const cur = v[active] ?? '';
      const at = el?.selectionStart ?? cur.length, end = el?.selectionEnd ?? cur.length;
      const from = at === end ? Math.max(0, at - 1) : at;
      requestAnimationFrame(() => el?.setSelectionRange(from, from));
      return v.map((x, i) => (i === active ? cur.slice(0, from) + cur.slice(end) : x));
    });
  }

  async function nudge() {
    // a miss nudges toward the first step; it never reveals the answer
    if (ai) {
      try {
        const h = hints.length ? hints : await hintLadder(item.id, ctx);
        setHints(h);
        return h[Math.min(wrong, h.length - 1)];
      } catch { /* fall through to the book */ }
    }
    if (steps.length && shown === 0) setShown(1);
    return steps.length ? 'Look at how the similar example below starts, then try again.' : 'Check your first step, then try again.';
  }

  async function check() {
    if (status !== 'open' || busy) return;
    if (tutorGraded) {
      if (!free.trim()) { setMsg({ t: 'info', s: 'Enter an answer first.' }); return; }
      setBusy(true);
      try {
        const r = await checkWork(ctx, free);
        if (r.correct) { setMsg({ t: 'good', s: r.feedback }); finish(true); }
        else { setWrong((w) => w + 1); setMsg({ t: 'bad', s: r.feedback }); }
      } catch (e) { setMsg({ t: 'info', s: aiError(e) }); }
      setBusy(false);
      return;
    }
    if (vals.some((v) => !v.trim())) { setMsg({ t: 'info', s: parts.length > 1 ? 'Enter an answer for each part first.' : 'Enter an answer first.' }); return; }
    const verdicts = parts.map((p, i) => gradePart(p, vals[i], item.x));
    if (verdicts.every((v) => v.ok)) { setMsg(null); finish(true); return; }
    const v = verdicts.find((x) => !x.ok)!;
    if (v.note === 'unparsed') { setMsg({ t: 'info', s: 'I couldn’t read that as math. Check the brackets and symbols.' }); return; }
    if (v.note === 'unsimplified') { setMsg({ t: 'info', s: 'Right value. Now write it in lowest terms.' }); return; }
    if (v.note === 'restated') { setMsg({ t: 'info', s: 'That’s the problem as given. Work it through to a final answer.' }); return; }
    if (oneShot) { onResult({ correct: false, usedHelp: false, ms: Date.now() - started.current, given: vals.join(' ; ') }); setMsg(null); setStatus('missed'); return; }
    setWrong((w) => w + 1);
    setBusy(true);
    const which = parts.length > 1 ? ` Part ${parts[verdicts.findIndex((x) => !x.ok)].l ?? ''} isn’t right yet.` : '';
    setMsg({ t: 'bad', s: `Not yet.${which} ${await nudge()}` });
    setBusy(false);
  }

  async function nextStep() {
    setHelp(true);
    if (ai && !aiSteps && wrong + shown >= 0 && !steps.length) {
      setBusy(true);
      try { setAiSteps(await solutionSteps(item.id, ctx)); setShown(1); } catch (e) { setMsg({ t: 'info', s: aiError(e) }); }
      setBusy(false);
      return;
    }
    setShown((n) => Math.min(totalSteps, n + 1));
  }

  async function tutorSteps() {
    setHelp(true); setBusy(true);
    try { setAiSteps(await solutionSteps(item.id, ctx)); setShown(1); } catch (e) { setMsg({ t: 'info', s: aiError(e) }); }
    setBusy(false);
  }

  async function photo(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const r = await checkWork(ctx, tutorGraded ? free : vals.join(' ; '), await fileToImage(file));
      setMsg({ t: r.correct ? 'good' : 'bad', s: r.feedback });
      if (tutorGraded) { if (r.correct) finish(true); else setWrong((w) => w + 1); }
    } catch (e) { setMsg({ t: 'info', s: aiError(e) }); }
    setBusy(false);
    if (fileRef.current) fileRef.current.value = '';
  }

  const done = status !== 'open';
  const canShowMore = shown < totalSteps || (ai && !aiSteps && !steps.length);

  return (
    <div className="problem">
      {intro && <p className="muted small">{intro}</p>}
      <div className="card q">
        {item.i && <Html h={item.i} className="instr" />}
        <Html h={item.q} className="big" />
      </div>

      {!done && !tutorGraded && (
        <div className="answer">
          {parts.map((p, i) => (
            <label key={i} className={`field ${i === active ? 'on' : ''}`}>
              {p.l && <span className="tok">{p.l}</span>}
              <input
                ref={(el) => { inputs.current[i] = el; }}
                value={vals[i]} inputMode={textKb || p.k === 'text' ? 'text' : 'none'} autoCapitalize="off" autoCorrect="off" spellCheck={false} autoComplete="off"
                placeholder={p.k === 'text' ? 'Type your answer' : 'Your answer'} aria-label={`Answer${p.l ? ' ' + p.l : ''}`}
                onFocus={() => setActive(i)} onChange={(e) => setVals((v) => v.map((x, j) => (j === i ? e.target.value : x)))}
                onKeyDown={(e) => { if (e.key === 'Enter') void check(); }}
              />
            </label>
          ))}
        </div>
      )}
      {!done && tutorGraded && (
        <div className="answer">
          <textarea value={free} onChange={(e) => setFree(e.target.value)} placeholder="Type your final answer, or work on paper and take a photo" rows={2} aria-label="Your answer" />
        </div>
      )}

      {msg && <p className={`msg ${msg.t}`} role="status">{msg.s}</p>}

      {status === 'right' && (
        <div className="msg good" role="status">
          <b>{wrong === 0 ? 'Correct.' : 'That’s it.'}</b>{' '}
          {graded && interval !== null ? `This type comes back ${inDays(interval)}.` : ''}
          {item.a && wrong > 0 && <Html h={item.a} />}
        </div>
      )}
      {status === 'shown' && (
        <div className="msg info" role="status">
          <b>Answer</b>
          {item.a ? <Html h={item.a} /> : <p>No book answer for this one.</p>}
          {graded && interval !== null && <p>This type comes back {inDays(interval)}.</p>}
        </div>
      )}

      {status === 'missed' && <p className="msg info" role="status">Not this time. That’s useful to know; this topic will be taught.</p>}

      {shown > 0 && (
        <div className="steps">
          <div className="steps-h">{aiSteps ? 'Steps for this problem' : 'A similar worked example'}</div>
          {!aiSteps && ex && <Html h={ex.q} className="ex-q" />}
          {(aiSteps ? aiSteps.slice(0, shown).map((s, i) => (
            <div className="step" key={i}><span className="n">{i + 1}</span><div><p>{s.step}</p><p className="why"><b>Why:</b> {s.why}</p></div></div>
          )) : steps.slice(0, shown).map((h, i) => (
            <div className="step" key={i}><span className="n">{i + 1}</span><Html h={h} /></div>
          )))}
        </div>
      )}

      {!done ? (
        <>
          {!tutorGraded && !textKb && <Keypad vars={vars} onKey={type} onBack={back} onText={() => { setTextKb(true); setTimeout(() => inputs.current[active]?.focus(), 30); }} />}
          {!tutorGraded && textKb && !textual && <button className="link" onClick={() => setTextKb(false)}>Use the math keyboard</button>}
          <div className="actions">
            <button className="btn primary" onClick={() => void check()} disabled={busy}>{busy ? 'Checking…' : tutorGraded ? 'Check with tutor' : 'Check'}</button>
            <div className="row">
              {canShowMore && !oneShot && <button className="btn ghost" onClick={() => void nextStep()} disabled={busy}>Show next step</button>}
              {ai && !aiSteps && steps.length > 0 && wrong > 0 && <button className="btn ghost" onClick={() => void tutorSteps()} disabled={busy}>Steps for this one</button>}
              {ai && !oneShot && <button className="btn ghost" onClick={() => fileRef.current?.click()} disabled={busy}>Photo of my work</button>}
              {wrong >= 2 && <button className="btn ghost" onClick={() => { setHelp(true); finish(false); }}>Show answer</button>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => void photo(e.target.files?.[0])} />
          </div>
        </>
      ) : (
        <>
          {onDiagnose && graded && (wrong > 0 || status === 'shown') && (
            <div className="diagnose">
              <div className="core-h">Name the mistake before moving on</div>
              <div className="options">
                {[...(traps ?? []), 'A slip: arithmetic, a sign, or copying it down wrong', 'I did not know how to start', 'Something else'].map((t) => (
                  <button key={t} className={`option ${why === t ? 'right' : ''}`} onClick={() => { setWhy(t); onDiagnose(t); }}>{t}</button>
                ))}
              </div>
            </div>
          )}
          <div className="actions"><button className="btn primary" onClick={onNext} disabled={!!onDiagnose && graded && (wrong > 0 || status === 'shown') && !why}>{nextLabel}</button></div>
        </>
      )}
    </div>
  );
}
