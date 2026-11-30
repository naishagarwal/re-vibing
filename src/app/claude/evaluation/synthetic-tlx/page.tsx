'use client';

import Link from 'next/link';
import { useState } from 'react';

const DIMS = ['Mental Demand', 'Physical Demand', 'Temporal Demand', 'Performance', 'Effort', 'Frustration'] as const;
const DIM_KEYS = ['mental', 'physical', 'temporal', 'performance', 'effort', 'frustration'] as const;

type Strategy = 'p3' | 'p4';

interface VariantScores {
  scores: number[];
  overall: number;
  completed?: boolean;
  steps?: number;
  rationale: Record<string, string>;
}

interface Variant {
  id: string;
  name: string;
  short: string;
  color: string;
  bg: string;
  p3: VariantScores;
  p4: VariantScores;
}

const VARIANTS: Variant[] = [
  {
    id: 'fortune_sketch',
    name: 'Fortune Line Sketching (Original)',
    short: 'Fortune Sketch',
    color: 'text-green-700',
    bg: 'bg-green-600',
    p3: {
      scores: [34.7, 20, 13.7, 20, 25.7, 20],
      overall: 134,
      rationale: {
        mental: 'Must understand spatial x=time / y=fortune mapping and plan arc shape before drawing. Gradient background and labels reduce learning curve.',
        physical: 'One continuous drawing gesture on a large canvas, plus one button click. Natural, fluid interaction.',
        temporal: 'No time pressure. One-shot generation with single wait period.',
        performance: 'Very likely to succeed. The spatial mapping is intuitive with the green-red gradient.',
        effort: 'Low. The entire story arc intent is expressed in one drawing gesture plus one button click.',
        frustration: 'Left-to-right constraint means no backtracking. Must clear and redraw if the middle of the curve is wrong.',
      },
    },
    p4: {
      scores: [25, 20, 10, 12, 25, 22],
      overall: 114,
      completed: true,
      steps: 9,
      rationale: {
        mental: 'Planning a curve shape (low, lower, high) and checking fortune values matched it. Conceptually simple.',
        physical: 'Drew one stroke on the canvas, clicked Generate twice, scrolled down. Very little physical effort.',
        temporal: 'No time limit, worked at own pace.',
        performance: 'Fortune values went 0.29→0.18→0.08→0.40→0.82, matching the bad→worse→recovery arc drawn.',
        effort: 'A few steps were enough. Some extra effort scrolling to find the output.',
        frustration: 'Some steps produced no action, clicked Generate more than once. Minor annoyances, nothing blocking.',
      },
    },
  },
  {
    id: 'emotion_palette',
    name: 'Emotion Palette',
    short: 'Emot. Palette',
    color: 'text-amber-700',
    bg: 'bg-amber-600',
    p3: {
      scores: [65, 45, 20, 40, 55, 40],
      overall: 265,
      rationale: {
        mental: '20 decisions (4 emotions × 5 beats). Ambiguous mapping from emotion combinations to narrative outcome.',
        physical: '20 sliders, each 80px wide. Lots of precise dragging.',
        temporal: 'No time pressure, but the volume of adjustments takes significant time.',
        performance: 'Uncertain how emotion slider values map to generated narrative tone.',
        effort: 'High. 20 separate decisions, each requiring multi-dimensional reasoning.',
        frustration: 'Overwhelming controls for a first-time user. Unclear which sliders to adjust to fix a sentence\'s tone.',
      },
    },
    p4: {
      scores: [55, 30, 80, 92, 60, 82],
      overall: 399,
      completed: false,
      steps: 35,
      rationale: {
        mental: 'Had to map 20 sliders to 5 beats and 4 emotions and plan the arc. Working out which element controlled what added more thinking.',
        physical: 'Only a few clicks and typed values were needed, but repeated the same action many times. Sliders were fiddly.',
        temporal: 'Tight step limit, wasted most of it on skipped or repeated actions. Rushing to generate anything by the end.',
        performance: 'Did not complete the task. Sliders never matched the intended arc.',
        effort: 'Kept trying to set values and re-planned the mapping many times. Most effort produced no progress.',
        frustration: 'Typed values didn\'t change the sliders and many steps produced nothing. Running out of steps was discouraging.',
      },
    },
  },
  {
    id: 'story_beat_cards',
    name: 'Story Beat Cards',
    short: 'Beat Cards',
    color: 'text-blue-700',
    bg: 'bg-blue-600',
    p3: {
      scores: [25, 15, 10, 25, 20, 20],
      overall: 115,
      rationale: {
        mental: 'Cards are semantically self-explanatory. User thinks in narrative structure terms naturally.',
        physical: '4–5 button clicks to build timeline, one click to generate.',
        temporal: 'Fastest variant. Click a few cards and generate.',
        performance: 'Likely to succeed. Cards carry implicit fortune values and the arc visualization confirms the shape.',
        effort: 'Very low. Quick selection from a curated set.',
        frustration: 'Limited to 10 card types and max 6 beats. Can\'t express nuance between "slightly bad" and "very bad."',
      },
    },
    p4: {
      scores: [22, 15, 10, 12, 18, 8],
      overall: 85,
      completed: true,
      steps: 10,
      rationale: {
        mental: 'Choosing a sequence of cards for a bad→worse→recovery arc was simple. Decisions were clearly specified.',
        physical: 'About six clicks and one scroll. No typing and little mouse effort.',
        temporal: 'Nothing was timed, worked at own pace. No rush.',
        performance: 'Timeline had Crisis, Loss, Betrayal, Discovery, Triumph — giving the intended dip and recovery. 5 sentences generated.',
        effort: 'Little effort: pick the cards, generate, check. A couple of steps that did nothing added slight extra work.',
        frustration: 'Interface was clear and cards were added as expected. Only minor annoyance was a couple of steps that seemed to do nothing.',
      },
    },
  },
  {
    id: 'conversational_arc',
    name: 'Conversational Arc',
    short: 'Conv. Arc',
    color: 'text-pink-700',
    bg: 'bg-pink-600',
    p3: {
      scores: [20, 14, 10.7, 30, 20, 25.7],
      overall: 120.3,
      rationale: {
        mental: 'Lowest cognitive load. User expresses intent in natural language. Presets provide scaffolding.',
        physical: 'Type one sentence or click a preset button, then click Generate.',
        temporal: 'Fastest input method. Type or click a preset, then generate.',
        performance: 'Moderate uncertainty. The AI might interpret "gets worse" differently than intended.',
        effort: 'Very low input effort. Natural language is the most accessible modality.',
        frustration: 'If the AI misinterprets the description, the only recourse is to rephrase in words.',
      },
    },
    p4: {
      scores: [25, 20, 20, 15, 30, 35],
      overall: 145,
      completed: true,
      steps: 14,
      rationale: {
        mental: 'Writing the arc description was easy. Working out whether earlier clicks had registered was the main thinking.',
        physical: 'Typed one paragraph and clicked Generate Story repeatedly. Waited and scrolled once.',
        temporal: 'No forced pace. Waited briefly on the "generating" status.',
        performance: 'Got a five-sentence story, and the fortune arc dipped then rose as requested. Slight uncertainty about repeated clicks.',
        effort: 'Simple task, but extra steps re-clicking and checking status made it take longer than it should have.',
        frustration: 'Unclear feedback was mildly annoying. Clicked Generate repeatedly and couldn\'t tell whether the story had been produced until scrolling.',
      },
    },
  },
];

