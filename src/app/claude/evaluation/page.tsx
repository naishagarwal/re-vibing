/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import Link from 'next/link';
import { useState, useEffect, useCallback } from 'react';

const DIM_KEYS = ['eff', 'pre', 'cog', 'vis', 'exp'] as const;
const DIM_LABELS = ['EFF', 'PRE', 'COG', 'VIS', 'EXP'];
const DIM_FULL: Record<string, string> = {
  eff: 'efficiency', pre: 'precision', cog: 'cognitive_load',
  vis: 'visual_unobtrusiveness', exp: 'expressiveness',
};
const DIM_DESC: Record<string, string> = {
  efficiency: 'Speed of interaction and reduction of physical motor steps to accomplish the task.',
  precision: 'Granularity of control and ability to specify exact outcomes without accidental errors.',
  cognitive_load: 'Ease of understanding; how little mental effort is required to use the system effectively.',
  visual_unobtrusiveness: 'Minimization of screen clutter, visual distraction, and content occlusion.',
  expressiveness: 'Richness and range of intentions the user can communicate through the interface.',
};

type Variant = {
  name: string; eff: number; pre: number; cog: number; vis: number; exp: number; tot: number; bold?: boolean;
};

type SystemEval = {
  name: string; color: string; paper: string; problem: string;
  table: Variant[];
  explanations: { name: string; text: string }[];
  best: string; bestDesc: string;
};

type FeedbackEntry = {
  system: string; variant: string; dimension: string;
  agentScore: number; humanScore: number; reason: string;
  timestamp: string;
};

