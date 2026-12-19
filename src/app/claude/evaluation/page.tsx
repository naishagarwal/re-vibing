/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import Link from 'next/link';
import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

// --- Types ---

type Dimension = { key: string; label: string; description: string };

type Variant = {
  name: string;
  scores: Record<string, number>;
  total: number;
  bold?: boolean;
  generatedRoute?: string;
};

type SystemEval = {
  id: string;
  name: string;
  color: string;
  paper: string;
  problem: string;
  description?: string;
  dimensions: Dimension[];
  designDecisions?: { name: string; description: string }[];
  table: Variant[];
  explanations: { name: string; text: string }[];
  best: string;
  bestDesc: string;
  originalRoute?: string;
  isStudy?: boolean;
};

type FeedbackEntry = {
  system: string; variant: string; dimension: string;
  agentScore: number; humanScore: number; reason: string;
  timestamp: string;
};

// --- Built-in systems ---

const BUILTIN_DIMS: Dimension[] = [
  { key: 'efficiency', label: 'EFF', description: 'Speed of interaction and reduction of physical motor steps to accomplish the task.' },
  { key: 'precision', label: 'PRE', description: 'Granularity of control and ability to specify exact outcomes without accidental errors.' },
  { key: 'cognitive_load', label: 'COG', description: 'Ease of understanding; how little mental effort is required to use the system effectively.' },
  { key: 'visual_unobtrusiveness', label: 'VIS', description: 'Minimization of screen clutter, visual distraction, and content occlusion.' },
  { key: 'expressiveness', label: 'EXP', description: 'Richness and range of intentions the user can communicate through the interface.' },
];

function mkV(name: string, scores: number[], bold?: boolean): Variant {
  const keys = BUILTIN_DIMS.map(d => d.key);
  const s: Record<string, number> = {};
  keys.forEach((k, i) => { s[k] = scores[i]; });
  return { name, scores: s, total: scores.reduce((a, b) => a + b, 0), bold };
}

const INITIAL_EVALS: SystemEval[] = [
  {
    id: 'talebrush', name: 'TaleBrush', color: 'green', paper: 'Chung et al., CHI 2022',
    problem: 'Guiding AI story generation is hard: existing tools use simple turn-taking or text prompts that lack expressive, fine-grained control over narrative arcs.',
    dimensions: BUILTIN_DIMS,
    table: [
      mkV('Original (Fortune Sketching)', [4, 3, 3, 4, 5], true),
      mkV('Emotion Palette', [3, 5, 2, 3, 3]),
      mkV('Story Beat Cards', [5, 2, 5, 4, 4], true),
      mkV('Conversational Arc', [5, 2, 5, 5, 3], true),
    ],
    explanations: [
      { name: 'Original (Fortune Sketching)', text: 'The line sketching interaction directly maps spatial intuition to narrative structure. Drawing speed encodes variance tolerance. The visual canvas doubles as both input and output, minimizing context switching. However, it requires a degree of drawing skill and comfort with abstract 2D representations.' },
      { name: 'Emotion Palette', text: 'Provides the most precise, multi-dimensional emotional control (Joy, Tension, Sadness, Mystery independently per beat). But setting 20 slider values for a 5-sentence story is tedious (Low EFF) and the cognitive overhead of reasoning about 4 dimensions simultaneously is high (Low COG).' },
      { name: 'Story Beat Cards', text: 'Blazingly fast: click 4-6 cards and generate. Narrative archetypes (Crisis, Triumph, Betrayal) are universally understood, requiring zero abstract thinking. But the fixed card vocabulary limits precision (Low PRE).' },
      { name: 'Conversational Arc', text: 'The most natural input: "start happy, face a crisis, then triumph." Zero learning curve, works in any language. But the AI must interpret ambiguous language, so you lose direct spatial control (Low PRE).' },
    ],
    best: 'Story Beat Cards & Conversational Arc (tied)',
    bestDesc: 'For rapid story prototyping, Story Beat Cards wins on pure speed and learnability. Conversational Arc ties by being the most accessible and natural input method.',
  },
  {
    id: 'bubblecursor', name: 'BubbleCursor', color: 'red', paper: 'Grossman & Balakrishnan, CHI 2005',
    problem: "Fitts's Law dictates that small, distant targets are slow to select. How can we improve target acquisition without changing the targets themselves?",
    dimensions: BUILTIN_DIMS,
    table: [
      mkV('Original (Dynamic Bubble)', [5, 5, 3, 2, 4], true),
      mkV('Gravity Wells', [5, 4, 5, 5, 5], true),
      mkV('Directional Cone', [4, 4, 3, 3, 3]),
      mkV('Proximity Glow', [3, 3, 4, 2, 4]),
    ],
    explanations: [
      { name: 'Original (Dynamic Bubble)', text: 'A circular cursor dynamically resizes based on Voronoi-like space partitioning. Mathematically optimal but visually distracting (Low VIS).' },
      { name: 'Gravity Wells', text: 'Nearby targets are magnetically pulled toward the cursor. Visually invisible and cognitively effortless (Max VIS, Max COG).' },
      { name: 'Directional Cone', text: 'A 60° cone extends in the direction of cursor movement. Requires motion to activate and adds moderate visual clutter.' },
      { name: 'Proximity Glow', text: 'Targets grow and glow based on proximity. Provides natural feedback but no motor benefit.' },
    ],
    best: 'Gravity Wells',
    bestDesc: 'Gravity Wells achieves the core insight through the inverse mechanism: moving targets rather than moving the cursor boundary.',
  },
  {
    id: 'videodiff', name: 'VideoDiff', color: 'blue', paper: 'Huh et al., CHI 2025',
    problem: 'Video editing is time-consuming and subjective. AI can generate edit suggestions, but comparing multiple alternatives is cognitively expensive.',
    dimensions: BUILTIN_DIMS,
    table: [
      mkV('Original (Staged Pipeline)', [3, 4, 3, 4, 5], true),
      mkV('Storyboard Grid', [4, 3, 4, 5, 3]),
      mkV('Diff Heatmap', [5, 2, 5, 3, 2]),
      mkV('Conversational Refinement', [3, 5, 4, 4, 5], true),
    ],
    explanations: [
      { name: 'Original (Staged Pipeline)', text: 'Source-anchored sections, dual timeline + transcript views. The staged pipeline keeps each decision type isolated but requires scrolling (Low EFF).' },
      { name: 'Storyboard Grid', text: 'Spatial card grid leveraging spatial memory for quick pattern recognition (High VIS, High COG). But loses temporal ordering.' },
      { name: 'Diff Heatmap', text: 'Sections x alternatives matrix with color-coded cells. Fastest comparison but minimal detail (Low PRE, Low EXP).' },
      { name: 'Conversational Refinement', text: 'Iterative dialogue for editing. Most precise and expressive but loses multi-alternative comparison (Low EFF).' },
    ],
    best: 'Conversational Refinement',
    bestDesc: 'Turns the editing process into a natural dialogue that matches how creators actually think.',
  },
];

