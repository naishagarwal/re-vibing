/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import Link from 'next/link';

const PRESETS = [
  { label: 'Classic Hero Arc', desc: 'Start happy, face a terrible crisis, then triumph in the end' },
  { label: 'Tragedy', desc: 'Begin with hope, slowly things get worse and worse, ending in total despair' },
  { label: 'Mystery Unfold', desc: 'Start neutral, build suspense with strange events, have a shocking revelation, then resolve with understanding' },
  { label: 'Rags to Riches', desc: 'Start in misery, encounter a small bit of luck, then fortune grows and grows until a triumphant ending' },
];

export default function TaleBrushVoice() {
  const [protagonist, setProtagonist] = useState('Melissa');
  const [startingText, setStartingText] = useState('Melissa fought a dragon.');
  const [arcDescription, setArcDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [sentences, setSentences] = useState<string[]>([]);
  const [fortunes, setFortunes] = useState<number[]>([]);

  const generate = async () => {
    if (!arcDescription.trim()) return alert('Please describe the story arc.');
    setLoading(true);
    setSentences([]);
    setFortunes([]);
    try {
      const res = await fetch('/api/claude/talebrush', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          protagonist,
          starting_text: startingText,
          fortunes: [],
          mode: 'voice',
          arc_description: arcDescription,
        }),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setSentences(json.sentences);
      setFortunes(json.fortunes || json.sentences.map(() => 0.5));
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen p-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <Link href="/claude" className="text-violet-600 hover:underline mb-4 block">← Back to Claude Prototypes</Link>
        <h1 className="text-3xl font-bold mb-2 text-green-800">TaleBrush: Conversational Arc</h1>
        <p className="text-gray-600 mb-2">
          <strong>Variant Design:</strong> Instead of sketching or using sliders, describe the story arc in
          natural language. The AI interprets your description and generates both the story and the fortune visualization.
        </p>
        <p className="text-sm text-gray-500 mb-6">
          Type a description of how the story should unfold, or use a preset.
        </p>

        <div className="bg-white p-6 rounded shadow-md mb-8 flex flex-col gap-5">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-semibold mb-1">Protagonist</label>
              <input type="text" value={protagonist} onChange={e => setProtagonist(e.target.value)} className="border p-2 w-full rounded" />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-semibold mb-1">Starting Text</label>
              <input type="text" value={startingText} onChange={e => setStartingText(e.target.value)} className="border p-2 w-full rounded" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Describe the Story Arc</label>
            <textarea
              value={arcDescription}
              onChange={e => setArcDescription(e.target.value)}
              placeholder="e.g., 'Start happy, face a terrible crisis in the middle, then triumph at the end'"
              className="border p-3 w-full rounded h-24 resize-none"
            />
            <div className="flex flex-wrap gap-2 mt-2">
              {PRESETS.map(p => (
                <button
                  key={p.label}
                  onClick={() => setArcDescription(p.desc)}
                  className="text-xs px-3 py-1 rounded-full border bg-gray-50 hover:bg-green-50 hover:border-green-300 text-gray-600 transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <button onClick={generate} disabled={loading} className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 disabled:opacity-50 font-bold w-fit">
            Generate Story
          </button>
          {loading && <p className="text-gray-500 animate-pulse">Interpreting arc and generating story...</p>}
        </div>

        {sentences.length > 0 && (
          <>
            <div className="bg-white p-4 rounded shadow-md mb-4">
              <h3 className="text-sm font-bold text-gray-500 mb-2">Interpreted Fortune Arc</h3>
              <svg width="100%" height="80" viewBox="0 0 500 80" preserveAspectRatio="none" className="border rounded bg-gradient-to-b from-green-50 via-white to-red-50">
                <polyline
                  points={fortunes.map((f, i) => `${(i / (fortunes.length - 1 || 1)) * 480 + 10},${76 - f * 72}`).join(' ')}
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {fortunes.map((f, i) => (
                  <circle key={i} cx={(i / (fortunes.length - 1 || 1)) * 480 + 10} cy={76 - f * 72} r="5" fill="#6366f1" stroke="#fff" strokeWidth="2" />
                ))}
              </svg>
            </div>

            <div className="bg-white p-6 rounded shadow-md">
              <h2 className="font-bold text-xl mb-4">Generated Story</h2>
              <p className="text-gray-500 italic mb-4">{startingText}</p>
              <div className="space-y-3">
                {sentences.map((s, i) => (
                  <div key={i} className={`p-4 border rounded flex items-start justify-between gap-4 ${fortunes[i] >= 0.5 ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                    <span className="flex-1">{s}</span>
                    <span className="font-mono text-sm font-bold whitespace-nowrap">
                      {fortunes[i] >= 0.5 ? '↑' : '↓'} {(fortunes[i] || 0).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="mt-6 p-4 bg-white rounded shadow text-sm text-gray-700">
          <strong>Design Decision:</strong> This variant replaces the visual sketching metaphor entirely with natural
          language input. Instead of drawing a fortune curve, the writer describes the desired story arc in words.
          Claude interprets the description, generates both the story and the corresponding fortune values, and
          visualizes the resulting arc. This is the most accessible input method (no drawing skill needed) and allows
          for rich, nuanced arc descriptions. The tradeoff: the writer gives up direct spatial control, relying on
          the AI&apos;s interpretation of their words.
        </div>
      </div>
    </div>
  );
}
