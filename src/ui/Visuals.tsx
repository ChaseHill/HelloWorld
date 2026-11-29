// Small interactive visuals for "the why". Chosen by topic; shown only where they help.
import { useState } from 'react';

function NumberLine() {
  const [v, setV] = useState(-2);
  const x = (n: number) => 20 + ((n + 10) / 20) * 280;
  return (
    <div className="visual">
      <p className="small muted">Drag to move the point. Numbers grow to the right; a number and its opposite sit the same distance from 0.</p>
      <svg viewBox="0 0 320 70" role="img" aria-label={`Number line with a point at ${v}`}>
        <line x1="10" x2="310" y1="34" y2="34" stroke="currentColor" strokeWidth="1.5" />
        {Array.from({ length: 21 }, (_, i) => i - 10).map((n) => (
          <g key={n}><line x1={x(n)} x2={x(n)} y1={n % 5 === 0 ? 26 : 30} y2={n % 5 === 0 ? 42 : 38} stroke="currentColor" />{n % 5 === 0 && <text x={x(n)} y="58" textAnchor="middle" fontSize="11" fill="currentColor">{n}</text>}</g>
        ))}
        <line x1={x(0)} x2={x(v)} y1="34" y2="34" stroke="var(--accent)" strokeWidth="4" />
        <circle cx={x(-v)} cy="34" r="5" fill="none" stroke="var(--accent)" strokeDasharray="2 2" />
        <circle cx={x(v)} cy="34" r="7" fill="var(--accent)" />
        <text x={x(v)} y="16" textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--accent)">{v}</text>
      </svg>
      <input type="range" min={-10} max={10} value={v} onChange={(e) => setV(+e.target.value)} aria-label="Point position" />
      <p className="small">|{v}| = {Math.abs(v)} · opposite: {-v}</p>
    </div>
  );
}

function Balance() {
  // 2x + 3 = 11: both pans must weigh the same
  const [x, setX] = useState(1);
  const left = 2 * x + 3, right = 11;
  const tilt = Math.max(-12, Math.min(12, (left - right) * 2));
  return (
    <div className="visual">
      <p className="small muted">An equation is a balance. Find the x that makes both sides weigh the same: 2x + 3 = 11.</p>
      <svg viewBox="0 0 320 130" role="img" aria-label={`Balance scale: left side ${left}, right side ${right}`}>
        <polygon points="160,120 145,60 175,60" fill="currentColor" opacity=".25" />
        <g transform={`rotate(${tilt} 160 58)`}>
          <line x1="50" x2="270" y1="58" y2="58" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="30" y="34" width="80" height="24" rx="4" fill="var(--accent)" opacity=".85" /><text x="70" y="51" textAnchor="middle" fontSize="13" fill="#fff">2x + 3</text>
          <rect x="210" y="34" width="80" height="24" rx="4" fill="currentColor" opacity=".55" /><text x="250" y="51" textAnchor="middle" fontSize="13" fill="#fff">11</text>
        </g>
      </svg>
      <input type="range" min={0} max={8} step={0.5} value={x} onChange={(e) => setX(+e.target.value)} aria-label="Value of x" />
      <p className="small">x = {x} → left side is {left}. {left === right ? 'Balanced: x = 4 is the solution.' : left < right ? 'Too light.' : 'Too heavy.'}</p>
    </div>
  );
}

function FractionBar() {
  const [n, setN] = useState(1), [d, setD] = useState(2), [k, setK] = useState(1);
  return (
    <div className="visual">
      <p className="small muted">Cutting every piece into more pieces changes the name of the fraction, not the amount.</p>
      <svg viewBox="0 0 320 44" role="img" aria-label={`${n * k} of ${d * k} parts shaded`}>
        {Array.from({ length: d * k }, (_, i) => <rect key={i} x={10 + (i * 300) / (d * k)} y="6" width={300 / (d * k) - 1} height="32" fill={i < n * k ? 'var(--accent)' : 'var(--line)'} />)}
      </svg>
      <div className="row"><label>Parts shaded <input type="range" min={0} max={d} value={n} onChange={(e) => setN(+e.target.value)} /></label></div>
      <div className="row"><label>Parts in the whole <input type="range" min={1} max={8} value={d} onChange={(e) => { setD(+e.target.value); setN((x) => Math.min(x, +e.target.value)); }} /></label></div>
      <div className="row"><label>Cut each part into <input type="range" min={1} max={4} value={k} onChange={(e) => setK(+e.target.value)} /></label></div>
      <p className="small">{n}/{d} = {n * k}/{d * k}</p>
    </div>
  );
}

function LineGraph() {
  const [m, setM] = useState(1), [b, setB] = useState(0);
  const px = (x: number) => 160 + x * 14, py = (y: number) => 110 - y * 10;
  return (
    <div className="visual">
      <p className="small muted">In y = mx + b, m tilts the line and b slides it up or down.</p>
      <svg viewBox="0 0 320 220" role="img" aria-label={`Graph of y = ${m}x + ${b}`}>
        {Array.from({ length: 21 }, (_, i) => i - 10).map((n) => <g key={n} stroke="var(--line)"><line x1={px(n)} x2={px(n)} y1="10" y2="210" /><line x1="20" x2="300" y1={py(n)} y2={py(n)} /></g>)}
        <line x1="20" x2="300" y1={py(0)} y2={py(0)} stroke="currentColor" /><line x1={px(0)} x2={px(0)} y1="10" y2="210" stroke="currentColor" />
        <clipPath id="g"><rect x="20" y="10" width="280" height="200" /></clipPath>
        <line clipPath="url(#g)" x1={px(-10)} y1={py(-10 * m + b)} x2={px(10)} y2={py(10 * m + b)} stroke="var(--accent)" strokeWidth="3" />
        <circle cx={px(0)} cy={py(b)} r="5" fill="var(--accent)" />
      </svg>
      <div className="row"><label>Slope m = {m} <input type="range" min={-4} max={4} step={0.5} value={m} onChange={(e) => setM(+e.target.value)} /></label></div>
      <div className="row"><label>Intercept b = {b} <input type="range" min={-8} max={8} value={b} onChange={(e) => setB(+e.target.value)} /></label></div>
      <p className="small">y = {m}x {b < 0 ? '−' : '+'} {Math.abs(b)} · crosses the y-axis at (0, {b})</p>
    </div>
  );
}

export function visualFor(sectionTitle: string, skillTitle: string) {
  const t = `${sectionTitle} ${skillTitle}`.toLowerCase();
  if (/slope|graph linear|intercept|graphs? of|linear equations in two variables/.test(t)) return <LineGraph />;
  if (/solve (linear )?equations?|properties of equality|solving equations|general strategy/.test(t)) return <Balance />;
  if (/equivalent fractions|visualize fractions|simplify fractions|model fractions/.test(t)) return <FractionBar />;
  if (/number line|integers|absolute value|opposites|inequalit/.test(t)) return <NumberLine />;
  return null;
}
