'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';
import data from './data.json';
import replay from './replay.json';
import s from './visx.module.css';

const TEXT = '#548ed0', VISION = '#e0994d';

function Robot({ size = 40 }: { size?: number }) {
  const ink = '#000', body = '#a797ed', eye = '#1f1a3d';
  return (
    <svg className={s.robot} viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <line x1="16" y1="2.8" x2="16" y2="6.6" stroke={ink} strokeWidth=".7" />
      <circle cx="16" cy="2.3" r="1.8" fill="#ebd78e" stroke={ink} strokeWidth=".6" />
      <rect x=".8" y="13" width="3.2" height="7" rx="1.5" fill={body} stroke={ink} strokeWidth=".6" />
      <rect x="28" y="13" width="3.2" height="7" rx="1.5" fill={body} stroke={ink} strokeWidth=".6" />
      <rect x="3.4" y="6.4" width="25.2" height="21" rx="8" fill={body} stroke={ink} strokeWidth=".8" />
      <rect x="5.8" y="9" width="20.4" height="16" rx="6.4" fill="#fff" stroke={ink} strokeWidth=".4" />
      <g className={s.eyes}>
        <ellipse cx="12.2" cy="16" rx="2.3" ry="2.8" fill={eye} /><ellipse cx="19.8" cy="16" rx="2.3" ry="2.8" fill={eye} />
        <circle cx="13" cy="14.9" r=".85" fill="#fff" /><circle cx="20.6" cy="14.9" r=".85" fill="#fff" />
      </g>
      <ellipse cx="9.3" cy="20" rx="1.7" ry="1" fill="#f1adbc" /><ellipse cx="22.7" cy="20" rx="1.7" ry="1" fill="#f1adbc" />
      <path d="M14.3 20.2 Q16 22 17.7 20.2" fill="none" stroke={eye} strokeWidth=".9" strokeLinecap="round" />
      <rect x="11.5" y="27.6" width="9" height="3.8" rx="1.8" fill={body} stroke={ink} strokeWidth=".6" />
    </svg>
  );
}

/** A figure that plays its animation when it scrolls into view. Changing `play` restarts it. */
function Figure({ caption, replay = false, wide = false, children }: {
  caption: ReactNode; replay?: boolean; wide?: boolean; children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  const [play, setPlay] = useState(0);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return (
    <figure ref={ref} className={`${s.figure} ${wide ? s.wide : ''} ${on ? s.on : ''}`}>
      <div key={play}>{children}</div>
      <figcaption>
        {caption}
        {replay && <button type="button" className={s.replay} onClick={() => setPlay(play + 1)}>↻ replay</button>}
      </figcaption>
    </figure>
  );
}

const points = (v: number[], X: (i: number) => number, Y: (a: number) => number) =>
  v.map((a, i) => `${X(i).toFixed(1)},${Y(a).toFixed(1)}`).join(' ');

/* ---------- Figure 1: one decision, two formats ---------- */

function Panel({ x, y, w, h, values, title, ticks }: {
  x: number; y: number; w: number; h: number; values: number[]; title: string; ticks: number[];
}) {
  const hi = ticks[ticks.length - 1];
  const X = (i: number) => x + (w * i) / (values.length - 1), Y = (a: number) => y + h * (1 - a / hi);
  return (
    <g>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={x} x2={x + w} y1={Y(t)} y2={Y(t)} stroke="#e1e3e8" />
          <text x={x - 6} y={Y(t) + 4} textAnchor="end">{t}</text>
        </g>
      ))}
      <text x={x + 2} y={y - 7} className={s.panelTitle}>{title}</text>
      <path d={`M${x} ${y}V${y + h}H${x + w}`} fill="none" stroke="#000" />
      <polyline className={s.draw} pathLength={1} points={points(values, X, Y)} fill="none" stroke={VISION} strokeWidth="2.4" strokeLinejoin="round" />
    </g>
  );
}

function Lane({ kind, quote, pick, runs, accuracy, children }: {
  kind: 'text' | 'vision'; quote: string; pick: string; runs: string; accuracy: string; children: ReactNode;
}) {
  return (
    <div className={`${s.lane} ${s[kind]}`}>
      <div className={s.laneHead}><b>{kind === 'text' ? 'Text' : 'Vision'}</b><i>results as {kind === 'text' ? 'tables' : 'plots'}</i></div>
      <div className={s.card}>
        <div className={s.cardHead}><b>Experiment 15</b><span>lr 0.0005, wd 0.05, …</span></div>
        {children}
      </div>
      <div className={`${s.say} ${s.step2}`}><Robot size={42} /><i>{quote}</i></div>
      <div className={`${s.pick} ${s.step3}`}><i>next experiment</i><div><b>{pick}</b><span>{runs}</span></div></div>
      <div className={`${s.accuracy} ${s.step4}`}>{accuracy}</div>
    </div>
  );
}

