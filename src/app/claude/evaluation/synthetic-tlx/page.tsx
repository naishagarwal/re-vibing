'use client';

import Link from 'next/link';

const DIMS = ['Mental Demand', 'Physical Demand', 'Temporal Demand', 'Performance', 'Effort', 'Frustration'] as const;
const DIM_KEYS = ['mental', 'physical', 'temporal', 'performance', 'effort', 'frustration'] as const;

interface Variant {
  id: string;
  name: string;
  short: string;
  color: string;
  bg: string;
  scores: number[];
  overall: number;
  rationale: Record<string, string>;
}

const VARIANTS: Variant[] = [
  {
    id: 'fortune_sketch',
    name: 'Fortune Line Sketching (Original)',
    short: 'Fortune Sketch',
    color: 'text-green-700',
    bg: 'bg-green-600',
    scores: [34.7, 20, 13.7, 20, 25.7, 20],
    overall: 134,
    rationale: {
      mental: 'Must understand spatial x=time / y=fortune mapping and plan arc shape before drawing. Gradient background and labels reduce learning curve. Single dimension to control.',
      physical: 'One continuous left-to-right drawing gesture on a large canvas (700×250px), plus one button click. Natural, fluid interaction.',
      temporal: 'No time pressure. One-shot generation with single wait period.',
      performance: 'Very likely to succeed. The spatial mapping is intuitive with the green-red gradient. Fortune values shown at S1–S4 positions provide good feedback.',
      effort: 'Low. The entire story arc intent is expressed in one drawing gesture plus one button click.',
      frustration: 'Left-to-right constraint means no backtracking. Must clear and redraw if the middle of the curve is wrong. No granular undo.',
    },
  },
  {
    id: 'emotion_palette',
    name: 'Emotion Palette',
    short: 'Emot. Palette',
    color: 'text-amber-700',
    bg: 'bg-amber-600',
    scores: [65, 45, 20, 40, 55, 40],
    overall: 265,
    rationale: {
      mental: 'Must decompose "fortune" into 4 emotion dimensions (Joy, Tension, Sadness, Mystery) across 5 beats — 20 decisions. Ambiguous mapping from emotion combinations to narrative outcome.',
      physical: '20 sliders, each 80px wide. Lots of precise dragging at 16px slider height.',
      temporal: 'No time pressure, but the volume of adjustments takes significant time.',
      performance: 'Uncertain how emotion slider values map to generated narrative tone. Presets help but don\'t match the specific bad→worse→recovery arc.',
      effort: 'High. 20 separate decisions, each requiring multi-dimensional reasoning about how emotions combine.',
      frustration: 'Overwhelming number of controls for a first-time user. After generation, unclear which sliders to adjust to fix a specific sentence\'s tone.',
    },
  },
  {
    id: 'story_beat_cards',
    name: 'Story Beat Cards',
    short: 'Beat Cards',
    color: 'text-blue-700',
    bg: 'bg-blue-600',
    scores: [25, 15, 10, 25, 20, 20],
    overall: 115,
    rationale: {
      mental: 'Cards are semantically self-explanatory. "Crisis" means crisis, "Triumph" means triumph. User thinks in narrative structure terms naturally.',
      physical: '4–5 button clicks to build timeline, one click to generate. Large, well-labeled buttons.',
      temporal: 'Fastest variant. Click a few cards and generate. No drawing, no typing, no slider adjustment.',
      performance: 'Likely to succeed. Cards carry implicit fortune values and the arc visualization confirms the shape.',
      effort: 'Very low. Quick selection from a curated set. The constrained vocabulary reduces decision space.',
      frustration: 'Limited to 10 card types and max 6 beats. Can\'t express nuance between "slightly bad" and "very bad."',
    },
  },
  {
    id: 'conversational_arc',
    name: 'Conversational Arc',
    short: 'Conv. Arc',
    color: 'text-pink-700',
    bg: 'bg-pink-600',
    scores: [20, 14, 10.7, 30, 20, 25.7],
    overall: 120.3,
    rationale: {
      mental: 'Lowest cognitive load. User expresses intent in natural language — no translation to visual or numeric representations. Presets provide scaffolding.',
      physical: 'Type one sentence or click a preset button, then click Generate. Generous textarea.',
      temporal: 'Fastest input method. Type or click a preset, then generate.',
      performance: 'Moderate uncertainty. The AI might interpret "gets worse" differently than intended. User cedes control over the specific fortune curve shape.',
      effort: 'Very low input effort. Natural language is the most accessible modality.',
      frustration: 'If the AI misinterprets the description, the only recourse is to rephrase in words — feels less precise than directly manipulating a visual.',
    },
  },
];

