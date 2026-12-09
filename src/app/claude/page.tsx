/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

type GeneratedVariant = {
  slug: string;
  system: string;
  variant: string;
  improvement: string;
  route: string;
};

const SYSTEMS = [
  {
    id: 'talebrush',
    name: 'TaleBrush',
    desc: 'Sketching Stories with Generative Pretrained Language Models.',
    c1: 'green',
    v: [
      { path: 'claude/talebrush', name: 'Fortune Line Sketching' },
      { path: 'claude/talebrush-palette', name: 'Emotion Palette' },
      { path: 'claude/talebrush-cards', name: 'Story Beat Cards' },
      { path: 'claude/talebrush-voice', name: 'Conversational Arc' },
    ],
  },
  {
    id: 'bubblecursor',
    name: 'BubbleCursor',
    desc: 'Enhancing Target Acquisition by Dynamic Resizing of the Cursor\'s Activation Area.',
    c1: 'red',
    v: [
      { path: 'claude/bubblecursor', name: 'Dynamic Bubble' },
      { path: 'claude/bubblecursor-gravity', name: 'Gravity Wells' },
      { path: 'claude/bubblecursor-cone', name: 'Directional Cone' },
      { path: 'claude/bubblecursor-glow', name: 'Proximity Glow' },
    ],
  },
  {
    id: 'videodiff',
    name: 'VideoDiff',
    desc: 'Human-AI Video Co-Creation with Alternatives.',
    c1: 'blue',
    v: [
      { path: 'claude/videodiff', name: 'Staged Pipeline' },
      { path: 'claude/videodiff-storyboard', name: 'Storyboard Grid' },
      { path: 'claude/videodiff-heatmap', name: 'Diff Heatmap' },
      { path: 'claude/videodiff-chat', name: 'Conversational Refinement' },
    ],
  },
];

export default function ClaudeHome() {
  const [generatedVariants, setGeneratedVariants] = useState<GeneratedVariant[]>([]);

  useEffect(() => {
    fetch('/api/eval-feedback')
      .then(r => r.json())
      .then(d => {
        if (d.generatedVariants) setGeneratedVariants(d.generatedVariants);
      })
      .catch(() => {});
  }, []);

  const getGeneratedForSystem = (systemName: string) =>
    generatedVariants.filter(g => g.system === systemName);

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12 text-center">
          <div className="flex justify-center gap-4 mb-8">
            <Link href="/" className="px-6 py-2 rounded-full font-bold text-gray-500 bg-white border hover:bg-gray-100 transition-colors">
              Gemini Prototypes
            </Link>
            <span className="px-6 py-2 rounded-full font-bold text-white bg-violet-600 shadow-md">
              Claude Prototypes
            </span>
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Claude Re-Vibed Prototypes</h1>
          <p className="text-xl text-gray-600 mb-6">HCI paper systems re-implemented and re-imagined by Claude.</p>
          <Link href="/claude/evaluation" className="inline-block bg-violet-600 text-white font-bold px-8 py-3 rounded-full hover:bg-violet-700 transition-colors shadow-md">
            View Evaluation Rubric & Rankings →
          </Link>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SYSTEMS.map(s => {
            const generated = getGeneratedForSystem(s.name);
            return (
              <div key={s.id} className="bg-white rounded-xl shadow border p-6 flex flex-col">
                <h2 className={`text-2xl font-bold mb-2 ${s.c1 === 'green' ? 'text-green-700' : s.c1 === 'blue' ? 'text-indigo-700' : 'text-red-700'}`}>{s.name}</h2>
                <p className="text-gray-700 mb-4 flex-1">{s.desc}</p>
                <div className="flex flex-wrap gap-2">
                  {s.v.map((v, i) => (
                    <Link
                      key={v.path}
                      href={`/${v.path}`}
                      className={`${i === 0 ? 'bg-gray-800 text-white hover:bg-gray-900' : 'bg-gray-100 text-gray-800 border hover:bg-gray-200'} px-3 py-1.5 rounded text-xs font-bold transition-all`}
                    >
                      {i === 0 ? 'Original: ' : 'Variant: '}{v.name}
                    </Link>
                  ))}
                  {generated.map(g => (
                    <a
                      key={g.slug}
                      href={g.route}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-violet-100 text-violet-800 border border-violet-300 hover:bg-violet-200 px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-1"
                      title={g.improvement}
                    >
                      <span className="inline-block w-2 h-2 bg-violet-500 rounded-full" />
                      Generated: {g.variant}
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