function RadarChart({ strategy }: { strategy: Strategy }) {
  const cx = 210, cy = 200, R = 150, n = DIMS.length;
  const angle = (i: number) => -Math.PI / 2 + (2 * Math.PI * i) / n;
  const pt = (i: number, r: number): [number, number] => [
    cx + Math.cos(angle(i)) * r,
    cy + Math.sin(angle(i)) * r,
  ];

  const colors = ['#16a34a', '#d97706', '#2563eb', '#db2777'];
  const gridLevels = [20, 40, 60, 80, 100];
  const labelOffsets: [number, number][] = [[0, -18], [R + 10, 4], [R + 10, 4], [0, 22], [-R - 10, 4], [-R - 10, 4]];
  const anchors: ('middle' | 'start' | 'end')[] = ['middle', 'start', 'start', 'middle', 'end', 'end'];

  return (
    <svg viewBox="0 0 420 410" className="w-full max-w-md mx-auto">
      {gridLevels.map(r => (
        <polygon
          key={r}
          points={Array.from({ length: n }, (_, i) => pt(i, (r / 100) * R).join(',')).join(' ')}
          fill="none" stroke="currentColor" className="text-gray-200" strokeWidth="1"
        />
      ))}
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = pt(i, R);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="currentColor" className="text-gray-200" strokeWidth="0.5" />;
      })}
      {VARIANTS.map((v, vi) => (
        <polygon
          key={v.id}
          points={v[strategy].scores.map((s, i) => pt(i, (s / 100) * R).join(',')).join(' ')}
          fill={colors[vi]} fillOpacity={0.08} stroke={colors[vi]} strokeWidth={2}
        />
      ))}
      {VARIANTS.map((v, vi) =>
        v[strategy].scores.map((s, i) => {
          const [x, y] = pt(i, (s / 100) * R);
          return <circle key={`${v.id}-${i}`} cx={x} cy={y} r={3.5} fill={colors[vi]} stroke="white" strokeWidth={1.5} />;
        })
      )}
      {DIMS.map((d, i) => {
        const [bx, by] = pt(i, R);
        const x = bx + labelOffsets[i][0];
        const y = by + labelOffsets[i][1];
        const words = d.split(' ');
        return words.map((w, li) => (
          <text key={`${d}-${li}`} x={x} y={y + li * 13} textAnchor={anchors[i]}
            className="fill-gray-500 text-[11px] font-medium" style={{ fontFamily: 'inherit' }}>
            {w}
          </text>
        ));
      })}
    </svg>
  );
}

