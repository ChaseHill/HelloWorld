// The weekly hard problem: one non-routine problem that stays open for a week.
// No timer, no grade. The point is to stay with something difficult and then write it up.
import { useEffect, useState } from 'react';
import { CFG } from '../config';
import { cat } from '../content';
import type { Challenge as Ch } from '../content-types';
import { equivalent } from '../lib/mathexpr';
import { ConfirmButton } from './common';
import { dayNum, getState, update, useStore, type AppState } from '../store';

export function findChallenge(id: string | undefined): Ch | undefined {
  if (!id) return undefined;
  for (const list of Object.values(cat().challenges)) { const f = list.find((c) => c.id === id); if (f) return f; }
  return undefined;
}

/** Chapters whose material has been met: learned in the app, or marked solid at placement. */
function eligible(s: AppState): Ch[] {
  const c = cat();
  const out: Ch[] = [];
  for (const ch of c.chapters) {
    const met = ch.skills.some((k) => s.lessons[k.id] !== undefined) || s.placement?.[ch.key] === 'solid' || s.placement?.[ch.key] === 'assumed';
    if (met) out.push(...(c.challenges[ch.key] ?? []));
  }
  return out.filter((p) => !s.challengesDone[p.id]);
}

/** Close a problem whose week is over and open the next one, the most recent material first. */
export function rollChallenge() {
  const s = getState(), today = dayNum();
  const cur = s.challenge;
  const expired = cur && (today - cur.start >= CFG.challengeDays || (cur.solved !== undefined && today > cur.solved) || (cur.revealed && today > cur.start));
  if (cur && !expired) return;
  const pool = eligible(cur ? { ...s, challengesDone: { ...s.challengesDone, [cur.id]: 'seen' } } : s);
  if (!cur && !pool.length) return;
  update((st) => {
    if (cur) st.challengesDone = { ...st.challengesDone, [cur.id]: cur.solved !== undefined ? 'solved' : 'seen' };
    const nextOne = pool[pool.length - 1 - Math.floor(Math.random() * Math.min(3, pool.length))];
    st.challenge = nextOne ? { id: nextOne.id, start: today, tries: 0, hints: 0, notes: '' } : undefined;
  });
}

export function ChallengeView({ onExit }: { onExit: () => void }) {
  const s = useStore();
  const st = s.challenge;
  const p = findChallenge(st?.id);
  const [val, setVal] = useState('');
  const [msg, setMsg] = useState('');
  useEffect(() => { if (!st || !p) onExit(); }, [st, p]);
  if (!st || !p) return null;
  const day = dayNum() - st.start + 1;
  const left = CFG.challengeDays - day + 1;
  const solved = st.solved !== undefined;
  const open = !solved && !st.revealed;
  const set = (fn: (c: NonNullable<AppState['challenge']>) => void) => update((x) => { if (x.challenge) { const c = { ...x.challenge }; fn(c); x.challenge = c; } });
  // a hint is earned by an honest attempt or by a day of thinking, one at a time
  const hintsEarned = Math.min(p.hints.length, st.tries + (day - 1));
  const canGiveUp = day >= CFG.challengeGiveUpDay;

  return (
    <div className="session">
      <header className="bar"><button className="icon" onClick={onExit} aria-label="Back">✕</button><span className="part">Hard problem · day {day} of {CFG.challengeDays}</span></header>
      <main>
        <h2>{p.title}</h2>
        <div className="card q"><p className="big">{p.problem}</p></div>
        <p className="muted small">No timer and no grade. Stay with it across the week: think on paper, sleep on it, come back. {open ? `${left} ${left === 1 ? 'day' : 'days'} left.` : ''}</p>

        {st.hints > 0 && <div className="steps"><div className="steps-h">Hints</div>{p.hints.slice(0, st.hints).map((h, i) => <div className="step" key={i}><span className="n">{i + 1}</span><p>{h}</p></div>)}</div>}

        {open && (
          <>
            <input className="plain-input" value={val} onChange={(e) => setVal(e.target.value)} placeholder="Your final answer" aria-label="Your final answer" autoCapitalize="off" autoCorrect="off" onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} />
            {msg && <p className="msg bad" role="status">{msg}</p>}
            <div className="actions">
              <button className="btn primary" onClick={() => {
                if (!val.trim()) { setMsg('Enter an answer first.'); return; }
                if (equivalent(p.answer, val)) { set((c) => { c.tries++; c.solved = dayNum(); }); setMsg(''); }
                else { set((c) => { c.tries++; }); setMsg('Not it. Check each condition in the problem against your answer, then look for what you assumed.'); }
              }}>Check</button>
              <div className="row">
                {st.hints < p.hints.length && (st.hints < hintsEarned
                  ? <button className="btn ghost" onClick={() => set((c) => { c.hints++; })}>Show hint {st.hints + 1} of {p.hints.length}</button>
                  : <span className="muted small pad">The next hint opens after another attempt or tomorrow.</span>)}
                {canGiveUp && <ConfirmButton label="Open the solution" ask="Open the solution? This closes the problem." yes="Open it" onConfirm={() => set((c) => { c.revealed = true; })} />}
              </div>
            </div>
          </>
        )}

        {solved && <p className="msg good"><b>Solved</b> on day {st.solved! - st.start + 1}, after {st.tries} {st.tries === 1 ? 'attempt' : 'attempts'}{st.hints ? ` and ${st.hints} ${st.hints === 1 ? 'hint' : 'hints'}` : ' with no hints'}. Now write it up.</p>}

        <h3>Your write-up</h3>
        <p className="muted small">{open ? 'Keep working notes here. They are saved on this phone.' : 'Explain why the answer is forced, in your own words, before reading the solution below.'}</p>
        <textarea rows={5} value={st.notes} onChange={(e) => set((c) => { c.notes = e.target.value; })} placeholder="What have you tried? What do you know for sure?" aria-label="Your write-up" />

        {!open && (
          <details className="more" open={st.revealed}>
            <summary>{solved ? 'Compare with a written solution' : 'Solution'}</summary>
            <p><b>Answer: {p.answer}</b></p>
            <p>{p.solution}</p>
          </details>
        )}
        <p className="credit">An original problem written for this app, not from OpenStax. A new one opens when this week ends.</p>
      </main>
    </div>
  );
}