const INITIAL_EVALS: SystemEval[] = [
  {
    name: 'TaleBrush', color: 'green', paper: 'Chung et al., CHI 2022',
    problem: 'Guiding AI story generation is hard: existing tools use simple turn-taking or text prompts that lack expressive, fine-grained control over narrative arcs.',
    table: [
      { name: 'Original (Fortune Sketching)', eff: 4, pre: 3, cog: 3, vis: 4, exp: 5, tot: 19, bold: true },
      { name: 'Emotion Palette', eff: 3, pre: 5, cog: 2, vis: 3, exp: 3, tot: 16 },
      { name: 'Story Beat Cards', eff: 5, pre: 2, cog: 5, vis: 4, exp: 4, tot: 20, bold: true },
      { name: 'Conversational Arc', eff: 5, pre: 2, cog: 5, vis: 5, exp: 3, tot: 20, bold: true },
    ],
    explanations: [
      { name: 'Original (Fortune Sketching)', text: 'The line sketching interaction directly maps spatial intuition to narrative structure. Drawing speed encodes variance tolerance. The visual canvas doubles as both input and output, minimizing context switching. However, it requires a degree of drawing skill and comfort with abstract 2D representations.' },
      { name: 'Emotion Palette', text: 'Provides the most precise, multi-dimensional emotional control (Joy, Tension, Sadness, Mystery independently per beat). But setting 20 slider values for a 5-sentence story is tedious (Low EFF) and the cognitive overhead of reasoning about 4 dimensions simultaneously is high (Low COG).' },
      { name: 'Story Beat Cards', text: 'Blazingly fast: click 4-6 cards and generate. Narrative archetypes (Crisis, Triumph, Betrayal) are universally understood, requiring zero abstract thinking. But the fixed card vocabulary limits precision—you can say "Crisis" but not "mild setback" (Low PRE).' },
      { name: 'Conversational Arc', text: 'The most natural input: "start happy, face a crisis, then triumph." Zero learning curve, works in any language. But the AI must interpret ambiguous language, so you lose direct spatial control over the fortune curve (Low PRE). Visual feedback only appears after generation.' },
    ],
    best: 'Story Beat Cards & Conversational Arc (tied)',
    bestDesc: 'For rapid story prototyping, Story Beat Cards wins on pure speed and learnability—narrative archetypes map perfectly to how writers think about plot structure. Conversational Arc ties by being the most accessible and natural input method. The Original Fortune Sketching remains best for writers who want fine-grained spatial control over the arc shape, making it ideal for iterative refinement. The Emotion Palette is the specialist tool—powerful for complex multi-emotional stories but too slow for quick exploration.',
  },
  {
    name: 'BubbleCursor', color: 'red', paper: 'Grossman & Balakrishnan, CHI 2005',
    problem: "Fitts's Law dictates that small, distant targets are slow to select. How can we improve target acquisition without changing the targets themselves?",
    table: [
      { name: 'Original (Dynamic Bubble)', eff: 5, pre: 5, cog: 3, vis: 2, exp: 4, tot: 19, bold: true },
      { name: 'Gravity Wells', eff: 5, pre: 4, cog: 5, vis: 5, exp: 5, tot: 24, bold: true },
      { name: 'Directional Cone', eff: 4, pre: 4, cog: 3, vis: 3, exp: 3, tot: 17 },
      { name: 'Proximity Glow', eff: 3, pre: 3, cog: 4, vis: 2, exp: 4, tot: 16 },
    ],
    explanations: [
      { name: 'Original (Dynamic Bubble)', text: 'The paper\'s approach: a circular cursor dynamically resizes based on Voronoi-like space partitioning to always capture exactly one target. Mathematically optimal (always maximizes effective width W). But the constantly morphing cursor is visually distracting (Low VIS) and can be initially confusing (Med COG). Performance is accurately modeled by Fitts\' Law using effective width.' },
      { name: 'Gravity Wells', text: 'Instead of the cursor expanding, nearby targets are magnetically pulled toward the cursor. Achieves the same Fitts\' Law benefit (reducing effective distance A) while keeping the cursor completely standard—visually invisible and cognitively effortless (Max VIS, Max COG). The tradeoff: targets shifting position can be disorienting in very dense layouts.' },
      { name: 'Directional Cone', text: 'A 60° cone extends in the direction of cursor movement, biasing selection toward targets along the movement path. Leverages trajectory prediction to reduce perpendicular false selections. But it requires motion to activate (useless when stationary) and the visible cone adds moderate visual clutter.' },
      { name: 'Proximity Glow', text: 'Targets grow and glow based on proximity—a distributed visual heat map rather than a cursor modification. Provides natural affordance feedback but in dense areas, multiple targets expand simultaneously, creating visual clutter. The lack of cursor modification means the technique is entirely passive—no motor benefit.' },
    ],
    best: 'Gravity Wells',
    bestDesc: 'Gravity Wells achieves the core insight of the original BubbleCursor—enlarging targets\' effective activation areas—but through the inverse mechanism: moving targets rather than moving the cursor boundary. This yields a visually clean, cognitively invisible interaction that feels "magical" to users. The original Dynamic Bubble remains the mathematically purest approach and is best when precision is paramount. The Directional Cone is a niche tool for trajectory-biased selection. Proximity Glow is the most informative but least actionable variant.',
  },
  {
    name: 'VideoDiff', color: 'blue', paper: 'Huh et al., CHI 2025',
    problem: 'Video editing is time-consuming and subjective. AI can generate edit suggestions, but comparing multiple alternatives is cognitively expensive—how do you help creators explore the space of possible edits efficiently?',
    table: [
      { name: 'Original (Staged Pipeline)', eff: 3, pre: 4, cog: 3, vis: 4, exp: 5, tot: 19, bold: true },
      { name: 'Storyboard Grid', eff: 4, pre: 3, cog: 4, vis: 5, exp: 3, tot: 19 },
      { name: 'Diff Heatmap', eff: 5, pre: 2, cog: 5, vis: 3, exp: 2, tot: 17 },
      { name: 'Conversational Refinement', eff: 3, pre: 5, cog: 4, vis: 4, exp: 5, tot: 21, bold: true },
    ],
    explanations: [
      { name: 'Original (Staged Pipeline)', text: 'Faithfully implements the paper\'s core design: source-anchored sections, dual timeline + transcript views, sort/pin controls. The staged pipeline (rough cut → B-roll → text) keeps each decision type isolated, reducing cognitive load per stage. But the full workflow is multi-step and the linear layout makes cross-alternative comparison require scrolling (Low EFF).' },
      { name: 'Storyboard Grid', text: 'Replaces the linear timeline with a spatial card grid. Each section becomes a visual card with icons for edit actions, leveraging spatial memory for quick pattern recognition (High VIS, High COG). But loses temporal ordering emphasis and requires tab-switching to compare alternatives (Low EXP, Low PRE).' },
      { name: 'Diff Heatmap', text: 'The fastest comparison tool: a sections × alternatives matrix with color-coded cells lets users spot agreement vs. divergence instantly (Max EFF, Max COG). The consensus column immediately highlights interesting editorial decisions. But shows minimal per-cell detail and doesn\'t support refinement (Low PRE, Low EXP).' },
      { name: 'Conversational Refinement', text: 'Replaces browse-and-select with iterative dialogue. Users describe their vision in natural language and refine through conversation, with version history and revert. The most precise and expressive: users can say exactly what they want (Max PRE, Max EXP). But loses the ability to compare multiple alternatives simultaneously, and each iteration requires an API call (Low EFF).' },
    ],
    best: 'Conversational Refinement',
    bestDesc: 'Conversational Refinement scores highest by turning the editing process into a natural dialogue that matches how creators actually think ("make it shorter," "add visuals to the middle"). While it sacrifices the original\'s multi-alternative comparison, it offers the most precise control and the richest expressiveness. The Original Staged Pipeline ties on total score and remains best for systematic exploration of a decision space. The Storyboard Grid is the best balance of quick visual scanning. The Diff Heatmap is the specialist tool for rapid cross-alternative comparison.',
  },
];

function colorClasses(color: string) {
  if (color === 'green') return { bg: 'bg-green-600', light: 'bg-green-50 border-green-200', text: 'text-green-800', row: 'bg-green-50 text-green-900' };
  if (color === 'blue') return { bg: 'bg-indigo-600', light: 'bg-indigo-50 border-indigo-200', text: 'text-indigo-800', row: 'bg-indigo-50 text-indigo-900' };
  return { bg: 'bg-red-600', light: 'bg-red-50 border-red-200', text: 'text-red-800', row: 'bg-red-50 text-red-900' };
}