export function TwoFormats() {
  const c = data.convnext;
  const lines = ['VALIDATION ACCURACY', 'epoch  val_acc', '0      1.272', '1      4.298', '⋮', '59     70.42', 'TRAINING LOSS    ⋮', 'VALIDATION LOSS  ⋮'];
  return (
    <Figure wide replay caption="One real decision from the benchmark. Claude Opus 5 has seen 15 ConvNeXt experiments and picks the 16th. Quotes are the agent’s own words, shortened. The last line is the ImageNet accuracy of the experiment it picked.">
      <div className={s.lanes}>
        <Lane kind="text" quote="“wd=0.01 underperformed wd=0.05 … (68.48% vs 70.02%)”" pick="lr 0.002, wd 0.01" runs="3 of 4 runs" accuracy="70.60%">
          <pre className={s.table}>{lines.map((l, i) => <span key={i} style={{ animationDelay: `${i * 0.15}s` }}>{l}</span>)}</pre>
        </Lane>
        <Lane kind="vision" quote="“all curves are still rising at epoch 59”" pick="lr 0.004, wd 0.05" runs="4 of 4 runs" accuracy="71.02%">
          <svg viewBox="0 0 340 182" className={s.plot} role="img" aria-label="Validation accuracy, training loss and validation loss over 60 epochs">
            <Panel x={28} y={20} w={306} h={72} values={c.val_acc} title="Validation accuracy" ticks={[0, 25, 50, 75]} />
            <Panel x={28} y={131} w={123} h={42} values={c.train_loss} title="Training loss" ticks={[0, 4, 8]} />
            <Panel x={211} y={131} w={123} h={42} values={c.val_loss} title="Validation loss" ticks={[0, 4, 8]} />
          </svg>
        </Lane>
      </div>
    </Figure>
  );
}

/* ---------- Figure 2: choices change, quality does not ---------- */

const BARS = [
  { title: 'Choices change', sub: 'How often two answers pick different experiments',
    rows: [['Text vs Vision', 60, '#8b74e7', '60%'], ['Same format, asked twice', 50, '#c6bcf3', '50%']] },
  { title: 'Quality does not', sub: 'Average percentile of the chosen experiment',
    rows: [['Text', 70.7, TEXT, '70.7'], ['Vision', 70.6, VISION, '70.6']] },
] as const;