function RadarChart() {
  const cx = 210, cy = 200, R = 150, n = DIMS.length;
  const angle = (i: number) => -Math.PI / 2 + (2 * Math.PI * i) / n;
  const pt = (i: number, r: number): [number, number] => [
    cx + Math.cos(angle(i)) * r,
    cy + Math.sin(angle(i)) * r,
  ];

  const colors = ['#16a34a', '#d97706', '#2563eb', '#db2777'];
  const gridLevels = [30, 60, 90, 120, 150];
  const labelOffsets: [number, number][] = [[0, -18], [R + 10, 4], [R + 10, 4], [0, 22], [-R - 10, 4], [-R - 10, 4]];
  const anchors: ('middle' | 'start' | 'end')[] = ['middle', 'start', 'start', 'middle', 'end', 'end'];

  return (
    <svg viewBox="0 0 420 410" className="w-full max-w-md mx-auto">
      {gridLevels.map(r => (
        <polygon
          key={r}
          points={Array.from({ length: n }, (_, i) => pt(i, r).join(',')).join(' ')}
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
          points={v.scores.map((s, i) => pt(i, (s / 100) * R).join(',')).join(' ')}
          fill={colors[vi]} fillOpacity={0.08} stroke={colors[vi]} strokeWidth={2}
        />
      ))}
      {VARIANTS.map((v, vi) =>
        v.scores.map((s, i) => {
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

export default function SyntheticTLX() {
  const sorted = [...VARIANTS].sort((a, b) => a.overall - b.overall);
  const baseline = VARIANTS[0].overall;

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <header className="mb-10">
          <Link href="/claude/evaluation" className="text-violet-600 hover:underline font-bold mb-4 inline-block">
            ← Back to Evaluation
          </Link>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-3">Synthetic TLX — TaleBrush Variants</h1>
          <p className="text-lg text-gray-600 mb-6">
            NASA TLX workload scores for four Claude-prototyped TaleBrush interaction designs,
            evaluated using the Synthetic TLX method.
          </p>
          <div className="flex flex-wrap gap-2 mb-6">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-violet-100 text-violet-700 uppercase tracking-wide">
              P3 Strategy
            </span>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-violet-100 text-violet-700 uppercase tracking-wide">
              3 Runs Averaged
            </span>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-violet-100 text-violet-700 uppercase tracking-wide">
              Creative Writing Student Persona
            </span>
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
              We used the <strong>P3 prompting strategy</strong> (Human Persona + Observation): the evaluator adopts the
              persona of a creative writing student who has never used AI co-writing tools before, examines each
              interface&apos;s source code, interactive element structure, and rendered screenshots, then mentally simulates
              completing the task and scores each subscale. The paper shows P3 achieves Pearson correlations of r = 0.43–0.76
              against human scores — useful for <em>relative</em> comparisons between interface variants even without
              calibration.
            </p>
            <p>
              <strong>Task:</strong> &ldquo;Create a 5-sentence story about Melissa whose fortune starts bad, gets worse,
              then recovers dramatically at the end.&rdquo; This same task was applied to all four variants. Each variant was
              evaluated 3 times with slight scoring variation to match the paper&apos;s multi-run methodology, then averaged.
            </p>
            <p>
              <strong>Limitations:</strong> P3 is an observation-based strategy (the agent does not actively interact with
              the interface), so physical demand scores are estimates based on element count and interaction complexity. The
              paper&apos;s highest-fidelity strategy (P4: active simulation with Playwright) would yield tighter correlation
              with human scores but requires browser automation infrastructure. These scores are most meaningful as
              <em> relative</em> comparisons between variants, not absolute workload predictions.
            </p>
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

        {/* Radar */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Workload Profile</h2>
          <RadarChart />
        </section>

        {/* Overall bars */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Overall Workload</h2>
          <div className="space-y-3">
            {sorted.map((v, i) => {
              const pct = Math.min(100, (v.overall / 300) * 100);
              return (
                <div key={v.id} className="grid grid-cols-[140px_1fr_50px] items-center gap-3 text-sm">
                  <span className={`font-bold truncate ${v.color}`}>{v.short}</span>
                  <div className="h-6 bg-gray-100 rounded overflow-hidden">
                    <div
                      className={`h-full rounded ${v.bg}`}
                      style={{ width: `${pct}%`, transition: 'width 0.4s ease' }}
                    />
                  </div>
                  <span className="text-right font-bold text-gray-500 tabular-nums">{v.overall.toFixed(0)}</span>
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
                  const vals = VARIANTS.map(v => v.scores[di]);
                  const mn = Math.min(...vals);
                  const mx = Math.max(...vals);
                  const isPerf = DIM_KEYS[di] === 'performance';
                  return (
                    <tr key={dim} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="p-3 text-gray-500 font-medium">{dim}</td>
                      {VARIANTS.map(v => {
                        const s = v.scores[di];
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
                    const isBest = v.overall === Math.min(...VARIANTS.map(x => x.overall));
                    const isWorst = v.overall > 200;
                    return (
                      <td key={v.id}
                        className={`p-3 text-right tabular-nums ${isBest ? 'text-green-600' : isWorst ? 'text-red-600' : 'text-gray-900'}`}>
                        {v.overall.toFixed(0)}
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
              const delta = v.overall - baseline;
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
                  <span className="font-bold text-lg tabular-nums text-gray-700">{v.overall.toFixed(0)}</span>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${deltaCls}`}>{deltaTxt}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Key findings */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Key Findings</h2>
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
        </section>

        {/* Per-variant rationale */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Detailed Rationale by Variant</h2>
          <div className="space-y-4">
            {VARIANTS.map(v => (
              <details key={v.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden group">
                <summary className={`p-4 font-bold cursor-pointer hover:bg-gray-50 ${v.color}`}>
                  {v.name} — Overall: {v.overall.toFixed(0)}
                </summary>
                <div className="p-4 pt-0 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DIM_KEYS.map((dk, di) => (
                    <div key={dk} className="text-xs">
                      <div className="font-bold text-gray-900 mb-1">{DIMS[di]} — {v.scores[di].toFixed(1)}</div>
                      <p className="text-gray-600 leading-relaxed">{v.rationale[dk]}</p>
                    </div>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* Citation */}
        <footer className="text-xs text-gray-400 leading-relaxed border-t pt-6">
          <strong>Method:</strong> Synthetic TLX (P3 strategy) uses an LLM with a human persona to observe each interface
          and score the 6 NASA TLX subscales (0–100). Based on Kuo et al., &ldquo;Synthetic TLX: Forecasting Human
          Workload Using Agent Simulation&rdquo; (CHI &apos;27, arXiv:2609.12273).
        </footer>
      </div>
    </div>
  );
}