// --- Helpers ---

const COLOR_CLASSES: Record<string, { bg: string; light: string; text: string; row: string }> = {
  green: { bg: 'bg-green-600', light: 'bg-green-50 border-green-200', text: 'text-green-800', row: 'bg-green-50 text-green-900' },
  blue: { bg: 'bg-indigo-600', light: 'bg-indigo-50 border-indigo-200', text: 'text-indigo-800', row: 'bg-indigo-50 text-indigo-900' },
  red: { bg: 'bg-red-600', light: 'bg-red-50 border-red-200', text: 'text-red-800', row: 'bg-red-50 text-red-900' },
  purple: { bg: 'bg-purple-600', light: 'bg-purple-50 border-purple-200', text: 'text-purple-800', row: 'bg-purple-50 text-purple-900' },
  orange: { bg: 'bg-orange-600', light: 'bg-orange-50 border-orange-200', text: 'text-orange-800', row: 'bg-orange-50 text-orange-900' },
  teal: { bg: 'bg-teal-600', light: 'bg-teal-50 border-teal-200', text: 'text-teal-800', row: 'bg-teal-50 text-teal-900' },
};

function colorClasses(color: string) {
  return COLOR_CLASSES[color] || COLOR_CLASSES.red;
}

function studyToSystemEval(study: any): SystemEval {
  return {
    id: study.id,
    name: study.name,
    color: study.color,
    paper: study.paper,
    problem: study.problem,
    description: study.description,
    dimensions: study.dimensions,
    designDecisions: study.designDecisions,
    table: study.variants.map((v: any) => ({
      name: v.name,
      scores: v.scores,
      total: v.total,
      bold: v.bold,
      generatedRoute: v.generatedRoute,
    })),
    explanations: study.explanations,
    best: study.best,
    bestDesc: study.bestDesc,
    originalRoute: study.originalRoute,
    isStudy: true,
  };
}

// --- Main component ---