export function ChoicesVsQuality() {
  return (
    <Figure caption="Left: 315 moments replayed with four answers per format. Right: every choice ranked against all configurations in its task. 100 is the best configuration.">
      <div className={s.bars}>
        {BARS.map((g) => (
          <div key={g.title}>
            <b>{g.title}</b>
            <p>{g.sub}</p>
            {g.rows.map(([label, value, color, shown]) => (
              <div key={label} className={s.bar}>
                <span>{label}</span>
                <div><i style={{ width: `${value * 0.84}%`, background: color }} /><em>{shown}</em></div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Figure>
  );
}

/* ---------- Three findings ---------- */

const Arrow = ({ d, tip, color }: { d: string; tip: string; color: string }) => (
  <><path d={d} fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" /><path d={tip} fill={color} /></>
);

const FINDINGS = [
  {
    title: 'Choices change', text: 'Answers differ 60% of the time across formats, and 50% when the format stays the same.',
    art: (
      <>
        <g transform="translate(22 32)"><Robot size={46} /></g>
        <Arrow d="M78 50C102 50 104 28 126 28" tip="M124 22l11 6-11 6z" color={TEXT} />
        <Arrow d="M78 60C102 60 104 82 126 82" tip="M124 76l11 6-11 6z" color={VISION} />
        <rect x="142" y="15" width="38" height="26" rx="6" fill="#fff" stroke={TEXT} strokeWidth="2" />
        <path d="M150 23h22M150 28h22M150 33h14" stroke={TEXT} strokeWidth="2" strokeLinecap="round" />
        <rect x="142" y="69" width="38" height="26" rx="6" fill="#fff" stroke={VISION} strokeWidth="2" />
        <path d="M149 89C155 76 162 76 173 75" fill="none" stroke={VISION} strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  {
    title: 'Quality doesn’t', text: 'The chosen experiments rank the same on average, 70.7 with tables and 70.6 with plots.',
    art: (
      <>
        <path d="M50 94H150" stroke="#000" strokeWidth="1.5" />
        <rect x="62" y="31" width="32" height="63" rx="4" fill={TEXT} /><rect x="106" y="31" width="32" height="63" rx="4" fill={VISION} />
        <text x="78" y="23" textAnchor="middle">70.7</text><text x="122" y="23" textAnchor="middle">70.6</text>
      </>
    ),
  },
  {
    title: 'Searches converge', text: 'In 77% of search pairs, both agents end up in the top 5% of configurations.',
    art: (
      <>
        <path d="M24 88C50 88 56 70 84 64S128 37 158 34" fill="none" stroke={TEXT} strokeWidth="2.8" strokeLinecap="round" />
        <path d="M24 88C40 88 42 40 78 38S130 34 158 34" fill="none" stroke={VISION} strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="24" cy="88" r="5" fill="#000" />
        <path d="M168 20l4.4 9 9.9 1.4-7.2 7 1.7 9.8-8.8-4.6-8.8 4.6 1.7-9.8-7.2-7 9.9-1.4z" fill="#ebd78e" stroke="#000" strokeWidth="1.3" strokeLinejoin="round" />
      </>
    ),
  },
];

export function Findings() {
  return (
    <div className={s.findings}>
      {FINDINGS.map(({ title, text, art }) => (
        <div key={title}><svg viewBox="0 0 200 110" aria-hidden="true">{art}</svg><div><b>{title}</b>{text}</div></div>
      ))}
    </div>
  );
}

/* ---------- Replay: one pair of searches, step by step ---------- */

const SETTINGS = ['learning rate', 'weight decay', 'drop path', 'color jitter', 'RandAugment', 'random erasing'];
const LAST = replay.text.length - 1;

export function SearchReplay() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    if (step === LAST) { setPlaying(false); return; }
    const t = setTimeout(() => setStep(step + 1), step === 0 ? 900 : 2400);
    return () => clearTimeout(t);
  }, [playing, step]);
  const go = (to: number) => { setPlaying(false); setStep(Math.max(0, Math.min(LAST, to))); };

  const L = 52, R = 580, T = 34, B = 206;
  const X = (i: number) => L + 14 + ((R - L - 14) * i) / LAST, Y = (a: number) => B - ((B - T) * (a - 67)) / 4.5;
  const lanes = (['text', 'vision'] as const).map((kind) => ({ kind, runs: replay[kind], color: kind === 'text' ? TEXT : VISION }));
  return (
    <Figure wide caption="One real pair of searches by Claude Opus 5, tuning ConvNeXt on ImageNet. Dots are experiments and lines are the best accuracy so far. Highlighted settings changed from the experiment before. Quotes are the agent’s own words, shortened.">
      <div className={s.controls}>
        <button type="button" className={s.play} onClick={() => { if (step === LAST) setStep(0); setPlaying(!playing); }}>
          {playing ? '❚❚ Pause' : step === LAST ? '↻ Play again' : '▶ Play'}
        </button>
        <button type="button" aria-label="Previous experiment" disabled={step === 0} onClick={() => go(step - 1)}>←</button>
        <button type="button" aria-label="Next experiment" disabled={step === LAST} onClick={() => go(step + 1)}>→</button>
        <input type="range" min={0} max={LAST} value={step} aria-label="Experiment" onChange={(e) => go(+e.target.value)} />
        <span>{step === 0 ? 'Same start' : `Experiment ${step + 1} of ${LAST + 1}`}</span>
      </div>
      <svg viewBox="0 0 600 246" className={s.race} role="img" aria-label="Accuracy of each experiment. The Vision agent finds the best configuration, 71.47%, on experiment 4. The Text agent finds the same one on experiment 16.">
        {[67, 68, 69, 70, 71].map((t) => (
          <g key={t}><line x1={L} x2={R + 12} y1={Y(t)} y2={Y(t)} stroke="#e1e3e8" /><text x={L - 8} y={Y(t) + 4} textAnchor="end">{t}%</text></g>
        ))}
        <line x1={L} x2={R + 12} y1={Y(71.47)} y2={Y(71.47)} stroke="#3f8f3a" strokeDasharray="5 4" />
        <text x={X(9)} y={Y(71.47) - 9} textAnchor="middle" className={s.target}>★ best of all 504 configurations, 71.47%</text>
        <path d={`M${L} ${T - 10}V${B}H${R + 12}`} fill="none" stroke="#000" />
        {[0, 3, 7, 11, 15].map((i) => <text key={i} x={X(i)} y={B + 18} textAnchor="middle">{i + 1}</text>)}
        <text x={(L + R) / 2} y={B + 37} textAnchor="middle">experiment</text>
        {lanes.map(({ kind, runs, color }) => {
          const seen = runs.slice(0, step + 1);
          const path = seen.map((r, i) => {
            const best = Y(Math.max(...runs.slice(0, i + 1).map((q) => q.accuracy)));
            return i ? `H${X(i)}V${best}` : `M${X(0)} ${best}`;
          }).join('');
          return (
            <g key={kind}>
              <path d={path} fill="none" stroke={color} strokeWidth="2.6" strokeLinejoin="round" />
              {seen.map((r, i) => <circle key={i} cx={X(i)} cy={Y(r.accuracy)} r="4" fill={color} stroke="#fff" />)}
            </g>
          );
        })}
        {lanes.map(({ kind, runs, color }) => (
          <g key={kind} className={s.walker} style={{ transform: `translate(${X(step) - 14 + (step === 0 ? (kind === 'text' ? -9 : 17) : 0)}px, ${Y(runs[step].accuracy) - 14}px)` }}>
            <circle cx="14" cy="14" r="15.5" fill="#fff" stroke={color} strokeWidth="2.2" /><g transform="translate(2 2)"><Robot size={24} /></g>
          </g>
        ))}
      </svg>
      <div className={s.lanes}>
        {lanes.map(({ kind, runs }) => {
          const run = runs[step], found = run.rank === 1;
          return (
            <div key={kind} className={`${s.lane} ${s[kind]}`}>
              <div className={s.laneHead}><b>{kind === 'text' ? 'Text' : 'Vision'}</b><span className={s.score}>{found && '★ '}{run.accuracy.toFixed(2)}%</span></div>
              <dl className={s.setup}>
                {SETTINGS.map((name, i) => (
                  <div key={name} className={step > 0 && run.setup[i] !== runs[step - 1].setup[i] ? s.changed : ''}><dt>{name}</dt><dd>{run.setup[i]}</dd></div>
                ))}
              </dl>
              <div className={s.thought}>“{run.quote}”</div>
            </div>
          );
        })}
      </div>
    </Figure>
  );
}

/* ---------- Figure 3: full searches ---------- */

const TASKS = { all: 'All tasks', convnext: 'ConvNeXt', pedestrian: 'Pedestrian', electricity: 'Electricity', traffic: 'Traffic', drone: 'Drone', freeway: 'Freeway', tower: 'Tower Climb' };
type Task = keyof typeof TASKS;

export function SearchRace() {
  const [task, setTask] = useState<Task>('all');
  const [at, setAt] = useState<number | null>(null);
  const { text, vision } = data.race[task];
  const L = 44, R = 586, T = 14, B = 232;
  const X = (i: number) => L + ((R - L) * i) / 15, Y = (a: number) => B - ((B - T) * (a - 40)) / 60;
  const i = at ?? 15;
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(15, Math.round((((e.clientX - box.left) / box.width) * 600 - L) / ((R - L) / 15)))));
  };
  return (
    <Figure caption="Percentile of the best configuration found so far, averaged over all three models. Both formats start from the same experiment. Pick a task, or move along the chart to read values.">
      <div className={s.tabs} role="group" aria-label="Task">
        {(Object.keys(TASKS) as Task[]).map((k) => (
          <button key={k} type="button" aria-pressed={k === task} onClick={() => setTask(k)}>{TASKS[k]}</button>
        ))}
      </div>
      <div className={s.readout}>
        <span>{i === 0 ? 'Start' : `After ${i} experiment${i > 1 ? 's' : ''}`}</span>
        <span><i style={{ background: TEXT }} />Text <b>{text[i].toFixed(1)}</b></span>
        <span><i style={{ background: VISION }} />Vision <b>{vision[i].toFixed(1)}</b></span>
      </div>
      <svg viewBox="0 0 600 272" className={s.race} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)}
        role="img" aria-label={`${TASKS[task]}: best percentile after 15 experiments is ${text[15]} with Text and ${vision[15]} with Vision`}>
        {[40, 60, 80, 100].map((t) => (
          <g key={t}><line x1={L} x2={R} y1={Y(t)} y2={Y(t)} stroke="#e1e3e8" /><text x={L - 8} y={Y(t) + 4} textAnchor="end">{t}</text></g>
        ))}
        {[0, 5, 10, 15].map((t) => <text key={t} x={X(t)} y={B + 18} textAnchor="middle">{t}</text>)}
        <text x={(L + R) / 2} y={B + 37} textAnchor="middle">experiments run</text>
        <path d={`M${L} ${T}V${B}H${R}`} fill="none" stroke="#000" />
        <line x1={X(i)} x2={X(i)} y1={T} y2={B} stroke="#999" strokeDasharray="3 3" opacity={at === null ? 0 : 1} />
        <g key={task}>
          {([[text, TEXT], [vision, VISION]] as const).map(([v, color]) => (
            <g key={color}>
              <polyline className={s.draw} pathLength={1} points={points(v, X, Y)} fill="none" stroke={color} strokeWidth="2.6" strokeLinejoin="round" />
              <circle className={s.late} cx={X(i)} cy={Y(v[i])} r="4.5" fill={color} stroke="#fff" strokeWidth="1.5" />
            </g>
          ))}
        </g>
      </svg>
    </Figure>
  );
}

