/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import Link from 'next/link';

const EMOTIONS = [
  { name: 'Joy', color: '#facc15', bg: 'bg-yellow-50', border: 'border-yellow-300' },
  { name: 'Tension', color: '#ef4444', bg: 'bg-red-50', border: 'border-red-300' },
  { name: 'Sadness', color: '#3b82f6', bg: 'bg-blue-50', border: 'border-blue-300' },
  { name: 'Mystery', color: '#8b5cf6', bg: 'bg-purple-50', border: 'border-purple-300' },
];

const NUM_BEATS = 5;

export default function TaleBrushPalette() {
  const [protagonist, setProtagonist] = useState('Melissa');
  const [startingText, setStartingText] = useState('Melissa fought a dragon.');
  const [loading, setLoading] = useState(false);
  const [sentences, setSentences] = useState<string[]>([]);
  const [grid, setGrid] = useState<number[][]>(
    Array.from({ length: NUM_BEATS }, () => EMOTIONS.map(() => 0.5))
  );

  const updateCell = (beat: number, emotion: number, value: number) => {
    setGrid(g => {
      const copy = g.map(r => [...r]);
      copy[beat][emotion] = value;
      return copy;
    });
  };

  const generate = async () => {
    setLoading(true);
    setSentences([]);
    try {
      const emotionTargets = grid.map((row, i) => {
        const obj: any = {};
        EMOTIONS.forEach((e, j) => {
          obj[e.name] = row[j].toFixed(2);
        });
        return `Beat ${i + 1}: ${JSON.stringify(obj)}`;
      });

      const res = await fetch('/api/claude/talebrush', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          protagonist,
          starting_text: startingText,
          fortunes: grid.map(row => row[0]),
          mode: 'palette',
          emotions: emotionTargets,
        }),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setSentences(json.sentences);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <Link href="/claude" className="text-violet-600 hover:underline mb-4 block">← Back to Claude Prototypes</Link>
        <h1 className="text-3xl font-bold mb-2 text-green-800">TaleBrush: Emotion Palette</h1>
        <p className="text-gray-600 mb-2">
          <strong>Variant Design:</strong> Instead of a single fortune line, control multiple emotional dimensions
          per story beat using a color-coded palette grid.
        </p>
        <p className="text-sm text-gray-500 mb-6">
          Adjust sliders for Joy, Tension, Sadness, and Mystery at each beat to shape the story&apos;s emotional arc.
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
            <label className="block text-sm font-semibold mb-3">Emotion Palette (per beat)</label>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="p-2 text-left text-sm text-gray-500">Beat</th>
                    {EMOTIONS.map(e => (
                      <th key={e.name} className="p-2 text-center text-sm font-bold" style={{ color: e.color }}>
                        {e.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {grid.map((row, bi) => (
                    <tr key={bi} className="border-t">
                      <td className="p-2 font-mono text-sm text-gray-500">S{bi + 1}</td>
                      {row.map((val, ei) => (
                        <td key={ei} className="p-2 text-center">
                          <div className="flex flex-col items-center gap-1">
                            <input
                              type="range"
                              min="0"
                              max="1"
                              step="0.1"
                              value={val}
                              onChange={e => updateCell(bi, ei, Number(e.target.value))}
                              className="w-20"
                              style={{ accentColor: EMOTIONS[ei].color }}
                            />
                            <div
                              className="w-8 h-4 rounded"
                              style={{ backgroundColor: EMOTIONS[ei].color, opacity: val }}
                            />
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex gap-2 mt-3">
              {['Rising Tension', 'Joyful Arc', 'Mystery Build'].map(preset => (
                <button
                  key={preset}
                  onClick={() => {
                    if (preset === 'Rising Tension') {
                      setGrid([[0.7, 0.1, 0.1, 0.2], [0.5, 0.3, 0.2, 0.3], [0.2, 0.7, 0.3, 0.4], [0.1, 0.9, 0.5, 0.5], [0.6, 0.4, 0.2, 0.3]]);
                    } else if (preset === 'Joyful Arc') {
                      setGrid([[0.8, 0.1, 0.1, 0.1], [0.9, 0.0, 0.0, 0.2], [0.5, 0.3, 0.3, 0.3], [0.7, 0.1, 0.1, 0.4], [1.0, 0.0, 0.0, 0.1]]);
                    } else {
                      setGrid([[0.4, 0.2, 0.1, 0.5], [0.3, 0.3, 0.2, 0.7], [0.2, 0.5, 0.3, 0.9], [0.5, 0.4, 0.4, 0.8], [0.7, 0.2, 0.2, 0.4]]);
                    }
                  }}
                  className="text-xs px-3 py-1 rounded border bg-gray-50 hover:bg-gray-100 text-gray-600"
                >
                  Preset: {preset}
                </button>
              ))}
            </div>
          </div>

          <button onClick={generate} disabled={loading} className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 disabled:opacity-50 font-bold w-fit">
            Generate Story
          </button>
          {loading && <p className="text-gray-500 animate-pulse">Generating multi-emotion story...</p>}
        </div>

        {sentences.length > 0 && (
          <div className="bg-white p-6 rounded shadow-md">
            <h2 className="font-bold text-xl mb-4">Generated Story</h2>
            <p className="text-gray-500 italic mb-4">{startingText}</p>
            <div className="space-y-3">
              {sentences.map((s, i) => (
                <div key={i} className="p-4 border rounded bg-gray-50 flex items-start gap-4">
                  <div className="flex gap-1 shrink-0">
                    {grid[i]?.map((val, ei) => (
                      <div key={ei} className="w-3 h-8 rounded-sm" style={{ backgroundColor: EMOTIONS[ei].color, opacity: val }} title={`${EMOTIONS[ei].name}: ${val}`} />
                    ))}
                  </div>
                  <span className="flex-1 text-gray-800">{s}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 p-4 bg-white rounded shadow text-sm text-gray-700">
          <strong>Design Decision:</strong> The original TaleBrush uses a single fortune dimension controlled via line sketching.
          This variant replaces it with a multi-dimensional emotion palette where Joy, Tension, Sadness, and Mystery
          can each be independently set per story beat. This provides more precise emotional control but sacrifices the
          fluid, holistic nature of sketching. The grid interface trades expressiveness for explicit parametric control.
        </div>
      </div>
    </div>
  );
}
