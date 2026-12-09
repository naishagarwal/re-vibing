/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import Link from 'next/link';
import { useState, useEffect, useCallback } from 'react';

const DIM_KEYS = ['eff', 'pre', 'cog', 'vis'] as const;
const DIM_LABELS = ['EFF', 'PRE', 'COG', 'VIS'];
const DIM_FULL: Record<string, string> = {
  eff: 'efficiency', pre: 'precision', cog: 'cognitive_load', vis: 'visual_unobtrusiveness',
};
const DIM_DESC: Record<string, string> = {
  efficiency: 'Speed of interaction and reduction of physical motor steps.',
  precision: 'Granularity of control and accidental error prevention.',
  cognitive_load: 'Ease of learnability and minimization of mental effort.',
  visual_unobtrusiveness: 'Minimization of screen clutter and occlusion.',
};

type Variant = {
  name: string; eff: number; pre: number; cog: number; vis: number; tot: number; bold?: boolean;
};

type SystemEval = {
  name: string; color: string; problem: string;
  table: Variant[];
  explanations: { name: string; text: string }[];
  best: string; bestDesc: string;
};

type FeedbackEntry = {
  system: string; variant: string; dimension: string;
  agentScore: number; humanScore: number; reason: string;
  timestamp: string;
};

const COLOR_MAP: Record<string, { header: string; light: string; text: string; row: string }> = {
  blue:    { header: 'bg-blue-600',    light: 'bg-blue-50 border-blue-200',       text: 'text-blue-800',    row: 'bg-blue-50 text-blue-900' },
  teal:    { header: 'bg-teal-600',    light: 'bg-teal-50 border-teal-200',       text: 'text-teal-800',    row: 'bg-teal-50 text-teal-900' },
  rose:    { header: 'bg-rose-600',    light: 'bg-rose-50 border-rose-200',       text: 'text-rose-800',    row: 'bg-rose-50 text-rose-900' },
  amber:   { header: 'bg-amber-600',   light: 'bg-amber-50 border-amber-200',     text: 'text-amber-800',   row: 'bg-amber-50 text-amber-900' },
  red:     { header: 'bg-red-600',     light: 'bg-red-50 border-red-200',         text: 'text-red-800',     row: 'bg-red-50 text-red-900' },
  sky:     { header: 'bg-sky-600',     light: 'bg-sky-50 border-sky-200',         text: 'text-sky-800',     row: 'bg-sky-50 text-sky-900' },
  emerald: { header: 'bg-emerald-600', light: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-800', row: 'bg-emerald-50 text-emerald-900' },
  orange:  { header: 'bg-orange-600',  light: 'bg-orange-50 border-orange-200',   text: 'text-orange-800',  row: 'bg-orange-50 text-orange-900' },
  yellow:  { header: 'bg-yellow-600',  light: 'bg-yellow-50 border-yellow-200',   text: 'text-yellow-800',  row: 'bg-yellow-50 text-yellow-900' },
};

const INITIAL_EVALS: SystemEval[] = [
  {
    name: 'Misty', color: 'blue',
    problem: 'Prototyping UIs by manually looking at a reference image and writing code is tedious and time-consuming.',
    table: [
      { name: 'Original (Semantic Diff)', eff: 3, pre: 4, cog: 2, vis: 3, tot: 12 },
      { name: 'Multiple Variations (A/B)', eff: 5, pre: 2, cog: 5, vis: 4, tot: 16, bold: true },
      { name: 'Voice Driven', eff: 4, pre: 3, cog: 4, vis: 5, tot: 16, bold: true },
      { name: 'Intensity Slider', eff: 5, pre: 1, cog: 5, vis: 4, tot: 15 },
      { name: 'Lasso Region', eff: 2, pre: 5, cog: 3, vis: 3, tot: 13 },
    ],
    explanations: [
      { name: 'Original', text: 'Highly precise, but reading through categorized code diffs imposes a massive cognitive load on the user.' },
      { name: 'Multiple Variations', text: 'Generating 3 distinct aesthetic variations allows the user to explore a design space instantly (High EFF/COG), though it lacks granular fine-tuning (Low PRE).' },
      { name: 'Voice Driven', text: 'Extremely unobtrusive (High VIS) and natural, but LLM voice interpretation can occasionally miss exact spatial constraints (Med PRE).' },
      { name: 'Intensity Slider', text: 'Fun and fast, but completely blunt—you cannot target specific elements.' },
      { name: 'Lasso Region', text: 'The most precise, but manually drawing geometric boundaries over code previews is slow (Low EFF).' },
    ],
    best: 'Multiple Variations (A/B) & Voice',
    bestDesc: 'For rapid prototyping, Multiple Variations is superior for the initial exploration phase, while Voice Driven is the best interaction model for iteratively refining the chosen variation without having to parse complex UI menus.',
  },
  {
    name: 'Selenite', color: 'teal',
    problem: 'Making sense of unfamiliar topics (like comparing JS frameworks) involves sifting through massive amounts of unstructured text.',
    table: [
      { name: 'Original (Text Matrix)', eff: 2, pre: 4, cog: 2, vis: 2, tot: 10 },
      { name: 'Quantitative Scoring', eff: 5, pre: 4, cog: 5, vis: 4, tot: 18, bold: true },
      { name: 'Interactive Decision Tree', eff: 3, pre: 5, cog: 4, vis: 5, tot: 17 },
      { name: 'Conversational QA', eff: 3, pre: 4, cog: 5, vis: 5, tot: 17 },
      { name: 'Radar Chart', eff: 4, pre: 2, cog: 3, vis: 4, tot: 13 },
    ],
    explanations: [
      { name: 'Original', text: 'A giant wall of text. Takes up massive screen real estate and requires intense reading.' },
      { name: 'Quantitative Scoring', text: 'Converting text to normalized 0-100 progress bars allows instant visual comparison. Highly efficient.' },
      { name: 'Interactive Decision Tree', text: 'Very precise (High PRE), but answering questions sequentially slows the user down (Med EFF).' },
      { name: 'Conversational QA', text: 'Highly natural and unobtrusive, but requires the user to know what questions to ask.' },
      { name: 'Radar Chart', text: 'Good for evaluating the "shape" of an option, but overlapping polygons become visually confusing.' },
    ],
    best: 'Quantitative Scoring',
    bestDesc: 'Quantitative Scoring is the undeniable winner. By utilizing the LLM to process text into structured numerical scores, it perfectly offloads cognitive effort from the user to the machine, allowing for instantaneous visual sensemaking.',
  },
  {
    name: 'VideoDiff', color: 'rose',
    problem: 'Comparing multiple AI-generated video edits simultaneously is cognitively overwhelming due to the temporal nature of video.',
    table: [
      { name: 'Original (Parallel Transcripts)', eff: 3, pre: 4, cog: 2, vis: 1, tot: 10 },
      { name: 'Inline Merge UI', eff: 5, pre: 5, cog: 5, vis: 4, tot: 19, bold: true },
      { name: 'Timeline NLE', eff: 4, pre: 3, cog: 4, vis: 4, tot: 15 },
      { name: 'Rule-based Constraints', eff: 5, pre: 2, cog: 5, vis: 5, tot: 17 },
      { name: 'Storyboard Comics', eff: 4, pre: 2, cog: 5, vis: 3, tot: 14 },
    ],
    explanations: [
      { name: 'Original', text: 'Rendering 3 full transcripts side-by-side takes up massive real estate and makes cross-referencing exhausting.' },
      { name: 'Inline Merge UI', text: 'Functions like resolving a Git Merge conflict. The user sees one clean transcript with togglable edits. Extremely high efficiency, precision, and low cognitive load.' },
      { name: 'Timeline NLE', text: 'Familiar to video editors, but block structures make it difficult to know exactly what word is being cut.' },
      { name: 'Rule-based Constraints', text: 'Extremely fast and uncluttered, but the user gives up granular control.' },
      { name: 'Storyboard Comics', text: 'Great for visual pacing, but terrible for editing audio/dialogue nuances.' },
    ],
    best: 'Inline Merge UI',
    bestDesc: 'Inline Merge UI is a phenomenally better paradigm. Instead of forcing the user to mentally diff three separate documents, it compiles the AI\'s suggestions into a single, highly actionable, togglable document.',
  },
  {
    name: 'TaleBrush', color: 'amber',
    problem: 'Controlling the emotional tone of generative AI story output is difficult using standard text prompts.',
    table: [
      { name: 'Original (Fortune Sketch)', eff: 4, pre: 2, cog: 3, vis: 4, tot: 13 },
      { name: 'Discrete Emotion Sliders', eff: 3, pre: 5, cog: 4, vis: 4, tot: 16 },
      { name: 'Emoji Timeline', eff: 4, pre: 3, cog: 5, vis: 4, tot: 16 },
      { name: 'Branching Narrative', eff: 2, pre: 4, cog: 5, vis: 4, tot: 15 },
      { name: 'Story Cards', eff: 5, pre: 3, cog: 5, vis: 5, tot: 18, bold: true },
    ],
    explanations: [
      { name: 'Original', text: 'Drawing a continuous 2D curve is fluid, but it is highly abstract. A slight dip in the curve is hard for the AI to interpret precisely.' },
      { name: 'Discrete Emotion Sliders', text: 'Allows granular, exact control over multidimensional tones (High PRE), but setting sliders step-by-step is slower (Med EFF).' },
      { name: 'Emoji Timeline', text: 'Highly semantic. Dropping a skull emoji is more mentally intuitive than drawing a downward curve.' },
      { name: 'Branching Narrative', text: 'Easiest mental load (just pick 1 of 3), but building a story step-by-step is slow (Low EFF).' },
      { name: 'Story Cards', text: 'Throwing down a "Betrayal" card is blazingly fast (High EFF), extremely intuitive, and requires zero screen clutter.' },
    ],
    best: 'Story Cards',
    bestDesc: 'For creative writing, Story Cards abstract away the mathematics of fortune graphs and replace them with established narrative tropes, offering the highest efficiency and most intuitive user experience.',
  },
  {
    name: 'BubbleCursor', color: 'red',
    problem: 'Fitts\'s Law states selecting small targets is slow. How can we make hitting small, dense targets easier?',
    table: [
      { name: 'Original (Voronoi Resizing)', eff: 5, pre: 5, cog: 3, vis: 2, tot: 15 },
      { name: 'Gravity Wells (Magnetic)', eff: 5, pre: 4, cog: 5, vis: 5, tot: 19, bold: true },
      { name: 'Lens Magnification', eff: 3, pre: 4, cog: 3, vis: 2, tot: 12 },
      { name: 'Line-of-sight Snapping', eff: 5, pre: 5, cog: 2, vis: 3, tot: 15 },
      { name: 'Point & Type (Keyboard)', eff: 2, pre: 5, cog: 2, vis: 4, tot: 13 },
    ],
    explanations: [
      { name: 'Original', text: 'The constantly morphing circular cursor is visually distracting (Low VIS) and can confuse users as it rapidly expands and shrinks (Med COG).' },
      { name: 'Gravity Wells (Magnetic)', text: 'Highly efficient. The cursor remains a standard, unobtrusive dot, while targets simply warp to it. It feels magical and invisible.' },
      { name: 'Lens Magnification', text: 'Magnifying targets causes them to physically shift their boundaries, leading to target tracking problems where items "dance" away from the cursor.' },
      { name: 'Line-of-sight Snapping', text: 'Insanely fast, but the cursor teleporting across the screen breaks the user\'s continuous mental tracking (Low COG).' },
      { name: 'Point & Type (Keyboard)', text: 'Guarantees zero misclicks (High PRE), but forcing the user to switch from mouse to keyboard is very slow.' },
    ],
    best: 'Gravity Wells (Magnetic)',
    bestDesc: 'Gravity Wells achieves the exact same mathematical benefits of the original BubbleCursor (expanding target activation area) but does so completely invisibly, maximizing visual unobtrusiveness and user comfort.',
  },
  {
    name: 'Octopocus', color: 'sky',
    problem: 'Users struggle to learn continuous marking menus/gestures without visual cheat sheets.',
    table: [
      { name: 'Original (Cursor Paths)', eff: 4, pre: 4, cog: 3, vis: 2, tot: 13 },
      { name: 'Static Sidebar', eff: 3, pre: 4, cog: 4, vis: 4, tot: 15 },
      { name: 'Audio Sonification', eff: 3, pre: 2, cog: 2, vis: 5, tot: 12 },
      { name: 'Haptic Friction', eff: 4, pre: 4, cog: 3, vis: 5, tot: 16 },
      { name: 'Ghost Tracing', eff: 5, pre: 5, cog: 5, vis: 4, tot: 19, bold: true },
    ],
    explanations: [
      { name: 'Original', text: 'Drawing multiple thick lines emerging from the cursor severely clutters the screen and occludes underlying content.' },
      { name: 'Static Sidebar', text: 'Cleans up the canvas, but forces the user to dart their eyes back and forth between the cursor and the sidebar.' },
      { name: 'Audio Sonification', text: 'Zero visual clutter, but mapping a rising pitch to 2D spatial deviation is incredibly difficult for the human brain to parse.' },
      { name: 'Haptic Friction', text: 'Great invisible feedback, but assumes complex hardware.' },
      { name: 'Ghost Tracing', text: 'Animating a ghost dot ahead of the user perfectly communicates both the shape and the speed of the gesture in real-time.' },
    ],
    best: 'Ghost Tracing',
    bestDesc: 'Ghost Tracing is the superior solution. By showing how to draw the gesture dynamically rather than just painting static end-states, it acts as a real-time kinetic tutor.',
  },
  {
    name: 'Shift', color: 'emerald',
    problem: 'When using touch screens, the user\'s physical finger occludes small targets (the "fat finger" problem).',
    table: [
      { name: 'Original (Callout Window)', eff: 4, pre: 4, cog: 4, vis: 2, tot: 14 },
      { name: 'Offset Virtual Cursor', eff: 4, pre: 5, cog: 4, vis: 4, tot: 17, bold: true },
      { name: 'Fisheye Distortion', eff: 3, pre: 3, cog: 3, vis: 2, tot: 11 },
      { name: 'Transparent Finger', eff: 4, pre: 3, cog: 5, vis: 5, tot: 17, bold: true },
      { name: 'Page Peel', eff: 2, pre: 4, cog: 2, vis: 1, tot: 9 },
    ],
    explanations: [
      { name: 'Original', text: 'Effective, but the large duplicated bubble covers up other content higher on the screen (Low VIS).' },
      { name: 'Offset Virtual Cursor', text: 'Small footprint, doesn\'t duplicate UI, and offers pinpoint pixel precision (High PRE).' },
      { name: 'Fisheye Distortion', text: 'Magnifying the screen dynamically pushes targets away from their actual physical locations, causing mis-taps.' },
      { name: 'Transparent Finger', text: 'Extremely natural mapping, but relies on predictive heuristics or camera hardware, making exact pixel-targeting slightly blurry.' },
      { name: 'Page Peel', text: 'Physically translating the UI away from the finger breaks spatial memory completely and is highly jarring.' },
    ],
    best: 'Offset Virtual Cursor',
    bestDesc: 'The Offset Virtual Cursor is the most robust and deployable solution, offering maximum pixel-precision targeting without the heavy visual penalty of a massive duplicated callout window.',
  },
  {
    name: 'CrossY', color: 'orange',
    problem: 'Clicking requires stopping motion. How can we make selection a fluid, continuous motion?',
    table: [
      { name: 'Original (Line Crossing)', eff: 5, pre: 3, cog: 4, vis: 4, tot: 16 },
      { name: 'Dwell Selection', eff: 2, pre: 5, cog: 5, vis: 5, tot: 17 },
      { name: 'Pinch-to-Select', eff: 3, pre: 5, cog: 3, vis: 4, tot: 15 },
      { name: 'Radial Dial', eff: 5, pre: 4, cog: 4, vis: 4, tot: 17, bold: true },
      { name: 'Scratch-off', eff: 2, pre: 5, cog: 4, vis: 4, tot: 15 },
    ],
    explanations: [
      { name: 'Original', text: 'Extremely fast but prone to accidental selections if the user\'s cursor drifts across a boundary unintentionally.' },
      { name: 'Dwell Selection', text: 'Guarantees zero false positives and is universally understood, but forcing a 1-second wait completely destroys the speed benefits of the system.' },
      { name: 'Pinch-to-Select', text: 'Intentional, but ergonomically fatiguing for continuous use.' },
      { name: 'Radial Dial', text: 'Highly efficient marking menu structure that allows for rapid, ballistic flicks outward in different directions.' },
      { name: 'Scratch-off', text: 'Eliminates accidental crosses (High PRE), but scrubbing back and forth requires too much motor effort.' },
    ],
    best: 'Radial Dial',
    bestDesc: 'The Radial Dial perfectly encapsulates the speed of goal-crossing while arranging targets in a way that minimizes accidental collisions along a linear path.',
  },
  {
    name: 'Wedge', color: 'yellow',
    problem: 'Visualizing the exact direction and distance of POIs that are off-screen without cluttering the viewport.',
    table: [
      { name: 'Original (Isosceles Triangles)', eff: 3, pre: 4, cog: 2, vis: 3, tot: 12 },
      { name: 'Halo (Baudisch)', eff: 5, pre: 4, cog: 5, vis: 4, tot: 18, bold: true },
      { name: 'Mini-map Radar', eff: 3, pre: 5, cog: 3, vis: 2, tot: 13 },
      { name: 'Edge Glow', eff: 4, pre: 2, cog: 5, vis: 5, tot: 16 },
      { name: '3D Arrows', eff: 5, pre: 3, cog: 5, vis: 4, tot: 17 },
    ],
    explanations: [
      { name: 'Original', text: 'Interpreting the aperture base of a triangle requires mental math to calculate distance.' },
      { name: 'Halo (Baudisch)', text: 'Humans intuitively understand the curvature of a circle. A flatter arc means the center of the circle is far away. Minimal mental math required.' },
      { name: 'Mini-map Radar', text: 'Exact coordinate precision, but forces the user to take their eyes off the main canvas and obscures a corner of the screen.' },
      { name: 'Edge Glow', text: 'Extremely unobtrusive and ambient, but color intensity is a terrible proxy for exact distance.' },
      { name: '3D Arrows', text: 'Familiar iconography makes it instantly understandable, but scaling standard UI elements can look messy.' },
    ],
    best: 'Halo (Baudisch)',
    bestDesc: 'Halo remains one of the most elegant HCI solutions for off-screen visualization. It utilizes human instinct regarding geometric curvature to convey complex distance metrics entirely passively.',
  },
];

export default function Evaluation() {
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

  useEffect(() => {
    fetch('/api/eval-feedback').then(r => r.json()).then(d => setFeedbackLog(d.feedback || []));
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }, []);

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

  const applyReEval = (sysName: string) => {
    const updated = reEvalResults[sysName];
    if (!updated) return;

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
        return { ...row, eff, pre, cog, vis, tot: eff + pre + cog + vis };
      });
      const newExplanations = sys.explanations.map(ex => {
        const match = updated.find((u: any) => u.name === ex.name);
        return match ? { ...ex, text: match.explanation } : ex;
      });
      return { ...sys, table: newTable, explanations: newExplanations };
    }));
    setReEvalResults(prev => { const n = { ...prev }; delete n[sysName]; return n; });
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
    const sys = evals.find(e => e.name === sysName);
    if (!sys) return;
    const existing = sys.table.find(r => r.name === opt.name);
    if (!existing) return;

    const version = getVariantVersion(sys.table, opt.name);
    const newName = `${opt.name} (v${version})`;

    setGenerating(newName);
    showToast(`Generating interface for ${newName}...`);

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
        }),
      });
      const data = await res.json();

      if (data.generated) {
        setGeneratedRoutes(prev => ({ ...prev, [newName]: data.route }));

        // Add to variant table
        const eff = opt.predictedScores?.efficiency ?? existing.eff;
        const pre = opt.predictedScores?.precision ?? existing.pre;
        const cog = opt.predictedScores?.cognitive_load ?? existing.cog;
        const vis = opt.predictedScores?.visual_unobtrusiveness ?? existing.vis;
        const newVariant: Variant = {
          name: newName, eff, pre, cog, vis,
          tot: eff + pre + cog + vis, bold: true,
        };
        const newExplanation = { name: newName, text: `${opt.improvement} ${opt.mechanism}` };

        setEvals(prev => prev.map(s => {
          if (s.name !== sysName) return s;
          return {
            ...s,
            table: [...s.table, newVariant],
            explanations: [...s.explanations, newExplanation],
          };
        }));

        showToast(`Generated & added: ${newName} → ${data.route}`);
      } else {
        showToast(`Generation failed: ${data.error || 'Unknown error'}`);
      }
    } catch (e: any) {
      showToast(`Error generating: ${e.message}`);
    } finally {
      setGenerating(null);
    }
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

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12">
          <Link href="/" className="text-indigo-600 hover:underline font-bold mb-4 inline-block">&larr; Back to Showcase</Link>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Rubric & Evaluation</h1>
          <p className="text-xl text-gray-600 mb-4">Detailed analysis and ranking of every original prototype and its variants.</p>
          <p className="text-sm text-gray-500 mb-8">
            <strong>Evaluation loop:</strong> Review scores → Give feedback (click cells) → Re-evaluate → Optimize → Generate new interfaces → Test & evaluate → Repeat
          </p>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold mb-4">Evaluation Rubric (Scored 1-5, higher is better)</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li><strong>Efficiency (EFF):</strong> {DIM_DESC.efficiency}</li>
              <li><strong>Precision (PRE):</strong> {DIM_DESC.precision}</li>
              <li><strong>Cognitive Load (COG):</strong> {DIM_DESC.cognitive_load}</li>
              <li><strong>Visual Unobtrusiveness (VIS):</strong> {DIM_DESC.visual_unobtrusiveness}</li>
            </ul>
          </div>
        </header>

        {/* Feedback modal */}
        {activeCell && (
          <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4" onClick={() => setActiveCell(null)}>
            <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-gray-900 mb-1">Score Feedback</h3>
              <p className="text-sm text-gray-500 mb-4">
                {activeCell.sys} &rarr; {activeCell.variant} &rarr; <strong>{DIM_LABELS[DIM_KEYS.indexOf(activeCell.dim as any)]}</strong>
              </p>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Your score (1-5)</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button key={n} onClick={() => setFeedbackScore(n)}
                      className={`w-10 h-10 rounded-lg font-bold text-lg transition-all ${feedbackScore === n ? 'bg-indigo-600 text-white scale-110 shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Why do you disagree?</label>
                <textarea value={feedbackReason} onChange={e => setFeedbackReason(e.target.value)}
                  className="w-full border rounded-lg p-3 text-sm h-24 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="e.g. The agent underestimates precision because..." />
              </div>
              <div className="flex gap-2">
                <button onClick={submitFeedback}
                  disabled={!feedbackReason.trim()}
                  className="flex-1 bg-indigo-600 text-white font-bold py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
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
          <div className="fixed bottom-6 right-6 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-lg z-50 text-sm">
            {toast}
          </div>
        )}

        <div className="space-y-12">
          {evals.map(sys => {
            const c = COLOR_MAP[sys.color] || COLOR_MAP.blue;
            const fbCount = systemFeedbackCount(sys.name);
            const iters = iterationCount(sys.name);
            const hasReEval = !!reEvalResults[sys.name];
            const hasOptimize = !!optimizeResults[sys.name];
            const isLoading = reEvalLoading === sys.name;
            const isOptimizing = optimizeLoading === sys.name;

            return (
              <div key={sys.name} className="bg-white rounded-xl shadow-md border overflow-hidden">
                <div className={`${c.header} p-6 text-white`}>
                  <h2 className="text-3xl font-bold">{sys.name}</h2>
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
                        <span className="text-sm text-indigo-600 font-medium">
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
                        className="bg-indigo-600 text-white text-sm font-bold px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm flex items-center gap-2">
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

                  <div className="overflow-x-auto mb-6 border rounded-lg">
                    <table className="w-full text-left">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="p-3">Variation</th>
                          {DIM_LABELS.map(l => <th key={l} className="p-3 text-center">{l}</th>)}
                          <th className="p-3 text-center bg-gray-200">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {sys.table.map(row => (
                          <tr key={row.name} className={`hover:bg-gray-50 ${row.bold ? `font-bold ${c.row}` : ''}`}>
                            <td className="p-3">
                              {row.name}
                              {generatedRoutes[row.name] && (
                                <Link href={generatedRoutes[row.name]} target="_blank"
                                  className="ml-2 text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full hover:bg-indigo-200 transition-colors font-medium">
                                  View →
                                </Link>
                              )}
                              {generating === row.name && (
                                <span className="ml-2 text-xs text-gray-400 animate-pulse">generating...</span>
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
                                      ${isActive ? 'ring-2 ring-indigo-500 bg-indigo-50' : 'hover:bg-indigo-50 hover:ring-1 hover:ring-indigo-300'}
                                      ${hasFb ? 'ring-2 ring-amber-400' : ''}`}
                                    title={hasFb ? 'Has feedback — click to add more' : 'Click to give feedback on this score'}>
                                    {score}
                                    {hasFb && <span className="absolute -top-1 -right-1 w-2 h-2 bg-amber-400 rounded-full" />}
                                  </button>
                                </td>
                              );
                            })}
                            <td className="p-3 text-center bg-gray-100">{row.tot}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Re-eval diff */}
                  {hasReEval && (
                    <div className="mb-6 border border-indigo-200 rounded-lg bg-indigo-50 p-4">
                      <h4 className="font-bold text-indigo-800 mb-3">Proposed Changes (Claude re-evaluation)</h4>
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
                                <span className="text-gray-600 ml-2">&mdash; {u.changes}</span>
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
                            {generating && <span className="inline-block w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                            Generate All Interfaces
                          </button>
                          <button onClick={() => setOptimizeResults(prev => { const n = { ...prev }; delete n[sys.name]; return n; })}
                            className="text-sm text-emerald-600 hover:text-emerald-800 px-2 py-1.5">Dismiss</button>
                        </div>
                      </div>
                      <p className="text-xs text-emerald-700 mb-4">Each improvement generates a real interface you can test. The new variant is added to the table — give feedback, re-evaluate, and optimize again to keep improving.</p>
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

                  <h3 className="text-lg font-bold text-gray-800 mb-3">Explanations</h3>
                  <ul className="space-y-2 mb-8">
                    {sys.explanations.map(exp => (
                      <li key={exp.name} className="text-gray-700">
                        <span className="font-bold text-gray-900">{exp.name}:</span> {exp.text}
                      </li>
                    ))}
                  </ul>

                  <div className={`${c.light} border p-6 rounded-lg`}>
                    <h3 className={`text-lg font-bold ${c.text} mb-2 uppercase tracking-wide`}>Holistic Best Decision</h3>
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