/* ---------- Figure 4: Traffic ---------- */

const CELLS = [['Ridge', 'diff24', '0.77', 5], ['Ridge', 'level', '0.81', 10], ['LightGBM', 'diff24', '0.93', 20], ['LightGBM', 'level', '0.71', 1]] as const;

export function TrafficMap() {
  return (
    <Figure replay caption="Four of the 36 Traffic configurations, with forecast error (lower is better) and rank. Both agents have just seen LightGBM do badly with diff24. Arrows show the usual next move.">
      <div className={s.traffic}>
        <div className={s.grid}>
          <span /><i>diff24</i><i>level</i>
          {CELLS.map(([model, transform, error, rank], k) => [
            k % 2 === 0 && <span key={model} className={s.rowName}>{model}</span>,
            <div key={model + transform} className={`${s.cell} ${rank === 1 ? s.best : rank === 20 ? s.poor : ''}`}>
              <b>{error}</b><small>{rank === 1 ? '★ best of 36' : `rank ${rank}`}</small>
              {k === 0 && <em className={s.goText}><Robot size={28} /></em>}
              {k === 3 && <em className={s.goVision}><Robot size={28} /></em>}
              {rank === 20 && <>
                <svg className={s.arrowText} viewBox="0 0 12 34" width="12" height="34"><path d="M6 32V10" stroke={TEXT} strokeWidth="2.5" /><path d="M0 11h12L6 1z" fill={TEXT} /></svg>
                <svg className={s.arrowVision} viewBox="0 0 34 12" width="34" height="12"><path d="M2 6H24" stroke={VISION} strokeWidth="2.5" /><path d="M23 0v12L33 6z" fill={VISION} /></svg>
              </>}
            </div>,
          ])}
        </div>
        <div className={s.quotes}>
          <div className={`${s.text} ${s.step2}`}><b>Text goes back to Ridge</b><i>“LightGBM is clearly inferior to the ridge benchmark here”</i></div>
          <div className={`${s.vision} ${s.step3}`}><b>Vision tries another transform</b><i>“… produced visually indistinguishable … profiles … Switching only the transform to the raw level”</i></div>
        </div>
      </div>
    </Figure>
  );
}

