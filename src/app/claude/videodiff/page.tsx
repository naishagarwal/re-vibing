/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import Link from 'next/link';

const ACTION_STYLES: Record<string, { bg: string; text: string; badge: string; label: string }> = {
  keep: { bg: 'bg-gray-50', text: 'text-gray-800', badge: '', label: '' },
  cut: { bg: 'bg-red-50', text: 'text-red-500 line-through', badge: 'bg-red-200 text-red-800', label: 'Cut' },
  add_broll: { bg: 'bg-blue-50', text: 'text-blue-700', badge: 'bg-blue-200 text-blue-800', label: '+B-Roll' },
  add_text: { bg: 'bg-purple-50', text: 'text-purple-700', badge: 'bg-purple-200 text-purple-800', label: '+Text' },
};

const SECTION_COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316'];

export default function ClaudeVideoDiff() {
  const [transcript, setTranscript] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [pinned, setPinned] = useState<Set<number>>(new Set());
  const [showSource, setShowSource] = useState(false);
  const [sortBy, setSortBy] = useState<'default' | 'duration' | 'cuts'>('default');

  const generate = async () => {
    if (!transcript) return;
    setLoading(true);
    setData(null);
    setPinned(new Set());
    try {
      const res = await fetch('/api/claude/videodiff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, mode: 'default' }),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setData(json);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const togglePin = (i: number) => {
    setPinned(prev => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i); else next.add(i);
      return next;
    });
  };

  const getSortedAlts = () => {
    if (!data) return [];
    const alts = data.alternatives.map((a: any, i: number) => ({ ...a, _idx: i }));
    if (sortBy === 'duration') alts.sort((a: any, b: any) => a.duration_pct - b.duration_pct);
    if (sortBy === 'cuts') alts.sort((a: any, b: any) => {
      const ac = a.edits.filter((e: any) => e.action === 'cut').length;
      const bc = b.edits.filter((e: any) => e.action === 'cut').length;
      return bc - ac;
    });
    alts.sort((a: any, b: any) => (pinned.has(b._idx) ? 1 : 0) - (pinned.has(a._idx) ? 1 : 0));
    return alts;
  };

  return (
    <div className="bg-gray-100 min-h-screen p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <Link href="/claude" className="text-violet-600 hover:underline mb-4 block">← Back to Claude Prototypes</Link>
        <h1 className="text-3xl font-bold mb-2 text-indigo-800">VideoDiff</h1>
        <p className="text-gray-600 mb-2">Human-AI Video Co-Creation with Alternatives</p>
        <p className="mb-6 text-sm text-gray-500">
          <strong>Original Design:</strong> Staged pipeline with source-anchored sections.
          AI generates 3 distinct editing alternatives with rough cuts, B-roll, and text effects.
          Timeline and transcript views show differences across alternatives using consistent color-coded sections.
        </p>

        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h2 className="text-xl font-semibold mb-3">Enter Raw Video Transcript</h2>
          <textarea
            value={transcript}
            onChange={e => setTranscript(e.target.value)}
            className="border p-3 w-full rounded h-32 resize-none text-sm"
            placeholder="e.g. Welcome to my vlog! Today we're going to explore Tokyo. First we visited the famous Shibuya crossing, it was absolutely incredible with all the people. Then we headed to a small ramen shop in a back alley..."
          />
          <button
            onClick={generate}
            disabled={loading}
            className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700 mt-3 disabled:opacity-50"
          >
            Generate Edit Alternatives
          </button>
          {loading && <p className="text-gray-500 mt-2 animate-pulse">Segmenting transcript and generating 3 editing alternatives...</p>}
        </div>

        {data && (
          <>
            {/* Controls */}
            <div className="flex items-center gap-4 mb-4 flex-wrap">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={showSource} onChange={() => setShowSource(!showSource)} />
                Show full source transcript
              </label>
              <span className="text-sm text-gray-500">Sort:</span>
              {(['default', 'duration', 'cuts'] as const).map(s => (
                <button key={s} onClick={() => setSortBy(s)} className={`text-xs px-3 py-1 rounded ${sortBy === s ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-700'}`}>
                  {s === 'default' ? 'Default' : s === 'duration' ? 'By Duration' : 'Most Cuts'}
                </button>
              ))}
            </div>

            {/* Section Legend */}
            <div className="bg-white p-4 rounded-lg shadow-sm mb-4">
              <h3 className="font-bold text-sm text-gray-700 mb-2">Source Sections</h3>
              <div className="flex flex-wrap gap-2">
                {data.sections.map((sec: any, i: number) => (
                  <span key={sec.id} className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full text-white" style={{ backgroundColor: SECTION_COLORS[i % SECTION_COLORS.length] }}>
                    S{sec.id}: {sec.label}
                  </span>
                ))}
              </div>
              {showSource && (
                <div className="mt-3 p-3 bg-gray-50 rounded text-sm text-gray-700 leading-relaxed">
                  {data.sections.map((sec: any, i: number) => (
                    <span key={sec.id} className="inline" style={{ borderBottom: `3px solid ${SECTION_COLORS[i % SECTION_COLORS.length]}` }}>
                      {sec.text}{' '}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Alternatives */}
            <div className="space-y-6">
              {getSortedAlts().map((alt: any) => {
                const idx = alt._idx;
                const isPinned = pinned.has(idx);
                return (
                  <div key={idx} className={`bg-white rounded-lg shadow-md border-l-4 overflow-hidden ${isPinned ? 'border-indigo-500' : 'border-gray-300'}`}>
                    {/* Header */}
                    <div className="p-4 flex items-start justify-between border-b bg-gray-50">
                      <div>
                        <h3 className="font-bold text-lg">{alt.name}</h3>
                        <p className="text-sm text-gray-600">{alt.description}</p>
                        <div className="flex gap-3 mt-1 text-xs text-gray-500">
                          <span>~{alt.duration_pct}% of original</span>
                          <span>{alt.edits.filter((e: any) => e.action === 'cut').length} cuts</span>
                          <span>{alt.edits.filter((e: any) => e.action === 'add_broll').length} B-roll</span>
                          <span>{alt.edits.filter((e: any) => e.action === 'add_text').length} text</span>
                        </div>
                      </div>
                      <button onClick={() => togglePin(idx)} className={`text-xs px-3 py-1 rounded ${isPinned ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-700'}`}>
                        {isPinned ? 'Pinned' : 'Pin'}
                      </button>
                    </div>

                    {/* Timeline */}
                    <div className="px-4 pt-3 pb-1">
                      <p className="text-xs font-semibold text-gray-500 mb-1">Timeline</p>
                      <div className="flex h-8 rounded overflow-hidden border">
                        {alt.edits.map((edit: any, ei: number) => {
                          const secIdx = data.sections.findIndex((s: any) => s.id === edit.section_id);
                          const color = SECTION_COLORS[secIdx % SECTION_COLORS.length];
                          if (edit.action === 'cut') {
                            return <div key={ei} className="flex-1 bg-gray-200 relative" title={`CUT: ${data.sections[secIdx]?.label}`}>
                              <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-[10px] text-gray-400 line-through">{data.sections[secIdx]?.label}</span>
                              </div>
                            </div>;
                          }
                          return (
                            <div key={ei} className="flex-1 relative flex items-center justify-center" style={{ backgroundColor: color }} title={`${edit.action.toUpperCase()}: ${data.sections[secIdx]?.label}`}>
                              <span className="text-[10px] text-white font-bold truncate px-1">{data.sections[secIdx]?.label}</span>
                              {edit.action === 'add_broll' && <span className="absolute top-0 right-0 bg-blue-300 text-[8px] px-0.5 rounded-bl">B</span>}
                              {edit.action === 'add_text' && <span className="absolute top-0 right-0 bg-purple-300 text-[8px] px-0.5 rounded-bl">T</span>}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Transcript */}
                    <div className="p-4">
                      <p className="text-xs font-semibold text-gray-500 mb-1">Transcript Edits</p>
                      <div className="space-y-1">
                        {alt.edits.map((edit: any, ei: number) => {
                          const secIdx = data.sections.findIndex((s: any) => s.id === edit.section_id);
                          const sec = data.sections[secIdx];
                          const style = ACTION_STYLES[edit.action] || ACTION_STYLES.keep;
                          return (
                            <div key={ei} className={`p-2 rounded text-sm ${style.bg} flex items-start gap-2`}>
                              <span className="shrink-0 w-5 h-5 rounded-full inline-flex items-center justify-center text-[10px] text-white font-bold" style={{ backgroundColor: SECTION_COLORS[secIdx % SECTION_COLORS.length] }}>
                                {sec?.id}
                              </span>
                              <span className={style.text}>{sec?.text}</span>
                              {style.label && <span className={`text-[10px] px-1.5 py-0.5 rounded shrink-0 ${style.badge}`}>{style.label}</span>}
                              {edit.broll_keyword && <span className="text-[10px] text-blue-600 italic shrink-0">[{edit.broll_keyword}]</span>}
                              {edit.text_effect && <span className="text-[10px] text-purple-600 italic shrink-0">[{edit.text_effect}]</span>}
                              {edit.note && <span className="text-[10px] text-gray-400 italic shrink-0">({edit.note})</span>}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        <div className="mt-8 p-4 bg-white rounded shadow text-sm text-gray-700">
          <strong>Design Decisions (from paper):</strong> VideoDiff uses a <em>staged pipeline</em> where
          editing decisions are separated into phases (rough cut → B-roll → text effects). Alternatives are
          <em>source-anchored</em>: sections are extracted once from the source transcript and applied across all
          variants, letting users see which parts each version keeps or drops. The timeline and transcript are
          <em>dual synchronized views</em> with consistent color coding per section. Users can sort, pin, and
          archive alternatives to manage the exploration space.
        </div>
      </div>
    </div>
  );
}
