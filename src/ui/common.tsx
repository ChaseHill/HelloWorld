import { memo, useEffect, useState, type ReactNode } from 'react';
import type { SectionContent } from '../content-types';
import { loadSection } from '../content';

/** Book content, converted to safe HTML by the pipeline. */
export const Html = memo(function Html({ h, className }: { h: string; className?: string }) {
  return <div className={`book ${className ?? ''}`} dangerouslySetInnerHTML={{ __html: h }} />;
});

/** Attribution shown on every screen that displays OpenStax content. */
export function Credit({ sec }: { sec: SectionContent }) {
  return (
    <footer className="credit">
      From <a href={sec.url} target="_blank" rel="noopener">{sec.bookTitle}, {sec.n} {sec.title}</a> by OpenStax, adapted for this app. Free at openstax.org. Licensed{' '}
      <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>.
    </footer>
  );
}

export function useSection(id: string | undefined): { sec?: SectionContent; error?: string; retry: () => void } {
  const [st, set] = useState<{ sec?: SectionContent; error?: string; id?: string }>({});
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!id) return;
    let live = true;
    loadSection(id).then((sec) => live && set({ sec, id }), (e) => live && set({ error: String(e.message ?? e), id }));
    return () => { live = false; };
  }, [id, n]);
  return { sec: st.id === id ? st.sec : undefined, error: st.id === id ? st.error : undefined, retry: () => setN((x) => x + 1) };
}

export function Loading({ error, retry }: { error?: string; retry?: () => void }) {
  if (error) return <div className="card center"><p>{error}</p>{retry && <button className="btn" onClick={retry}>Try again</button>}</div>;
  return <div className="card center muted">Loading…</div>;
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={`card ${className ?? ''}`}>{children}</section>;
}

const KEYS = ['7', '8', '9', '/', '(', ')', '4', '5', '6', '*', '^', '√', '1', '2', '3', '-', '<', '>', '0', '.', ',', '+', '=', '%'];
const LABEL: Record<string, string> = { '/': '÷', '*': '×', '-': '−', '^': 'xʸ' };

export function Keypad({ vars, onKey, onBack, onText }: { vars: string[]; onKey: (k: string) => void; onBack: () => void; onText: () => void }) {
  return (
    <div className="keypad" role="group" aria-label="Math keyboard">
      <div className="keys">
        {KEYS.map((k) => <button key={k} type="button" className={/\d|\./.test(k) ? 'key num' : 'key'} onClick={() => onKey(k === '√' ? 'sqrt(' : k)} aria-label={k === '/' ? 'divide or fraction' : k}>{LABEL[k] ?? k}</button>)}
      </div>
      <div className="keys side">
        {vars.map((v) => <button key={v} type="button" className="key var" onClick={() => onKey(v)}>{v}</button>)}
        <button type="button" className="key" onClick={() => onKey('≤')}>≤</button>
        <button type="button" className="key" onClick={() => onKey('≥')}>≥</button>
        <button type="button" className="key" onClick={() => onKey(' ')} aria-label="space">␣</button>
        <button type="button" className="key" onClick={onText} aria-label="Switch to the phone keyboard">abc</button>
        <button type="button" className="key back" onClick={onBack} aria-label="Delete">⌫</button>
      </div>
    </div>
  );
}

/** A button that asks once more before doing something that cannot be undone. No browser dialogs. */
export function ConfirmButton({ label, ask, yes, onConfirm, className = 'btn ghost' }: { label: string; ask: string; yes: string; onConfirm: () => void; className?: string }) {
  const [open, setOpen] = useState(false);
  if (!open) return <button className={className} onClick={() => setOpen(true)}>{label}</button>;
  return (
    <div className="confirm" role="alertdialog" aria-label={ask}>
      <p>{ask}</p>
      <div className="row"><button className="btn ghost danger" onClick={() => { setOpen(false); onConfirm(); }}>{yes}</button><button className="btn ghost" onClick={() => setOpen(false)}>Cancel</button></div>
    </div>
  );
}

export const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const inDays = (n: number | null) => (n === null ? '' : n <= 0 ? 'later today' : n === 1 ? 'tomorrow' : `in ${n} days`);
