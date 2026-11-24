/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import Link from 'next/link';

const BEAT_CARDS = [
  { name: 'Calm Opening', icon: '🌅', fortune: 0.6, desc: 'Peaceful scene-setting' },
  { name: 'Rising Action', icon: '📈', fortune: 0.7, desc: 'Building momentum' },
  { name: 'Crisis', icon: '⚡', fortune: 0.15, desc: 'Major conflict or danger' },
  { name: 'Betrayal', icon: '🗡️', fortune: 0.1, desc: 'Trust is broken' },
  { name: 'Discovery', icon: '🔍', fortune: 0.65, desc: 'Key information revealed' },
  { name: 'Triumph', icon: '🏆', fortune: 0.95, desc: 'Victory or achievement' },
  { name: 'Loss', icon: '💔', fortune: 0.1, desc: 'Something precious is lost' },
  { name: 'Twist', icon: '🔄', fortune: 0.5, desc: 'Unexpected reversal' },
  { name: 'Resolution', icon: '🌟', fortune: 0.8, desc: 'Conflict is resolved' },
  { name: 'Cliffhanger', icon: '😱', fortune: 0.3, desc: 'Suspenseful ending' },
];

export default function TaleBrushCards() {
  const [protagonist, setProtagonist] = useState('Melissa');
  const [startingText, setStartingText] = useState('Melissa fought a dragon.');
  const [loading, setLoading] = useState(false);
  const [sentences, setSentences] = useState<string[]>([]);
  const [timeline, setTimeline] = useState<typeof BEAT_CARDS>([]);
  const addToTimeline = (card: typeof BEAT_CARDS[0]) => {
    if (timeline.length >= 6) return;
    setTimeline(t => [...t, card]);
  };

  const removeFromTimeline = (index: number) => {
    setTimeline(t => t.filter((_, i) => i !== index));
  };

  const generate = async () => {
    if (timeline.length < 2) return alert('Place at least 2 beat cards on the timeline.');
    setLoading(true);
    setSentences([]);
    try {
      const beats = timeline.map(c => c.name);
      const res = await fetch('/api/claude/talebrush', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          protagonist,
          starting_text: startingText,
          fortunes: timeline.map(c => c.fortune),
          mode: 'cards',
          beats,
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
        <h1 className="text-3xl font-bold mb-2 text-green-800">TaleBrush: Story Beat Cards</h1>
        <p className="text-gray-600 mb-2">
          <strong>Variant Design:</strong> Instead of sketching a continuous fortune line, drag narrative beat cards
          onto a timeline to structure the story.
        </p>
        <p className="text-sm text-gray-500 mb-6">
          Click cards below to add them to the timeline (max 6). Each card represents a narrative archetype.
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
            <label className="block text-sm font-semibold mb-2">Available Beat Cards (click to add)</label>
            <div className="flex flex-wrap gap-2">
              {BEAT_CARDS.map((card, i) => (
                <button
                  key={i}
                  onClick={() => addToTimeline(card)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 bg-white hover:border-green-400 hover:shadow-md transition-all text-sm"
                  title={card.desc}
                >
                  <span className="text-lg">{card.icon}</span>
                  <span className="font-semibold">{card.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Story Timeline ({timeline.length}/6)</label>
            <div className="min-h-[80px] border-2 border-dashed border-gray-300 rounded-lg p-4 flex gap-3 items-center bg-gray-50">
              {timeline.length === 0 && (
                <span className="text-gray-400 text-sm">Click cards above to build your story timeline...</span>
              )}
              {timeline.map((card, i) => (
                <div key={i} className="relative group">
                  {i > 0 && <span className="absolute -left-3 top-1/2 -translate-y-1/2 text-gray-300">→</span>}
                  <div
                    className={`flex flex-col items-center gap-1 px-4 py-3 rounded-lg border-2 shadow-sm cursor-pointer transition-all ${
                      card.fortune >= 0.5 ? 'border-green-300 bg-green-50' : 'border-red-300 bg-red-50'
                    } hover:shadow-md`}
                    onClick={() => removeFromTimeline(i)}
                    title="Click to remove"
                  >
                    <span className="text-2xl">{card.icon}</span>
                    <span className="text-xs font-bold text-gray-700">{card.name}</span>
                    <span className="text-[10px] text-gray-400">Beat {i + 1}</span>
                  </div>
                </div>
              ))}
            </div>

            {timeline.length > 0 && (
              <div className="mt-3 h-12 relative bg-white border rounded">
                <svg width="100%" height="48" viewBox={`0 0 ${timeline.length * 100} 48`} preserveAspectRatio="none">
                  <polyline
                    points={timeline.map((c, i) => `${i * 100 + 50},${48 - c.fortune * 44}`).join(' ')}
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="2"
                  />
                  {timeline.map((c, i) => (
                    <circle key={i} cx={i * 100 + 50} cy={48 - c.fortune * 44} r="4" fill={c.fortune >= 0.5 ? '#22c55e' : '#ef4444'} />
                  ))}
                </svg>
              </div>
            )}

            <button onClick={() => setTimeline([])} className="text-sm text-gray-500 underline mt-2">Clear Timeline</button>
          </div>

          <button onClick={generate} disabled={loading || timeline.length < 2} className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 disabled:opacity-50 font-bold w-fit">
            Generate Story
          </button>
          {loading && <p className="text-gray-500 animate-pulse">Generating story from beat cards...</p>}
        </div>

        {sentences.length > 0 && (
          <div className="bg-white p-6 rounded shadow-md">
            <h2 className="font-bold text-xl mb-4">Generated Story</h2>
            <p className="text-gray-500 italic mb-4">{startingText}</p>
            <div className="space-y-3">
              {sentences.map((s, i) => (
                <div key={i} className="p-4 border rounded flex items-start gap-3 bg-gray-50">
                  <div className="flex flex-col items-center shrink-0">
                    <span className="text-xl">{timeline[i]?.icon}</span>
                    <span className="text-[10px] font-bold text-gray-500 mt-1">{timeline[i]?.name}</span>
                  </div>
                  <span className="flex-1 text-gray-800">{s}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 p-4 bg-white rounded shadow text-sm text-gray-700">
          <strong>Design Decision:</strong> This variant replaces the continuous sketching interaction with discrete
          narrative beat cards. Rather than drawing a fortune curve, the writer assembles a sequence of archetypal
          story beats (Crisis, Triumph, Betrayal, etc.), each carrying an implicit fortune value. This trades the
          fluid expressiveness of sketching for the semantic clarity of named narrative structures. It is faster for
          writers who think in story structure terms but loses the fine-grained positional control of the original.
        </div>
      </div>
    </div>
  );
}
