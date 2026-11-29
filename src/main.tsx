import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';

// A book image that cannot load (offline, or a host that blocks it) is replaced by its description.
document.addEventListener('error', (e) => {
  const el = e.target;
  if (el instanceof HTMLImageElement && el.closest('.book') && el.alt) {
    const span = document.createElement('span');
    span.className = 'img-alt';
    span.textContent = el.alt;
    el.replaceWith(span);
  }
}, true);

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