export default function ClaudeEvaluation() {
  const [evals, setEvals] = useState<SystemEval[]>(INITIAL_EVALS);
  const [feedbackLog, setFeedbackLog] = useState<FeedbackEntry[]>([]);
  const [activeCell, setActiveCell] = useState<{ sys: string; variant: string; dim: string } | null>(null);
  const [feedbackScore, setFeedbackScore] = useState(3);
  const [feedbackReason, setFeedbackReason] = useState('');
  const [reEvalLoading, setReEvalLoading] = useState<string | null>(null);
  const [reEvalResults, setReEvalResults] = useState<Record<string, any[]>>({});
  const [optimizeLoading, setOptimizeLoading] = useState<string | null>(null);
  const [optimizeResults, setOptimizeResults] = useState<Record<string, any[]>>({});
  const [generatedRoutes, setGeneratedRoutes] = useState<Record<string, string>>({});
  const [generating, setGenerating] = useState<string | null>(null);
  const [toast, setToast] = useState('');
  const [snapshots, setSnapshots] = useState<Record<string, any[]>>({});
  const [viewingVersion, setViewingVersion] = useState<Record<string, number>>({});

  useEffect(() => {
    fetch('/api/eval-feedback').then(r => r.json()).then(d => {
      setFeedbackLog(d.feedback || []);
      const snaps = d.snapshots || {};
      setSnapshots(snaps);
      setEvals(prev => prev.map(sys => {
        const sysSnaps = snaps[sys.name];
        if (sysSnaps && sysSnaps.length > 0) {
          const latest = sysSnaps[sysSnaps.length - 1];
          setViewingVersion(v => ({ ...v, [sys.name]: sysSnaps.length - 1 }));
          return { ...sys, table: latest.table, explanations: latest.explanations };
        }
        // Save initial snapshot if none exists
        fetch('/api/eval-feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'save-snapshot', system: sys.name,
            version: 1, trigger: 'initial', label: 'Initial scores',
            table: sys.table, explanations: sys.explanations,
          }),
        });
        setSnapshots(prev => ({
          ...prev,
          [sys.name]: [{ version: 1, timestamp: new Date().toISOString(), trigger: 'initial', label: 'Initial scores', table: sys.table, explanations: sys.explanations }],
        }));
        setViewingVersion(v => ({ ...v, [sys.name]: 0 }));
        return sys;
      }));
    });
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }, []);

  const saveSnapshot = async (sysName: string, trigger: string, label: string, table: Variant[], explanations: { name: string; text: string }[]) => {
    const sysSnaps = snapshots[sysName] || [];
    const version = sysSnaps.length + 1;
    const snapshot = { version, timestamp: new Date().toISOString(), trigger, label, table, explanations };
    await fetch('/api/eval-feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save-snapshot', system: sysName, ...snapshot }),
    });
    setSnapshots(prev => ({ ...prev, [sysName]: [...(prev[sysName] || []), snapshot] }));
    setViewingVersion(prev => ({ ...prev, [sysName]: (prev[sysName] ?? -1) + 1 }));
  };

  const hasFeedback = (sys: string, variant: string, dim: string) =>
    feedbackLog.some(fb => fb.system === sys && fb.variant === variant && fb.dimension === dim);

  const submitFeedback = async () => {
    if (!activeCell || !feedbackReason.trim()) return;
    const sysEval = evals.find(e => e.name === activeCell.sys);
    const v = sysEval?.table.find(r => r.name === activeCell.variant);
    if (!v) return;

    const dimKey = activeCell.dim as keyof typeof v;
    const agentScore = v[dimKey] as number;

    const res = await fetch('/api/eval-feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'feedback',
        system: activeCell.sys,
        variant: activeCell.variant,
        dimension: DIM_FULL[activeCell.dim],
        agentScore,
        humanScore: feedbackScore,
        reason: feedbackReason,
      }),
    });

    if (res.ok) {
      setFeedbackLog(prev => [...prev, {
        system: activeCell.sys, variant: activeCell.variant,
        dimension: DIM_FULL[activeCell.dim], agentScore,
        humanScore: feedbackScore, reason: feedbackReason,
        timestamp: new Date().toISOString(),
      }]);
      showToast(`Feedback saved: ${activeCell.variant} ${DIM_LABELS[DIM_KEYS.indexOf(activeCell.dim as any)]} ${agentScore}→${feedbackScore}`);
      setActiveCell(null);
      setFeedbackReason('');
    }
  };

  const triggerReEval = async (sysName: string) => {
    const sysEval = evals.find(e => e.name === sysName);
    if (!sysEval) return;
    setReEvalLoading(sysName);

    try {
      const res = await fetch('/api/eval-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 're-evaluate',
          system: sysName,
          variants: sysEval.table,
          explanations: sysEval.explanations,
          dimensions: Object.values(DIM_FULL),
          dimDescriptions: DIM_DESC,
          problem: sysEval.problem,
          feedback: feedbackLog,
        }),
      });
      const data = await res.json();
      if (data.updated) {
        setReEvalResults(prev => ({ ...prev, [sysName]: data.updated }));
        showToast(`Re-evaluation complete for ${sysName}`);
      } else {
        showToast(`Error: ${data.error || 'Unknown error'}`);
      }
    } catch (e: any) {
      showToast(`Error: ${e.message}`);
    } finally {
      setReEvalLoading(null);
    }
  };

  const applyReEval = async (sysName: string) => {
    const updated = reEvalResults[sysName];
    if (!updated) return;

    let savedTable: Variant[] = [];
    let savedExplanations: { name: string; text: string }[] = [];
    setEvals(prev => prev.map(sys => {
      if (sys.name !== sysName) return sys;
      const newTable = sys.table.map(row => {
        const match = updated.find((u: any) => u.name === row.name);
        if (!match) return row;
        const scores = match.scores;
        const eff = scores.efficiency ?? row.eff;
        const pre = scores.precision ?? row.pre;
        const cog = scores.cognitive_load ?? row.cog;
        const vis = scores.visual_unobtrusiveness ?? row.vis;
        const exp = scores.expressiveness ?? row.exp;
        return { ...row, eff, pre, cog, vis, exp, tot: eff + pre + cog + vis + exp };
      });
      const newExplanations = sys.explanations.map(ex => {
        const match = updated.find((u: any) => u.name === ex.name);
        return match ? { ...ex, text: match.explanation } : ex;
      });
      savedTable = newTable;
      savedExplanations = newExplanations;
      return { ...sys, table: newTable, explanations: newExplanations };
    }));
    setReEvalResults(prev => { const n = { ...prev }; delete n[sysName]; return n; });
    await saveSnapshot(sysName, 're-evaluate', 'Re-evaluated scores', savedTable, savedExplanations);
    showToast(`Applied updated scores for ${sysName}`);
  };

  const triggerOptimize = async (sysName: string) => {
    const sysEval = evals.find(e => e.name === sysName);
    if (!sysEval) return;
    setOptimizeLoading(sysName);

    try {
      const res = await fetch('/api/eval-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'optimize',
          system: sysName,
          variants: sysEval.table,
          explanations: sysEval.explanations,
          dimensions: Object.values(DIM_FULL),
          dimDescriptions: DIM_DESC,
          problem: sysEval.problem,
          feedback: feedbackLog,
        }),
      });
      const data = await res.json();
      if (data.optimized) {
        setOptimizeResults(prev => ({ ...prev, [sysName]: data.optimized }));
        showToast(`Optimization proposals ready for ${sysName}`);
      } else {
        showToast(`Error: ${data.error || 'Unknown error'}`);
      }
    } catch (e: any) {
      showToast(`Error: ${e.message}`);
    } finally {
      setOptimizeLoading(null);
    }
  };

  const generateAndApply = async (sysName: string, opt: any) => {
    const sysEval = evals.find(e => e.name === sysName);
    if (!sysEval) return;
    const existing = sysEval.table.find(r => r.name === opt.name);
    if (!existing) return;

    const version = getVariantVersion(sysEval.table, opt.name);
    const newName = `${opt.name} (v${version})`;
    setGenerating(newName);

    try {
      const res = await fetch('/api/eval-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate',
          system: sysName,
          variant: opt.name,
          improvement: opt.improvement,
          mechanism: opt.mechanism,
          targetDimensions: opt.targetDimensions,
          predictedScores: opt.predictedScores,
          iteration: version,
          backLink: '/claude/evaluation',
        }),
      });
      const data = await res.json();
      if (data.route) {
        setGeneratedRoutes(prev => ({ ...prev, [newName]: data.route }));
      }
    } catch (e: any) {
      showToast(`Generation error: ${e.message}`);
    }

    const eff = opt.predictedScores?.efficiency ?? existing.eff;
    const pre = opt.predictedScores?.precision ?? existing.pre;
    const cog = opt.predictedScores?.cognitive_load ?? existing.cog;
    const vis = opt.predictedScores?.visual_unobtrusiveness ?? existing.vis;
    const exp = opt.predictedScores?.expressiveness ?? existing.exp;
    const newVariant: Variant = {
      name: newName, eff, pre, cog, vis, exp,
      tot: eff + pre + cog + vis + exp, bold: true,
    };
    const newExplanation = { name: newName, text: `${opt.improvement} ${opt.mechanism}` };
    let savedTable: Variant[] = [];
    let savedExplanations: { name: string; text: string }[] = [];
    setEvals(prev => prev.map(sys => {
      if (sys.name !== sysName) return sys;
      savedTable = [...sys.table, newVariant];
      savedExplanations = [...sys.explanations, newExplanation];
      return { ...sys, table: savedTable, explanations: savedExplanations };
    }));
    await saveSnapshot(sysName, 'generate-apply', `Generated ${newName}`, savedTable, savedExplanations);
    setGenerating(null);
    showToast(`Generated & applied: ${newName}`);
  };

  const generateAllOptimizations = async (sysName: string) => {
    const opts = optimizeResults[sysName];
    if (!opts) return;
    for (const opt of opts) {
      await generateAndApply(sysName, opt);
    }
    setOptimizeResults(prev => { const n = { ...prev }; delete n[sysName]; return n; });
  };

  const getVariantVersion = (table: Variant[], baseName: string) => {
    let v = 2;
    while (table.some(r => r.name === `${baseName} (v${v})`)) v++;
    return v;
  };

  const systemFeedbackCount = (sysName: string) =>
    feedbackLog.filter(fb => fb.system === sysName).length;

  const iterationCount = (sysName: string) => {
    const sys = evals.find(e => e.name === sysName);
    if (!sys) return 0;
    return sys.table.filter(r => /\(v\d+\)$/.test(r.name)).length;
  };

  const variantIterations = (sysName: string, variantName: string) => {
    const sysSnaps = snapshots[sysName] || [];
    if (sysSnaps.length <= 1) return { scoreChanges: 0, feedbackCount: 0, generations: 0 };

    let scoreChanges = 0;
    for (let i = 1; i < sysSnaps.length; i++) {
      const prev = sysSnaps[i - 1].table.find((r: any) => r.name === variantName);
      const curr = sysSnaps[i].table.find((r: any) => r.name === variantName);
      if (prev && curr) {
        const changed = DIM_KEYS.some(k => prev[k] !== curr[k]);
        if (changed) scoreChanges++;
      }
    }

    const feedbackCount = feedbackLog.filter(fb => fb.system === sysName && fb.variant === variantName).length;

    let generations = 0;
    const baseMatch = variantName.match(/^(.+?)(?:\s*\(v\d+\))?$/);
    const baseName = baseMatch ? baseMatch[1] : variantName;
    const sys = evals.find(e => e.name === sysName);
    if (sys) {
      generations = sys.table.filter(r => r.name !== baseName && r.name.startsWith(baseName + ' (v')).length;
    }

    return { scoreChanges, feedbackCount, generations };
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12">
          <Link href="/claude" className="text-violet-600 hover:underline font-bold mb-4 inline-block">← Back to Claude Prototypes</Link>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Claude Evaluation: Rubric & Rankings</h1>
          <p className="text-xl text-gray-600 mb-4">Detailed analysis of each re-vibed system and its design decision variants.</p>
          <p className="text-sm text-gray-500 mb-8">
            <strong>Evaluation loop:</strong> Review scores → Give feedback (click cells) → Re-evaluate → Optimize → Generate new interfaces → Test & evaluate → Repeat
          </p>

          <div className="flex gap-3 mb-6">
            <Link href="/claude/evaluation/synthetic-tlx" className="inline-block bg-violet-600 text-white font-bold px-6 py-3 rounded-full hover:bg-violet-700 transition-colors shadow-md text-sm">
              View Synthetic TLX Workload Analysis (TaleBrush) →
            </Link>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold mb-4">Evaluation Rubric (Scored 1-5, higher is better)</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li><strong>Efficiency (EFF):</strong> {DIM_DESC.efficiency}</li>
              <li><strong>Precision (PRE):</strong> {DIM_DESC.precision}</li>
              <li><strong>Cognitive Load (COG):</strong> {DIM_DESC.cognitive_load}</li>
              <li><strong>Visual Unobtrusiveness (VIS):</strong> {DIM_DESC.visual_unobtrusiveness}</li>
              <li><strong>Expressiveness (EXP):</strong> {DIM_DESC.expressiveness}</li>
            </ul>
          </div>
        </header>

        {/* Feedback panel */}
        {activeCell && (
          <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4" onClick={() => setActiveCell(null)}>
            <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-gray-900 mb-1">Score Feedback</h3>
              <p className="text-sm text-gray-500 mb-4">
                {activeCell.sys} → {activeCell.variant} → <strong>{DIM_LABELS[DIM_KEYS.indexOf(activeCell.dim as any)]}</strong>
              </p>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Your score (1-5)</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button key={n} onClick={() => setFeedbackScore(n)}
                      className={`w-10 h-10 rounded-lg font-bold text-lg transition-all ${feedbackScore === n ? 'bg-violet-600 text-white scale-110 shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Why do you disagree?</label>
                <textarea value={feedbackReason} onChange={e => setFeedbackReason(e.target.value)}
                  className="w-full border rounded-lg p-3 text-sm h-24 focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                  placeholder="e.g. The agent underestimates precision because..." />
              </div>

              <div className="flex gap-2">
                <button onClick={submitFeedback}
                  disabled={!feedbackReason.trim()}
                  className="flex-1 bg-violet-600 text-white font-bold py-2 rounded-lg hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                  Submit Feedback
                </button>
                <button onClick={() => setActiveCell(null)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast */}
        {toast && (
          <div className="fixed bottom-6 right-6 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-lg z-50 text-sm animate-fade-in">
            {toast}
          </div>
        )}

        <div className="space-y-12">
          {evals.map(sys => {
            const c = colorClasses(sys.color);
            const fbCount = systemFeedbackCount(sys.name);
            const iters = iterationCount(sys.name);
            const hasReEval = !!reEvalResults[sys.name];
            const hasOptimize = !!optimizeResults[sys.name];
            const isLoading = reEvalLoading === sys.name;
            const isOptimizing = optimizeLoading === sys.name;
            const sysSnaps = snapshots[sys.name] || [];
            const currentVersionIdx = viewingVersion[sys.name] ?? (sysSnaps.length - 1);
            const isViewingHistory = sysSnaps.length > 1 && currentVersionIdx < sysSnaps.length - 1;
            const displayTable: Variant[] = isViewingHistory ? sysSnaps[currentVersionIdx]?.table || sys.table : sys.table;
            const displayExplanations: { name: string; text: string }[] = isViewingHistory ? sysSnaps[currentVersionIdx]?.explanations || sys.explanations : sys.explanations;

            return (
              <div key={sys.name} className="bg-white rounded-xl shadow-md border overflow-hidden">
                <div className={`p-6 text-white ${c.bg}`}>
                  <h2 className="text-3xl font-bold">{sys.name}</h2>
                  <p className="opacity-90 mt-1 text-sm">Paper: {sys.paper}</p>
                  <p className="opacity-90 mt-2"><strong>The Problem:</strong> {sys.problem}</p>
                </div>

                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-800">Variant Rankings</h3>
                    <div className="flex items-center gap-3">
                      {iters > 0 && (
                        <span className="text-xs bg-emerald-100 text-emerald-700 font-bold px-2 py-1 rounded-full">
                          {iters} iteration{iters !== 1 ? 's' : ''}
                        </span>
                      )}
                      {fbCount > 0 && (
                        <span className="text-sm text-violet-600 font-medium">
                          {fbCount} correction{fbCount !== 1 ? 's' : ''}
                        </span>
                      )}
                      {hasReEval && (
                        <button onClick={() => applyReEval(sys.name)}
                          className="bg-green-600 text-white text-sm font-bold px-4 py-2 rounded-lg hover:bg-green-700 transition-colors shadow-sm">
                          Apply Updated Scores
                        </button>
                      )}
                      <button onClick={() => triggerReEval(sys.name)}
                        disabled={isLoading || fbCount === 0}
                        title={fbCount === 0 ? 'Click on score cells to provide feedback first' : `Re-evaluate with ${fbCount} correction(s)`}
                        className="bg-violet-600 text-white text-sm font-bold px-4 py-2 rounded-lg hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm flex items-center gap-2">
                        {isLoading && <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                        {isLoading ? 'Re-evaluating...' : 'Re-evaluate with Claude'}
                      </button>
                      <button onClick={() => triggerOptimize(sys.name)}
                        disabled={isOptimizing}
                        title="Ask Claude to propose design improvements that optimize for higher scores"
                        className="bg-emerald-600 text-white text-sm font-bold px-4 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-60 transition-colors shadow-sm flex items-center gap-2">
                        {isOptimizing && <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                        {isOptimizing ? 'Optimizing...' : 'Optimize Variants'}
                      </button>
                    </div>
                  </div>

                  {/* Version slider */}
                  {sysSnaps.length > 1 && (
                    <div className="mb-4 p-4 bg-gray-50 rounded-lg border">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-bold text-gray-700">Score Evolution</span>
                        <span className="text-xs text-gray-500">
                          Version {currentVersionIdx + 1} of {sysSnaps.length}
                          {isViewingHistory && (
                            <button onClick={() => setViewingVersion(prev => ({ ...prev, [sys.name]: sysSnaps.length - 1 }))}
                              className="ml-2 text-violet-600 hover:text-violet-800 font-bold">
                              Jump to latest →
                            </button>
                          )}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={sysSnaps.length - 1}
                        value={currentVersionIdx}
                        onChange={e => {
                          const idx = parseInt(e.target.value);
                          setViewingVersion(prev => ({ ...prev, [sys.name]: idx }));
                          if (idx === sysSnaps.length - 1) {
                            setEvals(prev => prev.map(s => s.name !== sys.name ? s : { ...s, table: sysSnaps[idx].table, explanations: sysSnaps[idx].explanations }));
                          }
                        }}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600"
                      />
                      <div className="flex justify-between mt-2">
                        {sysSnaps.map((snap: any, i: number) => (
                          <button
                            key={i}
                            onClick={() => setViewingVersion(prev => ({ ...prev, [sys.name]: i }))}
                            className={`text-xs px-1 py-0.5 rounded transition-all ${
                              i === currentVersionIdx
                                ? 'bg-violet-600 text-white font-bold'
                                : 'text-gray-500 hover:text-gray-800'
                            }`}
                            title={`${snap.label} — ${new Date(snap.timestamp).toLocaleString()}`}
                          >
                            v{snap.version}
                          </button>
                        ))}
                      </div>
                      {sysSnaps[currentVersionIdx] && (
                        <div className="mt-2 text-xs text-gray-600">
                          <span className={`inline-block px-2 py-0.5 rounded-full font-medium mr-2 ${
                            sysSnaps[currentVersionIdx].trigger === 'initial' ? 'bg-gray-200 text-gray-700' :
                            sysSnaps[currentVersionIdx].trigger === 're-evaluate' ? 'bg-violet-100 text-violet-700' :
                            'bg-emerald-100 text-emerald-700'
                          }`}>
                            {sysSnaps[currentVersionIdx].trigger}
                          </span>
                          {sysSnaps[currentVersionIdx].label} — {new Date(sysSnaps[currentVersionIdx].timestamp).toLocaleString()}
                        </div>
                      )}
                      {isViewingHistory && (
                        <div className="mt-2 text-xs text-amber-600 font-medium">
                          Viewing historical version. Interactions use the latest scores.
                        </div>
                      )}
                    </div>
                  )}

                  <div className="overflow-x-auto mb-6 border rounded-lg">
                    <table className="w-full text-left">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="p-3">Variation</th>
                          {DIM_LABELS.map(l => <th key={l} className="p-3 text-center">{l}</th>)}
                          <th className="p-3 text-center bg-gray-200">Total</th>
                          <th className="p-3 text-center text-xs text-gray-500">Iterations</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {displayTable.map(row => (
                          <tr key={row.name} className={`hover:bg-gray-50 ${row.bold ? `font-bold ${c.row}` : ''}`}>
                            <td className="p-3">
                              {row.name}
                              {generatedRoutes[row.name] && (
                                <a href={generatedRoutes[row.name]} target="_blank" rel="noopener noreferrer"
                                  className="ml-2 inline-block text-xs bg-violet-100 text-violet-700 font-bold px-2 py-0.5 rounded-full hover:bg-violet-200 transition-colors">
                                  View →
                                </a>
                              )}
                              {generating === row.name && (
                                <span className="ml-2 inline-flex items-center gap-1 text-xs text-amber-600">
                                  <span className="inline-block w-3 h-3 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                                  generating...
                                </span>
                              )}
                            </td>
                            {DIM_KEYS.map((dim) => {
                              const score = row[dim];
                              const hasFb = hasFeedback(sys.name, row.name, DIM_FULL[dim]);
                              const isActive = activeCell?.sys === sys.name && activeCell?.variant === row.name && activeCell?.dim === dim;
                              return (
                                <td key={dim} className="p-3 text-center">
                                  <button
                                    onClick={() => {
                                      setActiveCell({ sys: sys.name, variant: row.name, dim });
                                      setFeedbackScore(score);
                                      setFeedbackReason('');
                                    }}
                                    className={`relative inline-flex items-center justify-center w-9 h-9 rounded-lg transition-all text-sm font-semibold
                                      ${isActive ? 'ring-2 ring-violet-500 bg-violet-50' : 'hover:bg-violet-50 hover:ring-1 hover:ring-violet-300'}
                                      ${hasFb ? 'ring-2 ring-amber-400' : ''}`}
                                    title={hasFb ? 'Has feedback — click to add more' : 'Click to give feedback on this score'}>
                                    {score}
                                    {hasFb && <span className="absolute -top-1 -right-1 w-2 h-2 bg-amber-400 rounded-full" />}
                                  </button>
                                </td>
                              );
                            })}
                            <td className="p-3 text-center bg-gray-100">{row.tot}</td>
                            {(() => {
                              const vi = variantIterations(sys.name, row.name);
                              const total = vi.scoreChanges + vi.feedbackCount + vi.generations;
                              return (
                                <td className="p-3 text-center">
                                  {total > 0 ? (
                                    <div className="flex flex-col items-center gap-0.5">
                                      <span className="text-sm font-bold text-gray-800">{total}</span>
                                      <div className="flex gap-1">
                                        {vi.scoreChanges > 0 && (
                                          <span className="text-[10px] bg-violet-100 text-violet-700 px-1 rounded" title={`${vi.scoreChanges} score change${vi.scoreChanges !== 1 ? 's' : ''}`}>
                                            {vi.scoreChanges}S
                                          </span>
                                        )}
                                        {vi.feedbackCount > 0 && (
                                          <span className="text-[10px] bg-amber-100 text-amber-700 px-1 rounded" title={`${vi.feedbackCount} feedback correction${vi.feedbackCount !== 1 ? 's' : ''}`}>
                                            {vi.feedbackCount}F
                                          </span>
                                        )}
                                        {vi.generations > 0 && (
                                          <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1 rounded" title={`${vi.generations} generated version${vi.generations !== 1 ? 's' : ''}`}>
                                            {vi.generations}G
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  ) : (
                                    <span className="text-xs text-gray-300">—</span>
                                  )}
                                </td>
                              );
                            })()}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Re-eval diff */}
                  {hasReEval && (
                    <div className="mb-6 border border-violet-200 rounded-lg bg-violet-50 p-4">
                      <h4 className="font-bold text-violet-800 mb-3">Proposed Changes (Claude re-evaluation)</h4>
                      <div className="space-y-3">
                        {reEvalResults[sys.name].map((u: any) => {
                          const old = sys.table.find(r => r.name === u.name);
                          if (!old) return null;
                          const changed = DIM_KEYS.some(k => {
                            const fullK = DIM_FULL[k];
                            return u.scores[fullK] !== undefined && u.scores[fullK] !== old[k];
                          });
                          return (
                            <div key={u.name} className={`text-sm ${changed ? '' : 'opacity-60'}`}>
                              <span className="font-bold">{u.name}:</span>{' '}
                              {changed ? (
                                <span>
                                  {DIM_KEYS.map((k, i) => {
                                    const fullK = DIM_FULL[k];
                                    const oldVal = old[k];
                                    const newVal = u.scores[fullK] ?? oldVal;
                                    if (newVal === oldVal) return null;
                                    return (
                                      <span key={k} className="inline-block mr-3">
                                        <span className="text-gray-500">{DIM_LABELS[i]}</span>{' '}
                                        <span className="line-through text-red-500">{oldVal}</span>{' '}
                                        <span className="text-green-700 font-bold">{newVal}</span>
                                      </span>
                                    );
                                  })}
                                </span>
                              ) : <span className="text-gray-500">No change</span>}
                              {u.changes && u.changes !== 'No change' && (
                                <span className="text-gray-600 ml-2">— {u.changes}</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Optimization proposals */}
                  {hasOptimize && (
                    <div className="mb-6 border border-emerald-200 rounded-lg bg-emerald-50 p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-bold text-emerald-800 text-lg">Optimization Proposals</h4>
                        <div className="flex items-center gap-2">
                          <button onClick={() => generateAllOptimizations(sys.name)}
                            disabled={!!generating}
                            className="bg-emerald-600 text-white text-sm font-bold px-4 py-1.5 rounded-lg hover:bg-emerald-700 disabled:opacity-60 transition-colors shadow-sm flex items-center gap-2">
                            {generating && <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                            Generate All Interfaces
                          </button>
                          <button onClick={() => setOptimizeResults(prev => { const n = { ...prev }; delete n[sys.name]; return n; })}
                            className="text-sm text-emerald-600 hover:text-emerald-800 px-2 py-1.5">Dismiss</button>
                        </div>
                      </div>
                      <p className="text-xs text-emerald-700 mb-4">Each improvement generates a working interface and adds it as a new variant. View the generated interface, test it, give feedback, and optimize again.</p>
                      <div className="space-y-5">
                        {optimizeResults[sys.name].map((opt: any) => {
                          const old = sys.table.find(r => r.name === opt.name);
                          const delta = old ? opt.predictedTotal - old.tot : 0;
                          return (
                            <div key={opt.name} className="bg-white rounded-lg p-4 border border-emerald-200">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-bold text-gray-900">{opt.name}</span>
                                <div className="flex items-center gap-2">
                                  <span className={`text-sm font-bold px-2 py-0.5 rounded ${delta > 0 ? 'bg-green-100 text-green-700' : delta === 0 ? 'bg-gray-100 text-gray-600' : 'bg-red-100 text-red-700'}`}>
                                    {old?.tot ?? '?'} → {opt.predictedTotal} ({delta > 0 ? '+' : ''}{delta})
                                  </span>
                                  <button onClick={() => { generateAndApply(sys.name, opt); setOptimizeResults(prev => { const n = { ...prev, [sys.name]: prev[sys.name].filter((o: any) => o.name !== opt.name) }; if (n[sys.name].length === 0) delete n[sys.name]; return n; }); }}
                                    disabled={!!generating}
                                    className="bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded hover:bg-emerald-700 disabled:opacity-60 transition-colors flex items-center gap-1">
                                    {generating ? <><span className="inline-block w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating...</> : 'Generate & Apply'}
                                  </button>
                                </div>
                              </div>
                              <p className="text-sm text-gray-800 mb-2"><strong>Improvement:</strong> {opt.improvement}</p>
                              <p className="text-sm text-gray-700 mb-2"><strong>Mechanism:</strong> {opt.mechanism}</p>
                              <div className="flex items-center gap-4 mb-2 text-xs">
                                <span className="text-emerald-700 font-medium">Targets: {(opt.targetDimensions || []).join(', ')}</span>
                                <span className="text-gray-500">|</span>
                                <span className="text-gray-600">Tradeoff: {opt.tradeoff}</span>
                              </div>
                              <div className="flex gap-3 text-xs">
                                {DIM_KEYS.map((k, i) => {
                                  const fullK = DIM_FULL[k];
                                  const oldVal = old ? old[k] : 0;
                                  const newVal = opt.predictedScores?.[fullK] ?? oldVal;
                                  const changed = newVal !== oldVal;
                                  return (
                                    <span key={k} className={changed ? 'font-bold' : 'text-gray-400'}>
                                      {DIM_LABELS[i]}: {changed ? (
                                        <><span className="line-through text-red-400">{oldVal}</span> <span className="text-green-700">{newVal}</span></>
                                      ) : oldVal}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <h3 className="text-lg font-bold text-gray-800 mb-3">Design Decision Analysis</h3>
                  <ul className="space-y-3 mb-8">
                    {displayExplanations.map(exp => (
                      <li key={exp.name} className="text-gray-700">
                        <span className="font-bold text-gray-900">{exp.name}:</span> {exp.text}
                      </li>
                    ))}
                  </ul>

                  <div className={`p-6 rounded-lg border ${c.light}`}>
                    <h3 className={`text-lg font-bold mb-2 uppercase tracking-wide ${c.text}`}>
                      Holistic Best Decision
                    </h3>
                    <p className="text-2xl font-bold text-gray-900 mb-2">{sys.best}</p>
                    <p className="text-gray-700">{sys.bestDesc}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