/* ---------- Figure 5: guess the better forecast ---------- */

const GAME = {
  a: { name: 'Forecast A', error: 0.93, rank: 36, ...data.game.a },
  b: { name: 'Forecast B', error: 0.82, rank: 11, ...data.game.b },
};
type Side = keyof typeof GAME;

function Hours({ values, lo, hi, title, ticks }: { values: number[]; lo: number; hi: number; title: string; ticks: number[] }) {
  const X = (i: number) => 34 + (238 * i) / 23, Y = (a: number) => 112 - (88 * (a - lo)) / (hi - lo);
  return (
    <svg viewBox="0 0 280 146" className={s.plot} role="img" aria-label={`${title} by hour of the forecast`}>
      {ticks.map((t) => (
        <g key={t}><line x1="34" x2="272" y1={Y(t)} y2={Y(t)} stroke={t === 0 ? '#999' : '#e1e3e8'} /><text x="28" y={Y(t) + 4} textAnchor="end">{t}</text></g>
      ))}
      <text x="36" y="14" className={s.panelTitle}>{title}</text>
      <path d="M34 24V112H272" fill="none" stroke="#000" />
      {[0, 11, 23].map((h) => <text key={h} x={X(h)} y="127" textAnchor="middle">{h + 1}</text>)}
      <text x="153" y="142" textAnchor="middle">hours ahead</text>
      <polyline className={s.draw} pathLength={1} points={points(values, X, Y)} fill="none" stroke={VISION} strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  );
}