function EvaluationContent() {
  const searchParams = useSearchParams();
  const studyId = searchParams.get('study');

  const [evals, setEvals] = useState<SystemEval[]>([]);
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
  const [loaded, setLoaded] = useState(false);
  const [editingExplanation, setEditingExplanation] = useState<{ sys: string; variant: string } | null>(null);
  const [editText, setEditText] = useState('');
  const [addingVariant, setAddingVariant] = useState<string | null>(null);
  const [newVariantName, setNewVariantName] = useState('');
  const [newVariantReasoning, setNewVariantReasoning] = useState('');
  const [resetting, setResetting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [editingScores, setEditingScores] = useState<string | null>(null);
  const [pendingScores, setPendingScores] = useState<Record<string, Record<string, number>>>({});

  useEffect(() => {
    const loadData = async () => {
      let systems: SystemEval[] = [];

      if (studyId) {
        const studyRes = await fetch(`/api/study?id=${studyId}`);
        const studyData = await studyRes.json();
        if (studyData.study) {
          systems = [studyToSystemEval(studyData.study)];
        }
      } else {
        systems = INITIAL_EVALS;
      }

      setEvals(systems);

      const fbRes = await fetch('/api/eval-feedback');
      const fbData = await fbRes.json();
      setFeedbackLog(fbData.feedback || []);

      const snaps = fbData.snapshots || {};
      setSnapshots(snaps);

      setEvals(prev => prev.map(sys => {
        const sysSnaps = snaps[sys.name];
        if (sysSnaps && sysSnaps.length > 0) {
          const latest = sysSnaps[sysSnaps.length - 1];
          setViewingVersion(v => ({ ...v, [sys.name]: sysSnaps.length - 1 }));
          // Merge any variants from the study that aren't in the snapshot
          const snapNames = new Set(latest.table.map((r: Variant) => r.name));
          const missingVariants = sys.table.filter(r => !snapNames.has(r.name));
          const missingExplanations = sys.explanations.filter(e => !snapNames.has(e.name));
          const mergedTable = [...latest.table, ...missingVariants];
          const mergedExplanations = [...latest.explanations, ...missingExplanations];
          return { ...sys, table: mergedTable, explanations: mergedExplanations };
        }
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

      setLoaded(true);
    };

    loadData();
  }, [studyId]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }, []);

  const syncStudyRecord = async (sysName: string, table: Variant[], explanations: { name: string; text: string }[]) => {
    if (!studyId) return;
    const sysEval = evals.find(e => e.name === sysName);
    if (!sysEval?.isStudy) return;
    await fetch('/api/study', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update-variants',
        id: studyId,
        variants: table,
        explanations,
        best: sysEval.best,
        bestDesc: sysEval.bestDesc,
      }),
    });
  };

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
    await syncStudyRecord(sysName, table, explanations);
  };

  const exportStudyData = async (sysName: string) => {
    if (!studyId) return;
    try {
      const res = await fetch(`/api/study?id=${studyId}&export=true`);
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `study-${studyId}-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Exported study data for ${sysName}`);
    } catch (e: any) {
      showToast(`Export error: ${e.message}`);
    }
  };

  const hasFeedback = (sys: string, variant: string, dim: string) =>
    feedbackLog.some(fb => fb.system === sys && fb.variant === variant && fb.dimension === dim);

  const submitFeedback = async () => {
    if (!activeCell || !feedbackReason.trim()) return;
    const sysEval = evals.find(e => e.name === activeCell.sys);
    const v = sysEval?.table.find(r => r.name === activeCell.variant);
    if (!v) return;

    const agentScore = v.scores[activeCell.dim] || 0;

    const res = await fetch('/api/eval-feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'feedback',
        system: activeCell.sys,
        variant: activeCell.variant,
        dimension: activeCell.dim,
        agentScore,
        humanScore: feedbackScore,
        reason: feedbackReason,
      }),
    });

    if (res.ok) {
      setFeedbackLog(prev => [...prev, {
        system: activeCell.sys, variant: activeCell.variant,
        dimension: activeCell.dim, agentScore,
        humanScore: feedbackScore, reason: feedbackReason,
        timestamp: new Date().toISOString(),
      }]);
      const dimLabel = sysEval?.dimensions.find(d => d.key === activeCell.dim)?.label || activeCell.dim;
      showToast(`Feedback saved: ${activeCell.variant} ${dimLabel} ${agentScore}→${feedbackScore}`);
      setActiveCell(null);
      setFeedbackReason('');
    }
  };

  const triggerReEval = async (sysName: string) => {
    const sysEval = evals.find(e => e.name === sysName);
    if (!sysEval) return;
    setReEvalLoading(sysName);

    const dimDescriptions: Record<string, string> = {};
    sysEval.dimensions.forEach(d => { dimDescriptions[d.key] = d.description; });

    try {
      const res = await fetch('/api/eval-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 're-evaluate',
          system: sysName,
          variants: sysEval.table,
          explanations: sysEval.explanations,
          dimensions: sysEval.dimensions.map(d => d.key),
          dimDescriptions,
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
    const sysEval = evals.find(e => e.name === sysName);
    if (!sysEval) return;

    let savedTable: Variant[] = [];
    let savedExplanations: { name: string; text: string }[] = [];
    setEvals(prev => prev.map(sys => {
      if (sys.name !== sysName) return sys;
      const newTable = sys.table.map(row => {
        const match = updated.find((u: any) => u.name === row.name);
        if (!match) return row;
        const newScores: Record<string, number> = { ...row.scores };
        sys.dimensions.forEach(d => {
          if (match.scores[d.key] !== undefined) newScores[d.key] = match.scores[d.key];
        });
        const total = Object.values(newScores).reduce((a, b) => a + b, 0);
        return { ...row, scores: newScores, total };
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

    const dimDescriptions: Record<string, string> = {};
    sysEval.dimensions.forEach(d => { dimDescriptions[d.key] = d.description; });

    const nonOriginalVariants = sysEval.table.filter(v => !v.name.includes('(Original)'));
    const nonOriginalExplanations = sysEval.explanations.filter(e => !e.name.includes('(Original)'));

    try {
      const res = await fetch('/api/eval-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'optimize',
          system: sysName,
          variants: nonOriginalVariants,
          explanations: nonOriginalExplanations,
          dimensions: sysEval.dimensions.map(d => d.key),
          dimDescriptions,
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

  const getVariantVersion = (table: Variant[], baseName: string) => {
    let v = 2;
    while (table.some(r => r.name === `${baseName} (v${v})`)) v++;
    return v;
  };

  const generateAndApply = async (sysName: string, opt: any) => {
    const sysEval = evals.find(e => e.name === sysName);
    if (!sysEval) return;
    const existing = sysEval.table.find(r => r.name === opt.name);
    if (!existing) return;

    const version = getVariantVersion(sysEval.table, opt.name);
    const newName = `${opt.name} (v${version})`;
    setGenerating(newName);

    // Add the new variant row immediately so the user sees it with a spinner
    const newScores: Record<string, number> = {};
    sysEval.dimensions.forEach(d => {
      newScores[d.key] = opt.predictedScores?.[d.key] ?? existing.scores[d.key] ?? 0;
    });
    const newVariant: Variant = {
      name: newName, scores: newScores,
      total: Object.values(newScores).reduce((a, b) => a + b, 0), bold: true,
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
          backLink: studyId ? `/claude/evaluation?study=${studyId}` : '/claude/evaluation',
        }),
      });
      const data = await res.json();
      if (data.route) {
        setGeneratedRoutes(prev => ({ ...prev, [newName]: data.route }));
      }
    } catch (e: any) {
      showToast(`Generation error: ${e.message}`);
    }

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

  const generateVariantInterface = async (sysName: string, variantName: string) => {
    const sysEval = evals.find(e => e.name === sysName);
    if (!sysEval) return;
    const variant = sysEval.table.find(r => r.name === variantName);
    const explanation = sysEval.explanations.find(e => e.name === variantName);
    if (!variant || !explanation) return;

    setGenerating(variantName);
    try {
      const res = await fetch('/api/eval-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate',
          system: sysName,
          variant: variantName,
          improvement: explanation.text,
          mechanism: `Design variant: ${variantName}. ${explanation.text}`,
          targetDimensions: sysEval.dimensions.map(d => d.key),
          predictedScores: variant.scores,
          iteration: 1,
          backLink: studyId ? `/claude/evaluation?study=${studyId}` : '/claude/evaluation',
        }),
      });
      const data = await res.json();
      if (data.route) {
        setGeneratedRoutes(prev => ({ ...prev, [variantName]: data.route }));
        setEvals(prev => prev.map(sys => {
          if (sys.name !== sysName) return sys;
          return {
            ...sys,
            table: sys.table.map(r => r.name === variantName ? { ...r, generatedRoute: data.route } : r),
          };
        }));
        showToast(`Interface generated for ${variantName}`);
      }
    } catch (e: any) {
      showToast(`Generation error: ${e.message}`);
    } finally {
      setGenerating(null);
    }
  };

  const saveExplanationEdit = (sysName: string, variantName: string, newText: string) => {
    setEvals(prev => prev.map(sys => {
      if (sys.name !== sysName) return sys;
      return {
        ...sys,
        explanations: sys.explanations.map(ex =>
          ex.name === variantName ? { ...ex, text: newText } : ex
        ),
      };
    }));
    setEditingExplanation(null);
    showToast(`Updated reasoning for ${variantName}`);
  };

  const addCustomVariant = async (sysName: string) => {
    if (!newVariantName.trim() || !newVariantReasoning.trim()) return;
    const sysEval = evals.find(e => e.name === sysName);
    if (!sysEval) return;

    const variantName = newVariantName.trim();
    const variantReasoning = newVariantReasoning.trim();

    // Add with zeros first so the row appears immediately
    const scores: Record<string, number> = {};
    sysEval.dimensions.forEach(d => { scores[d.key] = 0; });
    const newVariant: Variant = { name: variantName, scores, total: 0 };
    const newExplanation = { name: variantName, text: variantReasoning };

    let updatedTable = [...sysEval.table, newVariant];
    const updatedExplanations = [...sysEval.explanations, newExplanation];

    setEvals(prev => prev.map(sys => {
      if (sys.name !== sysName) return sys;
      return { ...sys, table: updatedTable, explanations: updatedExplanations };
    }));
    setAddingVariant(null);
    setNewVariantName('');
    setNewVariantReasoning('');
    setGenerating(variantName);

    // Ask Claude to score the new variant
    try {
      const dimDescriptions: Record<string, string> = {};
      sysEval.dimensions.forEach(d => { dimDescriptions[d.key] = d.description; });

      const res = await fetch('/api/eval-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 're-evaluate',
          system: sysName,
          variants: updatedTable,
          explanations: updatedExplanations,
          dimensions: sysEval.dimensions.map(d => d.key),
          dimDescriptions,
          problem: sysEval.problem,
          feedback: feedbackLog,
        }),
      });
      const data = await res.json();
      if (data.updated) {
        const scored = data.updated.find((u: any) => u.name === variantName);
        if (scored) {
          const newScores: Record<string, number> = {};
          sysEval.dimensions.forEach(d => {
            newScores[d.key] = scored.scores[d.key] ?? 0;
          });
          const total = Object.values(newScores).reduce((a, b) => a + b, 0);
          const scoredVariant: Variant = { name: variantName, scores: newScores, total };

          updatedTable = updatedTable.map(r => r.name === variantName ? scoredVariant : r);
          setEvals(prev => prev.map(sys => {
            if (sys.name !== sysName) return sys;
            return { ...sys, table: updatedTable, explanations: updatedExplanations };
          }));
        }
      }
    } catch (e: any) {
      showToast(`Scoring error: ${e.message}`);
    }

    await syncStudyRecord(sysName, updatedTable, updatedExplanations);
    setGenerating(null);
    showToast(`Added custom variant: ${variantName}`);
  };

  const startEditScores = (sysName: string) => {
    const sysEval = evals.find(e => e.name === sysName);
    if (!sysEval) return;
    const initial: Record<string, Record<string, number>> = {};
    sysEval.table.forEach(row => {
      initial[row.name] = { ...row.scores };
    });
    setPendingScores(initial);
    setEditingScores(sysName);
  };

  const saveUserScores = async (sysName: string) => {
    const sysEval = evals.find(e => e.name === sysName);
    if (!sysEval) return;

    let savedTable: Variant[] = [];
    let savedExplanations: { name: string; text: string }[] = [];
    setEvals(prev => prev.map(sys => {
      if (sys.name !== sysName) return sys;
      const newTable = sys.table.map(row => {
        const userScores = pendingScores[row.name];
        if (!userScores) return row;
        const clamped: Record<string, number> = {};
        sys.dimensions.forEach(d => {
          clamped[d.key] = Math.max(1, Math.min(5, Math.round(userScores[d.key] ?? row.scores[d.key] ?? 0)));
        });
        return { ...row, scores: clamped, total: Object.values(clamped).reduce((a, b) => a + b, 0) };
      });
      savedTable = newTable;
      savedExplanations = sys.explanations;
      return { ...sys, table: newTable };
    }));

    setEditingScores(null);
    setPendingScores({});
    await saveSnapshot(sysName, 'user-scores', 'User-set scores', savedTable, savedExplanations);
    await syncStudyRecord(sysName, savedTable, savedExplanations);
    showToast(`Saved your scores for ${sysName}`);
  };

  const resetStudy = async () => {
    if (!studyId) return;
    setResetting(true);
    try {
      const res = await fetch('/api/study', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset', id: studyId }),
      });
      const data = await res.json();
      if (data.study) {
        window.location.reload();
      } else {
        showToast(`Reset error: ${data.error || 'Unknown error'}`);
      }
    } catch (e: any) {
      showToast(`Reset error: ${e.message}`);
    } finally {
      setResetting(false);
      setConfirmReset(false);
    }
  };

  const systemFeedbackCount = (sysName: string) =>
    feedbackLog.filter(fb => fb.system === sysName).length;

  const variantIterations = (sysName: string, variantName: string, dims: Dimension[]) => {
    const sysSnaps = snapshots[sysName] || [];
    if (sysSnaps.length <= 1) return { scoreChanges: 0, feedbackCount: 0, generations: 0 };

    let scoreChanges = 0;
    for (let i = 1; i < sysSnaps.length; i++) {
      const prev = sysSnaps[i - 1].table.find((r: any) => r.name === variantName);
      const curr = sysSnaps[i].table.find((r: any) => r.name === variantName);
      if (prev && curr) {
        const changed = dims.some(d => (prev.scores?.[d.key] ?? prev[d.key]) !== (curr.scores?.[d.key] ?? curr[d.key]));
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

  if (!loaded) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <span className="inline-block w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-gray-600">Loading evaluation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12">
          <Link href="/claude" className="text-violet-600 hover:underline font-bold mb-4 inline-block">← Back to Claude Prototypes</Link>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">
            {studyId ? `${evals[0]?.name || 'Study'} Evaluation` : 'Claude Evaluation: Rubric & Rankings'}
          </h1>
          <p className="text-xl text-gray-600 mb-4">
            {studyId ? `Evaluating design decisions and variations for ${evals[0]?.name || 'this system'}.` : 'Detailed analysis of each re-vibed system and its design decision variants.'}
          </p>
          <p className="text-sm text-gray-500 mb-8">
            <strong>Evaluation loop:</strong> Review scores → Give feedback (click cells) → Re-evaluate → Optimize → Generate new interfaces → Test & evaluate → Repeat
          </p>

          <div className="flex gap-3 mb-6 flex-wrap">
            {studyId && (
              <button onClick={() => exportStudyData(evals[0]?.name || '')}
                className="inline-block bg-gray-800 text-white font-bold px-6 py-3 rounded-full hover:bg-gray-900 transition-colors shadow-md text-sm">
                Export Study Data (JSON)
              </button>
            )}
            {studyId && (
              confirmReset ? (
                <span className="inline-flex items-center gap-2">
                  <span className="text-sm text-red-600 font-medium">Reset all progress?</span>
                  <button onClick={resetStudy} disabled={resetting}
                    className="inline-block bg-red-600 text-white font-bold px-5 py-3 rounded-full hover:bg-red-700 disabled:opacity-50 transition-colors shadow-md text-sm">
                    {resetting ? 'Resetting...' : 'Yes, Reset'}
                  </button>
                  <button onClick={() => setConfirmReset(false)}
                    className="inline-block bg-gray-200 text-gray-700 font-bold px-5 py-3 rounded-full hover:bg-gray-300 transition-colors shadow-md text-sm">
                    Cancel
                  </button>
                </span>
              ) : (
                <button onClick={() => setConfirmReset(true)}
                  className="inline-block bg-red-100 text-red-700 font-bold px-6 py-3 rounded-full hover:bg-red-200 transition-colors shadow-md text-sm">
                  Reset Study
                </button>
              )
            )}
            {!studyId && (
              <Link href="/claude/evaluation/synthetic-tlx" className="inline-block bg-violet-600 text-white font-bold px-6 py-3 rounded-full hover:bg-violet-700 transition-colors shadow-md text-sm">
                View Synthetic TLX Workload Analysis (TaleBrush) →
              </Link>
            )}
          </div>
        </header>

        {/* Feedback panel */}
        {activeCell && (() => {
          const sysEval = evals.find(e => e.name === activeCell.sys);
          const dimInfo = sysEval?.dimensions.find(d => d.key === activeCell.dim);
          return (
            <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4" onClick={() => setActiveCell(null)}>
              <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Score Feedback</h3>
                <p className="text-sm text-gray-500 mb-4">
                  {activeCell.sys} → {activeCell.variant} → <strong>{dimInfo?.label || activeCell.dim}</strong>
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
          );
        })()}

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
                  {sys.originalRoute && (
                    <a href={sys.originalRoute} target="_blank" rel="noopener noreferrer"
                      className="inline-block mt-3 bg-white/20 hover:bg-white/30 text-white font-bold px-4 py-2 rounded-lg text-sm transition-colors">
                      View Original Interface →
                    </a>
                  )}
                </div>

                <div className="p-6">
                  {/* System description for study systems */}
                  {sys.description && (
                    <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
                      <h3 className="text-sm font-bold text-gray-700 mb-1">System Description</h3>
                      <p className="text-gray-700">{sys.description}</p>
                    </div>
                  )}

                  {/* Design decisions for study systems */}
                  {sys.designDecisions && sys.designDecisions.length > 0 && (
                    <div className="mb-6 p-4 bg-violet-50 rounded-lg border border-violet-200">
                      <h3 className="text-sm font-bold text-violet-800 mb-2">Design Decisions</h3>
                      <ul className="space-y-2">
                        {sys.designDecisions.map((dd, i) => (
                          <li key={i} className="text-sm text-gray-700">
                            <span className="font-bold text-violet-900">{dd.name}:</span> {dd.description}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Evaluation rubric */}
                  <div className="mb-6 p-4 bg-white rounded-lg border">
                    <h3 className="text-sm font-bold text-gray-700 mb-2">Evaluation Dimensions (scored 1-5, higher is better)</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                      {sys.dimensions.map(d => (
                        <li key={d.key}><strong>{d.label}:</strong> {d.description}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-800">Variant Rankings</h3>
                    <div className="flex items-center gap-3 flex-wrap">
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
                      {editingScores === sys.name ? (
                        <>
                          <button onClick={() => saveUserScores(sys.name)}
                            className="bg-blue-600 text-white text-sm font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                            Save My Scores
                          </button>
                          <button onClick={() => { setEditingScores(null); setPendingScores({}); }}
                            className="text-sm text-gray-500 hover:text-gray-800 px-3 py-2">
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button onClick={() => startEditScores(sys.name)}
                          className="bg-blue-500 text-white text-sm font-bold px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors shadow-sm">
                          Edit Scores
                        </button>
                      )}
                      <button onClick={() => triggerOptimize(sys.name)}
                        disabled={isOptimizing || editingScores === sys.name}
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
                      <input type="range" min={0} max={sysSnaps.length - 1} value={currentVersionIdx}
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
                          <button key={i}
                            onClick={() => setViewingVersion(prev => ({ ...prev, [sys.name]: i }))}
                            className={`text-xs px-1 py-0.5 rounded transition-all ${i === currentVersionIdx ? 'bg-violet-600 text-white font-bold' : 'text-gray-500 hover:text-gray-800'}`}
                            title={`${snap.label} — ${new Date(snap.timestamp).toLocaleString()}`}>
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

                  {/* Score table */}
                  <div className="overflow-x-auto mb-6 border rounded-lg">
                    <table className="w-full text-left">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="p-3">Variation</th>
                          {sys.dimensions.map(d => <th key={d.key} className="p-3 text-center" title={d.description}>{d.label}</th>)}
                          <th className="p-3 text-center bg-gray-200">Total</th>
                          <th className="p-3 text-center text-xs text-gray-500">Iterations</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {displayTable.map(row => (
                          <tr key={row.name} className={`hover:bg-gray-50 ${row.bold ? `font-bold ${c.row}` : 'text-gray-900'}`}>
                            <td className="p-3">
                              {row.name}
                              {(generatedRoutes[row.name] || row.generatedRoute) && (
                                <a href={generatedRoutes[row.name] || row.generatedRoute} target="_blank" rel="noopener noreferrer"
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
                            {sys.dimensions.map(d => {
                              const score = row.scores?.[d.key] ?? 0;
                              const hasFb = hasFeedback(sys.name, row.name, d.key);
                              const isActive = activeCell?.sys === sys.name && activeCell?.variant === row.name && activeCell?.dim === d.key;
                              const isEditing = editingScores === sys.name;
                              const pendingVal = pendingScores[row.name]?.[d.key];
                              return (
                                <td key={d.key} className="p-3 text-center">
                                  {isEditing ? (
                                    <input
                                      type="number" min={1} max={5}
                                      value={pendingVal ?? score}
                                      onChange={e => {
                                        const val = parseInt(e.target.value) || 0;
                                        setPendingScores(prev => ({
                                          ...prev,
                                          [row.name]: { ...(prev[row.name] || row.scores), [d.key]: val },
                                        }));
                                      }}
                                      className={`w-12 h-9 text-center text-sm font-semibold rounded-lg border-2 transition-all
                                        ${pendingVal !== undefined && pendingVal !== score ? 'border-blue-500 bg-blue-50 text-blue-800' : 'border-gray-300 bg-white'}`}
                                    />
                                  ) : (
                                    <button
                                      onClick={() => {
                                        setActiveCell({ sys: sys.name, variant: row.name, dim: d.key });
                                        setFeedbackScore(score);
                                        setFeedbackReason('');
                                      }}
                                      className={`relative inline-flex items-center justify-center w-9 h-9 rounded-lg transition-all text-sm font-semibold
                                        ${isActive ? 'ring-2 ring-violet-500 bg-violet-50' : 'hover:bg-violet-50 hover:ring-1 hover:ring-violet-300'}
                                        ${hasFb ? 'ring-2 ring-amber-400' : ''}`}
                                      title={hasFb ? 'Has feedback — click to add more' : `Click to give feedback on ${d.label}`}>
                                      {score}
                                      {hasFb && <span className="absolute -top-1 -right-1 w-2 h-2 bg-amber-400 rounded-full" />}
                                    </button>
                                  )}
                                </td>
                              );
                            })}
                            <td className="p-3 text-center bg-gray-100">
                              {editingScores === sys.name && pendingScores[row.name]
                                ? (() => {
                                    const ps = pendingScores[row.name];
                                    const t = sys.dimensions.reduce((sum, d) => sum + Math.max(1, Math.min(5, Math.round(ps[d.key] ?? row.scores?.[d.key] ?? 0))), 0);
                                    const diff = t - row.total;
                                    return <>{t}{diff !== 0 && <span className={`ml-1 text-xs ${diff > 0 ? 'text-green-600' : 'text-red-600'}`}>({diff > 0 ? '+' : ''}{diff})</span>}</>;
                                  })()
                                : row.total}
                            </td>
                            {(() => {
                              const vi = variantIterations(sys.name, row.name, sys.dimensions);
                              const total = vi.scoreChanges + vi.feedbackCount + vi.generations;
                              return (
                                <td className="p-3 text-center">
                                  {total > 0 ? (
                                    <div className="flex flex-col items-center gap-0.5">
                                      <span className="text-sm font-bold text-gray-800">{total}</span>
                                      <div className="flex gap-1">
                                        {vi.scoreChanges > 0 && <span className="text-[10px] bg-violet-100 text-violet-700 px-1 rounded" title={`${vi.scoreChanges} score change(s)`}>{vi.scoreChanges}S</span>}
                                        {vi.feedbackCount > 0 && <span className="text-[10px] bg-amber-100 text-amber-700 px-1 rounded" title={`${vi.feedbackCount} feedback(s)`}>{vi.feedbackCount}F</span>}
                                        {vi.generations > 0 && <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1 rounded" title={`${vi.generations} generation(s)`}>{vi.generations}G</span>}
                                      </div>
                                    </div>
                                  ) : <span className="text-xs text-gray-300">—</span>}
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
                          const changed = sys.dimensions.some(d => u.scores[d.key] !== undefined && u.scores[d.key] !== (old.scores?.[d.key] ?? 0));
                          return (
                            <div key={u.name} className={`text-sm ${changed ? '' : 'opacity-60'}`}>
                              <span className="font-bold">{u.name}:</span>{' '}
                              {changed ? (
                                <span>
                                  {sys.dimensions.map(d => {
                                    const oldVal = old.scores?.[d.key] ?? 0;
                                    const newVal = u.scores[d.key] ?? oldVal;
                                    if (newVal === oldVal) return null;
                                    return (
                                      <span key={d.key} className="inline-block mr-3">
                                        <span className="text-gray-500">{d.label}</span>{' '}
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
                      <p className="text-xs text-emerald-700 mb-4">Each improvement generates a working interface and adds it as a new variant. View, test, give feedback, and optimize again.</p>
                      <div className="space-y-5">
                        {optimizeResults[sys.name].map((opt: any) => {
                          const old = sys.table.find(r => r.name === opt.name);
                          const delta = old ? opt.predictedTotal - old.total : 0;
                          return (
                            <div key={opt.name} className="bg-white rounded-lg p-4 border border-emerald-200">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-bold text-gray-900">{opt.name}</span>
                                <div className="flex items-center gap-2">
                                  <span className={`text-sm font-bold px-2 py-0.5 rounded ${delta > 0 ? 'bg-green-100 text-green-700' : delta === 0 ? 'bg-gray-100 text-gray-600' : 'bg-red-100 text-red-700'}`}>
                                    {old?.total ?? '?'} → {opt.predictedTotal} ({delta > 0 ? '+' : ''}{delta})
                                  </span>
                                  <button onClick={async () => { await generateAndApply(sys.name, opt); setOptimizeResults(prev => { const n = { ...prev, [sys.name]: prev[sys.name]?.filter((o: any) => o.name !== opt.name) }; if (!n[sys.name]?.length) delete n[sys.name]; return n; }); }}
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
                              <div className="flex gap-3 text-xs flex-wrap">
                                {sys.dimensions.map(d => {
                                  const oldVal = old ? (old.scores?.[d.key] ?? 0) : 0;
                                  const newVal = opt.predictedScores?.[d.key] ?? oldVal;
                                  const changed = newVal !== oldVal;
                                  return (
                                    <span key={d.key} className={changed ? 'font-bold' : 'text-gray-400'}>
                                      {d.label}: {changed ? (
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

                  <h3 className="text-lg font-bold text-gray-800 mb-3">Variant Reasoning & Interface Generation</h3>
                  <div className="space-y-4 mb-8">
                    {displayExplanations.map(exp => {
                      const variant = displayTable.find(r => r.name === exp.name);
                      const hasInterface = !!(variant?.generatedRoute || generatedRoutes[exp.name]);
                      const isEditing = editingExplanation?.sys === sys.name && editingExplanation?.variant === exp.name;
                      const isGenerating = generating === exp.name;

                      return (
                        <div key={exp.name} className="border rounded-lg p-4 bg-gray-50">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-bold text-gray-900">{exp.name}</span>
                                {variant?.bold && <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full font-medium">Strong contender</span>}
                                {hasInterface && (
                                  <a href={generatedRoutes[exp.name] || variant?.generatedRoute} target="_blank" rel="noopener noreferrer"
                                    className="text-xs bg-violet-100 text-violet-700 font-bold px-2 py-0.5 rounded-full hover:bg-violet-200 transition-colors">
                                    View Interface →
                                  </a>
                                )}
                              </div>
                              {isEditing ? (
                                <div>
                                  <textarea
                                    value={editText}
                                    onChange={e => setEditText(e.target.value)}
                                    className="w-full border rounded-lg p-3 text-sm h-24 focus:ring-2 focus:ring-violet-500 focus:border-transparent mb-2"
                                  />
                                  <div className="flex gap-2">
                                    <button onClick={() => saveExplanationEdit(sys.name, exp.name, editText)}
                                      className="bg-violet-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-violet-700 transition-colors">
                                      Save Changes
                                    </button>
                                    <button onClick={() => setEditingExplanation(null)}
                                      className="text-xs text-gray-500 hover:text-gray-800 px-3 py-1.5">
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-gray-700 text-sm">{exp.text}</p>
                              )}
                            </div>
                            <div className="flex flex-col gap-2 shrink-0">
                              {!isEditing && (
                                <button onClick={() => { setEditingExplanation({ sys: sys.name, variant: exp.name }); setEditText(exp.text); }}
                                  className="text-xs text-gray-500 hover:text-violet-700 font-medium px-3 py-1.5 border rounded-lg hover:border-violet-300 transition-colors">
                                  Edit
                                </button>
                              )}
                              {!hasInterface && (
                                <button onClick={() => generateVariantInterface(sys.name, exp.name)}
                                  disabled={isGenerating || !!generating}
                                  className="bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition-colors flex items-center gap-1">
                                  {isGenerating ? (
                                    <><span className="inline-block w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating...</>
                                  ) : 'Generate Interface'}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Add custom variant */}
                    {addingVariant === sys.name ? (
                      <div className="border-2 border-dashed border-violet-300 rounded-lg p-4 bg-violet-50">
                        <h4 className="font-bold text-gray-900 mb-3">Add Your Own Variant</h4>
                        <div className="space-y-3">
                          <div>
                            <label className="text-xs font-medium text-gray-600 mb-1 block">Variant Name</label>
                            <input
                              type="text"
                              value={newVariantName}
                              onChange={e => setNewVariantName(e.target.value)}
                              placeholder="e.g. Minimal Chat Interface"
                              className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-gray-600 mb-1 block">Design Reasoning</label>
                            <textarea
                              value={newVariantReasoning}
                              onChange={e => setNewVariantReasoning(e.target.value)}
                              placeholder="Describe how this variant differs from the original and why it might be better..."
                              className="w-full border rounded-lg p-3 text-sm h-28 focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => addCustomVariant(sys.name)}
                              disabled={!newVariantName.trim() || !newVariantReasoning.trim()}
                              className="bg-violet-600 text-white text-sm font-bold px-4 py-2 rounded-lg hover:bg-violet-700 disabled:opacity-50 transition-colors">
                              Add Variant
                            </button>
                            <button
                              onClick={() => { setAddingVariant(null); setNewVariantName(''); setNewVariantReasoning(''); }}
                              className="text-sm text-gray-500 hover:text-gray-800 px-4 py-2">
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setAddingVariant(sys.name)}
                        className="w-full border-2 border-dashed border-gray-300 rounded-lg p-3 text-sm text-gray-500 hover:border-violet-400 hover:text-violet-600 hover:bg-violet-50 transition-colors font-medium">
                        + Add Your Own Variant
                      </button>
                    )}
                  </div>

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

export default function ClaudeEvaluation() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <span className="inline-block w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <EvaluationContent />
    </Suspense>
  );
}
