import { useEffect, useMemo, useRef, useState } from 'react';
import { findChallenge, rollChallenge } from './Challenge';
import { FAMILIES } from './Sprint';
import { aiError, testKey } from '../ai';
import { CFG } from '../config';
import { cat } from '../content';
import { accuracy, daysPractised, dueCards, mastery, memoryStrength, planSession, startQuiz, startSession, type Mastery } from '../engine';
import { dayKey, dayNum, exportBackup, importBackup, resetAll, update, useStore, type AppState } from '../store';
import { Card, ConfirmButton, Credit, Html, Loading, plural, useSection } from './common';

const pct = (x: number | null) => (x === null ? '—' : `${Math.round(x * 100)}%`);

function chapterFill(s: AppState, key: string): number {
  const ch = cat().chapters.find((c) => c.key === key)!;
  const gradable = ch.skills.filter((k) => k.n > 0);
  if (!gradable.length) return 0;
  const score: Record<Mastery, number> = { New: 0, Learning: 0.34, Familiar: 0.67, Mastered: 1 };
  return gradable.reduce((a, k) => a + score[mastery(s.cards[k.id], s.lessons[k.id] !== undefined)], 0) / gradable.length;
}

export function Today({ go }: { go: (v: 'session' | 'kenken' | 'challenge') => void }) {
  const s = useStore();
  const c = cat();
  const plan = useMemo(() => planSession(s), [s.cards, s.cursor, s.settings.minutes, s.lessons]);
  const today = s.days[dayKey()];
  const done = !!today?.done;
  const resuming = !!s.session && s.session.day === dayNum();
  const due = dueCards(s).filter(([id]) => !id.startsWith('c:')).length;
  const lesson = plan.lessons[0];
  const current = lesson ?? (s.cursor ? c.byId.get(s.cursor) : undefined);
  const book = current?.book ?? c.index.books[0];
  const kkDone = s.kenken?.day === dayNum() && s.kenken.solved;
  useEffect(() => { rollChallenge(); }, [s.lessons, s.placed]);
  const hard = findChallenge(s.challenge?.id);

  return (
    <main className="page">
      <header className="hello">
        <h1>Today</h1>
        <p className="muted">{done ? 'Session complete. See you tomorrow.' : `About ${s.settings.minutes} minutes`} · {plural(daysPractised(s), 'day')} practised</p>
      </header>

      <Card>
        <ol className="parts">
          <li><b>Warm-up</b><span>{plan.warm.length ? plural(plan.warm.length, 'review') + ' due' : 'no reviews due yet'}</span></li>
          <li><b>New idea</b><span>{plan.consolidate ? 'none today: a consolidation day' : lesson ? `${lesson.title}${s.retakes[lesson.id] ? ' (retake: not passed last time)' : ''}` : 'the path is complete'}</span></li>
          <li><b>Mixed set</b><span>{plural(plan.mixed.length, 'problem')}</span></li>
          <li><b>Explain it</b><span>one prompt</span></li>
        </ol>
        {lesson?.sec.core && !plan.consolidate && <div className="core"><div className="core-h">The one idea in {lesson.sec.n} {lesson.sec.title}</div><p>{lesson.sec.core}</p></div>}
        {plan.waiting > 0 && <p className="muted small">{plural(plan.waiting, 'more review')} waiting. No rush: they’re spread over the next few days.</p>}
        <button className="btn primary" onClick={() => { if (!resuming) startSession(plan); go('session'); }}>
          {resuming ? 'Resume session' : done ? 'Do another session' : 'Start session'}
        </button>
      </Card>

      <div className="two">
        <Card className="stat"><b>{pct(memoryStrength(s))}</b><span>Memory strength</span><small>share of what you’ve learned that you’d recall today</small></Card>
        <Card className="stat"><b>{due}</b><span>Reviews due</span><small>{due > plan.warm.length ? 'spread over coming days' : 'all in today’s session'}</small></Card>
      </div>

      <Card>
        <div className="path-h"><b>{book.title}</b><span className="muted small">{current ? `Chapter ${current.ch.n}: ${current.ch.title}` : ''}</span></div>
        <div className="dots" aria-label="Chapters in this book">
          {book.chapters.map((ch) => {
            const fill = chapterFill(s, `${book.slug}/${ch.n}`);
            return <span key={ch.n} className={`dotc ${current?.ch === ch ? 'cur' : ''}`} title={`${ch.n}. ${ch.title}`} style={{ background: `conic-gradient(var(--accent) ${fill * 360}deg, var(--line) 0)` }}><i>{ch.n}</i></span>;
          })}
        </div>
      </Card>

      {plan.quiz && !resuming && (
        <Card className="rowcard"><div><b>Weekly mixed quiz</b><span className="muted small">{CFG.weeklyQuizCount} problems across everything so far</span></div>
          <button className="btn ghost" onClick={() => { startQuiz(); go('session'); }}>Take it</button></Card>
      )}

      {hard && s.challenge && (
        <Card className="rowcard"><div><b>This week’s hard problem</b><span className="muted small">{hard.title} · {s.challenge.solved !== undefined ? 'solved' : s.challenge.revealed ? 'solution opened' : `day ${dayNum() - s.challenge.start + 1} of ${CFG.challengeDays}, ${s.challenge.tries} ${s.challenge.tries === 1 ? 'attempt' : 'attempts'}`}</span></div>
          <button className="btn ghost" onClick={() => go('challenge')}>Open</button></Card>
      )}

      <Card className={`rowcard ${done ? '' : 'locked'}`}>
        <div><b>KenKen cooldown</b><span className="muted small">{done ? (kkDone ? 'Solved today. Play again if you like.' : 'Unlocked. A small reward.') : 'Unlocks after today’s session'}</span></div>
        {done ? <button className="btn ghost" onClick={() => go('kenken')}>Play</button> : <span aria-hidden className="lock">🔒</span>}
      </Card>
    </main>
  );
}

