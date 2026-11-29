/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import Link from 'next/link';

const SECTION_COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316'];
const BROLL_ICONS: Record<string, string> = {
  city: '🏙️', food: '🍜', nature: '🌿', people: '👥', tech: '💻', travel: '✈️',
  default: '🎬',
};

function getBrollIcon(keyword: string) {
  const lower = (keyword || '').toLowerCase();
  for (const [key, icon] of Object.entries(BROLL_ICONS)) {
    if (lower.includes(key)) return icon;
  }
  return BROLL_ICONS.default;
}

export default function VideoDiffStoryboard() {
  const [transcript, setTranscript] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [selectedAlt, setSelectedAlt] = useState(0);

  const generate = async () => {
    if (!transcript) return;
    setLoading(true);
    setData(null);
    try {
      const res = await fetch('/api/claude/videodiff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, mode: 'default' }),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setData(json);
      setSelectedAlt(0);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const alt = data?.alternatives?.[selectedAlt];

  return (
    <div className="bg-gray-100 min-h-screen p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <Link href="/claude" className="text-violet-600 hover:underline mb-4 block">← Back to Claude Prototypes</Link>
        <h1 className="text-3xl font-bold mb-2 text-indigo-800">VideoDiff: Storyboard Grid</h1>
        <p className="text-gray-600 mb-2">Visual storyboard cards instead of linear timeline</p>
        <p className="mb-6 text-sm text-gray-500">
          <strong>Variant Design:</strong> Instead of the original&apos;s linear timeline + transcript dual view,
          this variant presents each section as a visual storyboard card in a grid layout. Each card shows
          the section content, its edit action, and B-roll/text suggestions as visual overlays. Users compare
          alternatives by switching tabs and scanning the grid spatially rather than scrolling linearly.
        </p>

        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h2 className="text-xl font-semibold mb-3">Enter Raw Video Transcript</h2>
          <textarea
            value={transcript}
            onChange={e => setTranscript(e.target.value)}
            className="border p-3 w-full rounded h-32 resize-none text-sm"
            placeholder="e.g. Welcome to my vlog! Today we're going to explore Tokyo..."
          />
          <button onClick={generate} disabled={loading} className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700 mt-3 disabled:opacity-50">
            Generate Storyboard Alternatives
          </button>
          {loading && <p className="text-gray-500 mt-2 animate-pulse">Generating visual storyboard alternatives...</p>}
        </div>

        {data && (
          <>
            {/* Alternative Tabs */}
            <div className="flex gap-2 mb-6">
              {data.alternatives.map((a: any, i: number) => (
                <button
                  key={i}
                  onClick={() => setSelectedAlt(i)}
                  className={`px-4 py-2 rounded-t-lg font-bold text-sm transition-all ${
                    selectedAlt === i
                      ? 'bg-white text-indigo-700 shadow-md border-t-2 border-indigo-500'
                      : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                  }`}
                >
                  {a.name}
                  <span className="ml-2 text-xs opacity-60">~{a.duration_pct}%</span>
                </button>
              ))}
            </div>

            {alt && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <p className="text-sm text-gray-600 mb-4">{alt.description}</p>

                {/* Storyboard Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {alt.edits.map((edit: any, ei: number) => {
                    const secIdx = data.sections.findIndex((s: any) => s.id === edit.section_id);
                    const sec = data.sections[secIdx];
                    const color = SECTION_COLORS[secIdx % SECTION_COLORS.length];
                    const isCut = edit.action === 'cut';
                    const isBroll = edit.action === 'add_broll';
                    const isText = edit.action === 'add_text';

                    return (
                      <div
                        key={ei}
                        className={`relative rounded-lg border-2 overflow-hidden transition-all ${
                          isCut ? 'opacity-40 border-red-300 bg-red-50' : 'border-gray-200 hover:shadow-lg hover:scale-[1.02]'
                        }`}
                      >
                        {/* Card Header - visual strip */}
                        <div className="h-20 flex items-center justify-center relative" style={{ backgroundColor: isCut ? '#fecaca' : color }}>
                          {isCut && <span className="text-3xl">✂️</span>}
                          {isBroll && <span className="text-4xl">{getBrollIcon(edit.broll_keyword)}</span>}
                          {isText && <span className="text-2xl font-black text-white drop-shadow">Aa</span>}
                          {!isCut && !isBroll && !isText && <span className="text-2xl text-white/80">▶</span>}

                          <span className="absolute top-1 left-1 text-[10px] bg-black/40 text-white px-1.5 py-0.5 rounded">
                            S{sec?.id}
                          </span>
                          <span className="absolute top-1 right-1 text-[10px] bg-black/40 text-white px-1.5 py-0.5 rounded">
                            {edit.action === 'keep' ? 'KEEP' : edit.action === 'cut' ? 'CUT' : edit.action === 'add_broll' ? 'B-ROLL' : 'TEXT'}
                          </span>
                        </div>

                        {/* Card Body */}
                        <div className="p-3">
                          <p className="font-bold text-xs text-gray-800 mb-1">{sec?.label}</p>
                          <p className={`text-xs leading-relaxed ${isCut ? 'line-through text-gray-400' : 'text-gray-600'}`}>
                            {sec?.text?.slice(0, 100)}{sec?.text?.length > 100 ? '...' : ''}
                          </p>
                          {isBroll && edit.broll_keyword && (
                            <p className="mt-2 text-[10px] bg-blue-100 text-blue-700 px-2 py-1 rounded inline-block">
                              B-Roll: {edit.broll_keyword}
                            </p>
                          )}
                          {isText && edit.text_effect && (
                            <p className="mt-2 text-[10px] bg-purple-100 text-purple-700 px-2 py-1 rounded inline-block">
                              {edit.text_effect}
                            </p>
                          )}
                          {edit.note && <p className="mt-1 text-[10px] text-gray-400 italic">{edit.note}</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Summary Stats */}
                <div className="mt-6 flex gap-6 text-sm text-gray-600 border-t pt-4">
                  <span>Sections kept: <strong>{alt.edits.filter((e: any) => e.action !== 'cut').length}/{alt.edits.length}</strong></span>
                  <span>B-Roll inserts: <strong>{alt.edits.filter((e: any) => e.action === 'add_broll').length}</strong></span>
                  <span>Text effects: <strong>{alt.edits.filter((e: any) => e.action === 'add_text').length}</strong></span>
                  <span>Est. duration: <strong>~{alt.duration_pct}%</strong></span>
                </div>
              </div>
            )}
          </>
        )}

        <div className="mt-8 p-4 bg-white rounded shadow text-sm text-gray-700">
          <strong>Design Decision:</strong> This variant replaces the original&apos;s linear timeline + transcript dual
          view with a <em>spatial storyboard grid</em>. Each section becomes a visual card with an iconic header
          (color-coded section strip, B-roll emoji, text overlay indicator, or cut scissors). This leverages spatial
          memory and visual scanning: users can spot patterns in an edit (e.g. &quot;lots of B-roll in the middle,
          cuts at the end&quot;) at a glance. The tradeoff: the grid loses the temporal ordering emphasis of a timeline,
          and comparing two alternatives requires tab-switching rather than side-by-side viewing.
        </div>
      </div>
    </div>
  );
}