function StrategyToggle({ strategy, onChange }: { strategy: Strategy; onChange: (s: Strategy) => void }) {
  return (
    <div className="inline-flex rounded-lg bg-gray-100 p-1">
      <button
        onClick={() => onChange('p3')}
        className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${
          strategy === 'p3' ? 'bg-white shadow text-violet-700' : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        P3 — Observation
      </button>
      <button
        onClick={() => onChange('p4')}
        className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${
          strategy === 'p4' ? 'bg-white shadow text-violet-700' : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        P4 — Active Simulation
      </button>
    </div>
  );
}

export default function SyntheticTLX() {
  const [strategy, setStrategy] = useState<Strategy>('p4');

  const getData = (v: Variant) => v[strategy];
  const sorted = [...VARIANTS].sort((a, b) => getData(a).overall - getData(b).overall);
  const baseline = getData(VARIANTS[0]).overall;

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <header className="mb-10">
          <Link href="/claude/evaluation" className="text-violet-600 hover:underline font-bold mb-4 inline-block">
            &larr; Back to Evaluation
          </Link>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-3">Synthetic TLX — TaleBrush Variants</h1>
          <p className="text-lg text-gray-600 mb-6">
            NASA TLX workload scores for four Claude-prototyped TaleBrush interaction designs,
            evaluated using the Synthetic TLX method (P3 observation + P4 active Playwright simulation).
          </p>
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <StrategyToggle strategy={strategy} onChange={setStrategy} />
            <div className="flex flex-wrap gap-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-violet-100 text-violet-700 uppercase tracking-wide">
                {strategy === 'p3' ? 'P3 Strategy — Observation' : 'P4 Strategy — Playwright'}
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-violet-100 text-violet-700 uppercase tracking-wide">
                {strategy === 'p3' ? '3 Runs Averaged' : '1 Run per Variant'}
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-violet-100 text-violet-700 uppercase tracking-wide">
                Creative Writing Student Persona
              </span>
            </div>
          </div>
        </header>

        {/* Methodology */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Methodology</h2>
          <div className="space-y-3 text-gray-700 text-sm leading-relaxed">
            <p>
              This evaluation uses <strong>Synthetic TLX</strong> (Kuo et al., CHI &apos;27), a method that employs LLM agents
              to forecast <strong>NASA Task Load Index (TLX)</strong> workload scores before humans attempt a task.
              NASA TLX measures perceived workload across six subscales: Mental Demand, Physical Demand, Temporal Demand,
              Performance (inverted: 0 = perfect, 100 = failure), Effort, and Frustration — each scored 0–100. Lower scores
              indicate lower workload.
            </p>
            <p>
              <strong>Task:</strong> &ldquo;Create a 5-sentence story about Melissa whose fortune starts bad, gets worse,
              then recovers dramatically at the end.&rdquo; This same task was applied to all four variants.
            </p>

            {strategy === 'p3' ? (
              <div className="bg-violet-50 border border-violet-200 rounded-lg p-4">
                <h3 className="font-bold text-violet-800 text-sm mb-2">P3 Strategy — Human Persona + Observation</h3>
                <p>
                  The evaluator adopts the persona of a creative writing student, examines each
                  interface&apos;s source code, interactive element structure, and rendered screenshots, then mentally
                  simulates completing the task and scores each subscale. Each variant was evaluated 3 times with slight
                  scoring variation, then averaged. The paper shows P3 achieves Pearson correlations of r = 0.43–0.76
                  against human scores.
                </p>
              </div>
            ) : (
              <div className="bg-violet-50 border border-violet-200 rounded-lg p-4">
                <h3 className="font-bold text-violet-800 text-sm mb-2">P4 Strategy — Human Persona + Active Simulation</h3>
                <p>
                  The evaluator actively interacts with the live interface via Playwright browser automation: taking
                  screenshots, reading interactive elements, clicking buttons, typing text, drawing on canvases, and
                  scrolling — just like a real user. After completing (or failing) the task, the agent retrospectively
                  scores each TLX subscale based on its actual experience. P4 is the paper&apos;s highest-fidelity strategy,
                  yielding the tightest correlation with human scores because it encounters <em>real</em> interface friction.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 mb-6 text-sm">
          {VARIANTS.map((v, i) => (
            <div key={v.id} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: ['#16a34a', '#d97706', '#2563eb', '#db2777'][i] }} />
              <span className="font-medium text-gray-700">{v.short}</span>
            </div>
          ))}
        </div>

        {/* P4 completion status */}
        {strategy === 'p4' && (
          <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Simulation Results</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {VARIANTS.map(v => {
                const d = v.p4;
                return (
                  <div key={v.id} className={`rounded-lg border p-4 ${d.completed ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                    <div className={`font-bold text-sm mb-1 ${v.color}`}>{v.short}</div>
                    <div className="flex items-center gap-2">
                      <span className={`text-lg font-bold ${d.completed ? 'text-green-600' : 'text-red-600'}`}>
                        {d.completed ? '✓' : '✗'}
                      </span>
                      <span className="text-xs text-gray-500">
                        {d.steps} steps{d.completed ? '' : ' (failed)'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Radar */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Workload Profile</h2>
          <RadarChart strategy={strategy} />
        </section>

        {/* Overall bars */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Overall Workload</h2>
          <div className="space-y-3">
            {sorted.map((v) => {
              const d = getData(v);
              const maxScale = strategy === 'p4' ? 450 : 300;
              const pct = Math.min(100, (d.overall / maxScale) * 100);
              return (
                <div key={v.id} className="grid grid-cols-[140px_1fr_50px] items-center gap-3 text-sm">
                  <span className={`font-bold truncate ${v.color}`}>{v.short}</span>
                  <div className="h-6 bg-gray-100 rounded overflow-hidden">
                    <div
                      className={`h-full rounded ${v.bg}`}
                      style={{ width: `${pct}%`, transition: 'width 0.4s ease' }}
                    />
                  </div>
                  <span className="text-right font-bold text-gray-500 tabular-nums">{d.overall.toFixed(0)}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Table */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Subscale Breakdown</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="p-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Subscale</th>
                  {VARIANTS.map(v => (
                    <th key={v.id} className={`p-3 text-right text-xs font-bold uppercase tracking-wider ${v.color}`}>
                      {v.short}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DIMS.map((dim, di) => {
                  const vals = VARIANTS.map(v => getData(v).scores[di]);
                  const mn = Math.min(...vals);
                  const mx = Math.max(...vals);
                  const isPerf = DIM_KEYS[di] === 'performance';
                  return (
                    <tr key={dim} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="p-3 text-gray-500 font-medium">{dim}</td>
                      {VARIANTS.map(v => {
                        const s = getData(v).scores[di];
                        const isBest = isPerf ? s === mx : s === mn;
                        const isWorst = isPerf ? s === mn : s === mx;
                        return (
                          <td key={v.id}
                            className={`p-3 text-right font-medium tabular-nums ${isBest ? 'text-green-600 font-bold' : isWorst ? 'text-red-600 font-bold' : 'text-gray-700'}`}>
                            {s.toFixed(1)}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
                <tr className="border-t-2 border-gray-300 font-bold">
                  <td className="p-3 text-gray-900">Overall</td>
                  {VARIANTS.map(v => {
                    const d = getData(v);
                    const allOveralls = VARIANTS.map(x => getData(x).overall);
                    const isBest = d.overall === Math.min(...allOveralls);
                    const isWorst = d.overall === Math.max(...allOveralls);
                    return (
                      <td key={v.id}
                        className={`p-3 text-right tabular-nums ${isBest ? 'text-green-600' : isWorst ? 'text-red-600' : 'text-gray-900'}`}>
                        {d.overall.toFixed(0)}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Ranking */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Ranking</h2>
          <div className="divide-y">
            {sorted.map((v, i) => {
              const d = getData(v);
              const delta = d.overall - baseline;
              let deltaCls = 'bg-violet-100 text-violet-700';
              let deltaTxt = 'baseline';
              if (v.id !== 'fortune_sketch') {
                if (delta < -15) { deltaCls = 'bg-green-100 text-green-700'; deltaTxt = `${delta.toFixed(0)} lower`; }
                else if (delta > 15) { deltaCls = 'bg-red-100 text-red-700'; deltaTxt = `+${delta.toFixed(0)} higher`; }
                else { deltaTxt = `${delta > 0 ? '+' : ''}${delta.toFixed(0)} vs original`; }
              }
              return (
                <div key={v.id} className="flex items-center gap-4 py-3">
                  <span className={`text-2xl font-bold w-8 text-center ${i === 0 ? 'text-green-600' : 'text-gray-300'}`}>
                    {i + 1}
                  </span>
                  <span className={`font-bold flex-1 ${v.color}`}>{v.name}</span>
                  <span className="font-bold text-lg tabular-nums text-gray-700">{d.overall.toFixed(0)}</span>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${deltaCls}`}>{deltaTxt}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Key findings */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Key Findings</h2>
          {strategy === 'p4' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: 'Story Beat Cards is the easiest to use — confirmed by real interaction', color: 'border-blue-500', titleColor: 'text-blue-700',
                  text: 'The P4 agent completed the task in 10 steps with the lowest overall workload (85). Named narrative archetypes (Crisis, Triumph, Loss) map directly to story thinking. The constrained vocabulary eliminates decision paralysis while covering common arcs.' },
                { title: 'Fortune Sketch\'s canvas drawing works naturally', color: 'border-green-500', titleColor: 'text-green-700',
                  text: 'The agent drew a fortune curve in one gesture and completed the task in 9 steps (overall 114). The spatial metaphor is intuitive — the drawn arc directly produced fortune values matching intent (0.29→0.18→0.08→0.40→0.82).' },
                { title: 'Conversational Arc has hidden interaction friction', color: 'border-pink-500', titleColor: 'text-pink-700',
                  text: 'Despite being "just typing," the agent scored higher workload (145) than P3 predicted (120). The main issue: unclear feedback after clicking Generate. The agent clicked it repeatedly, unable to tell whether the story had been produced until scrolling down.' },
                { title: 'Emotion Palette is genuinely unusable for first-time users', color: 'border-amber-500', titleColor: 'text-amber-700',
                  text: 'The agent failed to complete the task (overall 399) even with 35 steps. 20 sliders proved impossible to manipulate correctly — typed values didn\'t register, the agent couldn\'t tell which slider controlled what, and it ran out of budget with the arc unfinished. P3 predicted high workload (265) but underestimated the real friction.' },
              ].map(f => (
                <div key={f.title} className={`bg-white rounded-lg border-l-4 ${f.color} p-4 shadow-sm`}>
                  <h3 className={`font-bold text-sm mb-2 ${f.titleColor}`}>{f.title}</h3>
                  <p className="text-gray-600 text-xs leading-relaxed">{f.text}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: 'Story Beat Cards has lowest workload', color: 'border-blue-500', titleColor: 'text-blue-700',
                  text: 'Named narrative archetypes (Crisis, Triumph, Loss) map directly to story structure thinking, eliminating the translation between intent and interface. The constrained vocabulary reduces decision space while still covering common arcs.' },
                { title: 'Conversational Arc is nearly as easy but less predictable', color: 'border-pink-500', titleColor: 'text-pink-700',
                  text: 'Natural language is the most accessible input modality — no drawing skill, no slider manipulation. But the user cedes control over exact fortune values. Performance scores are highest (worst) because the AI\'s interpretation may diverge from intent.' },
                { title: 'Fortune Sketch balances control and effort', color: 'border-green-500', titleColor: 'text-green-700',
                  text: 'The original design\'s spatial metaphor (y=fortune, x=time) captures an entire narrative arc in one continuous gesture. The gradient and labels make the mapping immediately legible. Main friction: no granular undo.' },
                { title: 'Emotion Palette imposes 2× the workload', color: 'border-amber-500', titleColor: 'text-amber-700',
                  text: '20 slider decisions (4 emotions × 5 beats) overwhelm a first-time user. Decomposing "fortune" into Joy/Tension/Sadness/Mystery requires multi-dimensional reasoning with an ambiguous mapping to narrative outcome.' },
              ].map(f => (
                <div key={f.title} className={`bg-white rounded-lg border-l-4 ${f.color} p-4 shadow-sm`}>
                  <h3 className={`font-bold text-sm mb-2 ${f.titleColor}`}>{f.title}</h3>
                  <p className="text-gray-600 text-xs leading-relaxed">{f.text}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* P3 vs P4 comparison */}
        {strategy === 'p4' && (
          <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <h2 className="text-lg font-bold text-gray-900 mb-4">P3 vs P4 — What Changed</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="p-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Variant</th>
                    <th className="p-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">P3</th>
                    <th className="p-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">P4</th>
                    <th className="p-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">&Delta;</th>
                    <th className="p-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Insight</th>
                  </tr>
                </thead>
                <tbody>
                  {VARIANTS.map(v => {
                    const delta = v.p4.overall - v.p3.overall;
                    return (
                      <tr key={v.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className={`p-3 font-bold ${v.color}`}>{v.short}</td>
                        <td className="p-3 text-right tabular-nums text-gray-500">{v.p3.overall.toFixed(0)}</td>
                        <td className="p-3 text-right tabular-nums font-bold text-gray-900">{v.p4.overall.toFixed(0)}</td>
                        <td className={`p-3 text-right tabular-nums font-bold ${delta > 15 ? 'text-red-600' : delta < -15 ? 'text-green-600' : 'text-gray-500'}`}>
                          {delta > 0 ? '+' : ''}{delta.toFixed(0)}
                        </td>
                        <td className="p-3 text-xs text-gray-600">
                          {v.id === 'fortune_sketch' && 'Canvas drawing worked well — P3 slightly overpredicted'}
                          {v.id === 'emotion_palette' && 'P3 severely underestimated slider manipulation difficulty'}
                          {v.id === 'story_beat_cards' && 'P3 was close — real clicks matched the prediction'}
                          {v.id === 'conversational_arc' && 'Unclear Generate feedback added friction P3 missed'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Per-variant rationale */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Detailed Rationale by Variant</h2>
          <div className="space-y-4">
            {VARIANTS.map(v => {
              const d = getData(v);
              return (
                <details key={v.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden group">
                  <summary className={`p-4 font-bold cursor-pointer hover:bg-gray-50 ${v.color}`}>
                    {v.name} — Overall: {d.overall.toFixed(0)}
                    {strategy === 'p4' && d.completed !== undefined && (
                      <span className={`ml-3 text-xs font-bold px-2 py-0.5 rounded-full ${d.completed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {d.completed ? `✓ ${d.steps} steps` : `✗ failed (${d.steps} steps)`}
                      </span>
                    )}
                  </summary>
                  <div className="p-4 pt-0 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {DIM_KEYS.map((dk, di) => (
                      <div key={dk} className="text-xs">
                        <div className="font-bold text-gray-900 mb-1">{DIMS[di]} — {d.scores[di].toFixed(1)}</div>
                        <p className="text-gray-600 leading-relaxed">{d.rationale[dk]}</p>
                      </div>
                    ))}
                  </div>
                </details>
              );
            })}
          </div>
        </section>

        {/* Citation */}
        <footer className="text-xs text-gray-400 leading-relaxed border-t pt-6">
          <strong>Method:</strong> Synthetic TLX ({strategy === 'p3' ? 'P3 observation' : 'P4 active Playwright simulation'})
          {' '}uses an LLM{strategy === 'p4' ? ' agent that actively navigates the live interface' : ' with a human persona to observe each interface'}
          {' '}and score{strategy === 'p4' ? 's' : ''} the 6 NASA TLX subscales (0–100).
          Based on Kuo et al., &ldquo;Synthetic TLX: Forecasting Human
          Workload Using Agent Simulation&rdquo; (CHI &apos;27, arXiv:2609.12273).
        </footer>
      </div>
    </div>
  );
}