export function ForecastGame() {
  const [guess, setGuess] = useState<Side | null>(null);
  return (
    <Figure caption="Two real Pedestrian experiments that differ in one setting. Absolute error should be low. Signed error should be near zero.">
      <div className={s.gameHead}><Robot size={44} /><div><b>Your turn. Which forecast is better overall?</b><br />The Vision agent had to judge these same curves.</div></div>
      <div className={s.game}>
        {(Object.keys(GAME) as Side[]).map((k) => {
          const g = GAME[k];
          return (
            <button key={k} type="button" disabled={guess !== null} onClick={() => setGuess(k)}
              className={`${s.option} ${guess && k === 'b' ? s.right : ''} ${guess === 'a' && k === 'a' ? s.wrong : ''}`}>
              <span className={s.cardHead}><b>{g.name}</b><span>{guess ? `error ${g.error}, rank ${g.rank} of 72` : 'pick this one'}</span></span>
              <Hours values={g.abs_error} lo={0} hi={2} title="Absolute error" ticks={[0, 1, 2]} />
              <Hours values={g.signed_error} lo={-0.8} hi={0.4} title="Signed error" ticks={[-0.8, -0.4, 0, 0.4]} />
            </button>
          );
        })}
      </div>
      <div className={s.answer} aria-live="polite">
        {guess && <><b>{guess === 'b' ? 'Correct, it’s B.' : 'It’s B.'}</b> Grok 4.6 picked A, writing that it “centered signed errors better”. That is true, but B’s average error is 12% lower. With the numbers in a table, the same model found the best configuration of all on its next experiment.</>}
      </div>
    </Figure>
  );
}

/* ---------- Figure 6: open-ended research ---------- */

const PAIRS = [
  { key: 'nanogpt', name: 'NanoGPT', unit: 'difference in held-out loss', max: 0.2 },
  { key: 'autoresearch', name: 'Autoresearch', unit: 'difference in bits per byte', max: 0.1 },
] as const;

export function OpenEnded() {
  return (
    <Figure caption="Each dot is one matched pair of complete runs. Left of zero means the Text agent finished with the better model. Right of zero means the Vision agent did. The bar marks the average.">
      <div className={s.pairs}>
        {PAIRS.map(({ key, name, unit, max }) => {
          const v = data.pairs[key], X = (a: number) => 150 - (130 * a) / max;
          const mean = v.reduce((a, b) => a + b, 0) / v.length;
          const near = (i: number) => v.slice(0, i).filter((b) => Math.abs(X(b) - X(v[i])) < 12).length;
          return (
            <svg key={key} viewBox="0 0 300 128" role="img" aria-label={`${name}: Text finished ahead in ${v.filter((a) => a > 0).length} of ${v.length} pairs`}>
              <text x="150" y="14" textAnchor="middle" className={s.panelTitle}>{name}</text>
              <text x="20" y="34">← Text better</text><text x="280" y="34" textAnchor="end">Vision better →</text>
              <line x1="20" x2="280" y1="88" y2="88" stroke="#000" />
              <line x1="150" x2="150" y1="42" y2="88" stroke="#999" strokeDasharray="3 3" />
              {[-max, 0, max].map((t) => <text key={t} x={X(t)} y="104" textAnchor="middle">{Math.abs(t)}</text>)}
              <text x="150" y="122" textAnchor="middle">{unit}</text>
              <rect x={X(mean) - 1.5} y="46" width="3" height="38" fill="#000" />
              {v.map((a, i) => <circle key={i} className={s.pop} style={{ animationDelay: `${i * 0.12}s` }} cx={X(a)} cy={65 + [0, -12, 12, -24][near(i)]} r="5.5" fill={a > 0 ? TEXT : VISION} fillOpacity=".85" stroke="#fff" strokeWidth="1.5" />)}
            </svg>
          );
        })}
      </div>
    </Figure>
  );
}