export function Progress() {
  const s = useStore();
  const c = cat();
  const [open, setOpen] = useState<string | null>(null);
  const days = Array.from({ length: 14 }, (_, i) => dayNum() - 13 + i).map((n) => ({ n, d: s.days[dayKey(n)] }));
  const maxMin = Math.max(25, ...days.map((x) => (x.d?.ms ?? 0) / 60000));
  const totalMs = Object.values(s.days).reduce((a, d) => a + d.ms, 0);
  const learned = Object.keys(s.lessons).length;
  const counts = { Mastered: 0, Familiar: 0, Learning: 0 } as Record<string, number>;
  c.skills.forEach((k) => { const m = mastery(s.cards[k.id], s.lessons[k.id] !== undefined); if (m !== 'New') counts[m]++; });
  const weekAcc = (from: number, to: number) => { const a = s.attempts.filter((x) => x.t >= from && x.t < to && x.k !== 'explain'); return a.length >= 5 ? a.filter((x) => x.r >= 2).length / a.length : null; };
  const now = Date.now(), W = 7 * 86400000;

  return (
    <main className="page">
      <header className="hello"><h1>Progress</h1></header>
      <div className="two">
        <Card className="stat"><b>{pct(memoryStrength(s))}</b><span>Memory strength</span><small>average predicted recall across everything learned</small></Card>
        <Card className="stat"><b>{pct(accuracy(s))}</b><span>Recent accuracy</span><small>target {Math.round(CFG.accLow * 100)}–{Math.round(CFG.accHigh * 100)}%: hard enough to stick</small></Card>
      </div>
      <Card>
        <b>Last 14 days</b>
        <div className="bars" role="img" aria-label="Minutes practised per day over the last 14 days">
          {days.map((x) => <span key={x.n} title={`${dayKey(x.n)}: ${Math.round((x.d?.ms ?? 0) / 60000)} min`}><i className={x.d?.done ? 'done' : ''} style={{ height: `${Math.max(3, ((x.d?.ms ?? 0) / 60000 / maxMin) * 100)}%` }} /></span>)}
        </div>
        <div className="stats">
          <div><b>{totalMs < 3600000 ? `${Math.round(totalMs / 60000)} min` : `${Math.round(totalMs / 360000) / 10} h`}</b><span>time spent</span></div>
          <div><b>{learned}</b><span>ideas learned</span></div>
          <div><b>{daysPractised(s)}</b><span>days practised</span></div>
        </div>
        <p className="muted small">Accuracy trend: {pct(weekAcc(now - 2 * W, now - W))} the week before → {pct(weekAcc(now - W, now))} this week. Missed days never reset anything.</p>
      </Card>
      {Object.keys(s.fluency).length > 0 && (
        <Card>
          <b>Fluency</b>
          <p className="muted small">Accuracy and typical answer time in the daily sprint. Slow or shaky families come up more often.</p>
          {Object.entries(FAMILIES).filter(([k]) => s.fluency[k]).map(([k, f]) => (
            <div key={k} className="flu"><span>{f.label}</span><em>{Math.round(s.fluency[k].right * 100)}% · {(s.fluency[k].ms / 1000).toFixed(1)}s</em></div>
          ))}
        </Card>
      )}
      <Card>
        <b>Hard problems</b>
        <p className="muted small">{Object.values(s.challengesDone).filter((x) => x === 'solved').length} solved, {Object.values(s.challengesDone).filter((x) => x === 'seen').length} closed unsolved. One opens each week from material you have met.</p>
      </Card>
      <Card>
        <b>Mastery</b>
        <div className="legend"><span className="m Mastered">Mastered {counts.Mastered}</span><span className="m Familiar">Familiar {counts.Familiar}</span><span className="m Learning">Learning {counts.Learning}</span><span className="m New">New</span></div>
        {c.index.books.map((b) => (
          <div key={b.slug} className="book-path">
            <h3>{b.title}</h3>
            {b.chapters.map((ch) => {
              const key = `${b.slug}/${ch.n}`;
              const fill = chapterFill(s, key);
              return (
                <div key={key} className="chap">
                  <button className="chap-h" onClick={() => setOpen(open === key ? null : key)} aria-expanded={open === key}>
                    <span className="dotc" style={{ background: `conic-gradient(var(--accent) ${fill * 360}deg, var(--line) 0)` }}><i>{ch.n}</i></span>
                    <span>{ch.title}</span><em>{Math.round(fill * 100)}%</em>
                  </button>
                  {open === key && ch.core && <div className="sec"><div className="core"><div className="core-h">What this chapter rests on</div><p>{ch.core.core}</p><p className="muted small">Built on: {ch.core.builds_on} Unlocks: {ch.core.unlocks}</p></div></div>}
                  {open === key && ch.sections.map((sec) => (
                    <div key={sec.id} className="sec"><div className="sec-t">{sec.n} {sec.title}</div>
                      {sec.core && <p className="muted small">{sec.core}</p>}
                      {sec.skills.map((k) => <span key={k.id} className={`m ${mastery(s.cards[k.id], s.lessons[k.id] !== undefined)}`}>{sec.key === k.id ? '★ ' : ''}{k.title}</span>)}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </Card>
    </main>
  );
}

function MistakeRow({ m }: { m: AppState['mistakes'][number] }) {
  const [open, setOpen] = useState(false);
  const { sec, error, retry } = useSection(open ? m.sec : undefined);
  const skill = cat().byId.get(m.skill);
  const item = useMemo(() => {
    if (!sec) return undefined;
    for (const sk of sec.skills) { for (const b of sk.blocks) if (b.t === 'ex') { const f = b.tries.find((t) => t.id === m.item); if (f) return f; } const p = sk.practice.find((t) => t.id === m.item); if (p) return p; }
    return sec.review.find((t) => t.id === m.item);
  }, [sec]);
  return (
    <div className="mistake">
      <button className="chap-h" onClick={() => setOpen(!open)} aria-expanded={open}><span>{skill?.title ?? 'Problem'}{m.why && <small className="muted why-line">{m.why}</small>}</span><em>{new Date(m.t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</em></button>
      {open && (!sec ? <Loading error={error} retry={retry} /> : item ? (
        <div className="mistake-b">
          {item.i && <Html h={item.i} className="instr" />}
          <Html h={item.q} />
          {m.given && <p className="muted small">You answered: {m.given}</p>}
          {item.a && <div className="msg info"><b>Book answer</b><Html h={item.a} /></div>}
          <Credit sec={sec} />
        </div>
      ) : <p className="muted small">This problem is no longer in the content.</p>)}
    </div>
  );
}

export function Mistakes() {
  const s = useStore();
  return (
    <main className="page">
      <header className="hello"><h1>Mistakes</h1><p className="muted">Every miss comes back as a review. These are the most recent.</p></header>
      {(() => {
        const counts = new Map<string, number>();
        s.mistakes.forEach((m) => { if (m.why) counts.set(m.why, (counts.get(m.why) ?? 0) + 1); });
        const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
        return top.length > 0 && <Card><b>What keeps going wrong</b><ul className="tight">{top.map(([w, n]) => <li key={w}><b>{n}×</b> {w}</li>)}</ul><p className="muted small">From the mistakes you named. The top one is what to watch for tomorrow.</p></Card>;
      })()}
      {s.mistakes.length === 0 ? <Card className="center muted">No misses yet. They’ll show up here when they happen, and that’s the point of the practice.</Card>
        : <Card>{s.mistakes.slice(0, 40).map((m) => <MistakeRow key={m.t} m={m} />)}</Card>}
    </main>
  );
}

export function Settings() {
  const s = useStore();
  const [test, setTest] = useState('');
  const [note, setNote] = useState('');
  const [backup, setBackup] = useState('');
  const [pasting, setPasting] = useState(false);
  const [pending, setPending] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const set = (fn: (st: AppState['settings']) => void) => update((st) => { const n = { ...st.settings }; fn(n); st.settings = n; });
  return (
    <main className="page">
      <header className="hello"><h1>Settings</h1></header>
      <Card>
        <b>Session length</b>
        <div className="seg" role="group" aria-label="Session length">{[15, 20, 25, 30].map((m) => <button key={m} className={s.settings.minutes === m ? 'on' : ''} onClick={() => set((x) => { x.minutes = m; })}>{m} min</button>)}</div>
        <b>Appearance</b>
        <div className="seg" role="group" aria-label="Appearance">{(['system', 'light', 'dark'] as const).map((t) => <button key={t} className={s.settings.theme === t ? 'on' : ''} onClick={() => set((x) => { x.theme = t; })}>{t[0].toUpperCase() + t.slice(1)}</button>)}</div>
      </Card>
      <Card>
        <b>AI tutor (optional)</b>
        <p className="muted small">With a Claude API key, the tutor writes each step’s “Why:”, gives hints, checks a photo of your work, grades problems the book has no answer for, and writes Apply-it problems from IT, music and money. Without it the app runs on book answers alone. The key stays on this phone and is sent only to Anthropic.</p>
        <input className="plain-input" type="password" value={s.settings.apiKey} onChange={(e) => set((x) => { x.apiKey = e.target.value.trim(); })} placeholder="Claude API key" aria-label="Claude API key" autoComplete="off" />
        <label className="check"><input type="checkbox" checked={s.settings.ai} onChange={(e) => set((x) => { x.ai = e.target.checked; })} /> Use the AI tutor</label>
        <button className="btn ghost" disabled={!s.settings.apiKey || test === '…'} onClick={async () => { setTest('…'); try { await testKey(); setTest('The key works.'); } catch (e) { setTest(aiError(e)); } }}>Test the key</button>
        {test && test !== '…' && <p className="msg info">{test}</p>}
      </Card>
      <Card>
        <b>Backup</b>
        <p className="muted small">Progress lives only on this phone. Export a backup file now and then; import it to restore. The API key is never included.</p>
        <div className="row">
          <button className="btn ghost" onClick={() => {
            // a file download where the browser allows it; the text box below always works
            try {
              const a = document.createElement('a');
              a.href = URL.createObjectURL(new Blob([exportBackup()], { type: 'application/json' }));
              a.download = `daily-math-backup-${dayKey()}.json`; a.click();
            } catch { /* the text box is the fallback */ }
            setBackup(exportBackup()); setNote('Backup ready. If no file was saved, copy the text below and keep it somewhere safe.');
          }}>Export backup</button>
          <button className="btn ghost" onClick={() => file.current?.click()}>Import from file</button>
          <button className="btn ghost" onClick={() => { setBackup(''); setPasting(true); setNote(''); }}>Import from text</button>
        </div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          setPending(await f.text()); setNote('');
        }} />
        {backup && !pasting && (
          <>
            <textarea id="backup-text" readOnly rows={4} value={backup} onFocus={(e) => e.target.select()} aria-label="Backup text" />
            <button className="btn ghost" onClick={() => { navigator.clipboard?.writeText(backup).then(() => setNote('Copied.'), () => { (document.getElementById('backup-text') as HTMLTextAreaElement | null)?.select(); setNote('Select all of the text and copy it.'); }); }}>Copy backup text</button>
          </>
        )}
        {pasting && (
          <>
            <textarea id="backup-paste" rows={4} value={backup} onChange={(e) => setBackup(e.target.value)} placeholder="Paste backup text here" aria-label="Paste backup text" />
            <button className="btn ghost" disabled={!backup.trim()} onClick={() => { setPending(backup); setPasting(false); setBackup(''); }}>Use this backup</button>
          </>
        )}
        {pending && (
          <div className="confirm" role="alertdialog" aria-label="Replace progress">
            <p>Replace the progress on this phone with the backup?</p>
            <div className="row">
              <button className="btn ghost danger" onClick={() => { try { importBackup(pending); setNote('Backup restored.'); } catch (err) { setNote(err instanceof SyntaxError ? 'That is not a Daily Math backup.' : err instanceof Error ? err.message : 'That backup could not be read.'); } setPending(''); }}>Replace</button>
              <button className="btn ghost" onClick={() => setPending('')}>Cancel</button>
            </div>
          </div>
        )}
        {note && <p className="msg info">{note}</p>}
        <ConfirmButton className="btn ghost danger" label="Erase all progress" ask="Erase all progress on this phone and start again? This cannot be undone." yes="Erase everything" onConfirm={resetAll} />
      </Card>
      <Card>
        <b>Credits and license</b>
        <p className="small">All lessons, examples and exercises are adapted from OpenStax textbooks: {cat().index.books.map((b, i) => <span key={b.slug}>{i ? ', ' : ''}<a href={b.url} target="_blank" rel="noopener">{b.title}</a></span>)}. Access them free at <a href="https://openstax.org/subjects/math" target="_blank" rel="noopener">openstax.org</a>.</p>
        <p className="small">The content is licensed <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>. It was converted for this app: split into skills and problems, with answers made checkable. This app is for personal, non-commercial use and is not affiliated with OpenStax. Any shared adaptation keeps the same license.</p>
        <p className="muted small">Content built {cat().index.built}.</p>
      </Card>
    </main>
  );
}
