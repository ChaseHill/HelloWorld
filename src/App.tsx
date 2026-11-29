import { useEffect, useState } from 'react';
import { loadCatalog } from './content';
import { isLoaded, loadState, useStore } from './store';
import { Loading } from './ui/common';
import { ChallengeView } from './ui/Challenge';
import { KenKen } from './ui/KenKen';
import { Placement } from './ui/Placement';
import { Mistakes, Progress, Settings, Today } from './ui/Screens';
import { Session } from './ui/Session';

type View = 'today' | 'progress' | 'mistakes' | 'settings' | 'session' | 'kenken' | 'challenge';
const TABS: { v: View; label: string; icon: string }[] = [
  { v: 'today', label: 'Today', icon: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z' },
  { v: 'progress', label: 'Progress', icon: 'M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z' },
  { v: 'mistakes', label: 'Mistakes', icon: 'M12 3a9 9 0 100 18 9 9 0 000-18zm-1 5h2v6h-2zm0 8h2v2h-2z' },
  { v: 'settings', label: 'Settings', icon: 'M4 7h10v2H4zm12-2h2v6h-2zM4 15h4v2H4zm6-2h2v6h-2zm4 2h6v2h-6zm6-8h0z' },
];

const hostTheme = document.documentElement.dataset.theme;

export function App() {
  const s = useStore();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [view, setView] = useState<View>('today');
  const boot = () => { setError(''); Promise.all([loadCatalog(), loadState()]).then(() => setReady(true), (e) => setError(String(e.message ?? e))); };
  useEffect(boot, []);
  useEffect(() => {
    // "system" leaves the page as its host set it; an explicit choice overrides
    const root = document.documentElement;
    if (s.settings.theme === 'system') { if (hostTheme) root.dataset.theme = hostTheme; else delete root.dataset.theme; }
    else root.dataset.theme = s.settings.theme;
  }, [s.settings.theme]);

  if (!ready || !isLoaded()) return <div className="session"><main><Loading error={error && 'Could not load the app content. Check your connection.'} retry={boot} /></main></div>;
  if (!s.placed) return <Placement />;
  if (view === 'session' && s.session) return <Session onExit={() => setView('today')} />;
  if (view === 'kenken') return <KenKen onExit={() => setView('today')} />;
  if (view === 'challenge') return <ChallengeView onExit={() => setView('today')} />;
  const v = view === 'session' ? 'today' : view;
  return (
    <>
      {v === 'today' && <Today go={setView} />}
      {v === 'progress' && <Progress />}
      {v === 'mistakes' && <Mistakes />}
      {v === 'settings' && <Settings />}
      <nav className="tabs" aria-label="Main">
        {TABS.map((t) => (
          <button key={t.v} className={v === t.v ? 'on' : ''} onClick={() => { setView(t.v); window.scrollTo(0, 0); }} aria-current={v === t.v ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden><path d={t.icon} /></svg>{t.label}
          </button>
        ))}
      </nav>
    </>
  );
}
