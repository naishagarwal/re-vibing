/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import Link from 'next/link';

const SECTION_COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316'];
const ACTION_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  keep: { bg: 'bg-green-50', text: 'text-gray-800', label: 'Keep' },
  cut: { bg: 'bg-red-50', text: 'text-red-500 line-through', label: 'Cut' },
  add_broll: { bg: 'bg-blue-50', text: 'text-blue-700', label: 'B-Roll' },
  add_text: { bg: 'bg-purple-50', text: 'text-purple-700', label: 'Text' },
};

const PRESETS = [
  { label: 'Make it shorter', prompt: 'Cut any filler or repetitive sections. Keep it tight and punchy.' },
  { label: 'Add visuals', prompt: 'Add B-roll suggestions wherever the content could benefit from visual storytelling.' },
  { label: 'Make it professional', prompt: 'Add title cards and lower thirds. Structure it like a polished YouTube video.' },
  { label: 'Focus on story', prompt: 'Cut anything that doesn\'t advance the narrative arc. Keep emotional beats.' },
];

interface HistoryEntry {
  prompt: string;
  summary: string;
  edit: any;
  sections: any[];
}

export default function VideoDiffChat() {
  const [transcript, setTranscript] = useState('');
  const [userPrompt, setUserPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [sections, setSections] = useState<any[]>([]);
  const [currentEdit, setCurrentEdit] = useState<any>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [started, setStarted] = useState(false);

  const sendPrompt = async (promptText?: string) => {
    const p = promptText || userPrompt;
    if (!p || !transcript) return;
    setLoading(true);
    try {
      const res = await fetch('/api/claude/videodiff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript,
          mode: 'chat',
          refinement_prompt: p,
          current_edit: currentEdit,
        }),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setSections(json.sections);
      setCurrentEdit(json.edit);
      setHistory(prev => [...prev, {
        prompt: p,
        summary: json.summary || 'Edit applied.',
        edit: json.edit,
        sections: json.sections,
      }]);
      setStarted(true);
      setUserPrompt('');
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const revertTo = (idx: number) => {
    const entry = history[idx];
    setCurrentEdit(entry.edit);
    setSections(entry.sections);
    setHistory(prev => prev.slice(0, idx + 1));
  };

  return (
    <div className="bg-gray-100 min-h-screen p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <Link href="/claude" className="text-violet-600 hover:underline mb-4 block">← Back to Claude Prototypes</Link>
        <h1 className="text-3xl font-bold mb-2 text-indigo-800">VideoDiff: Conversational Refinement</h1>
        <p className="text-gray-600 mb-2">Iterative editing through natural language dialogue</p>
        <p className="mb-6 text-sm text-gray-500">
          <strong>Variant Design:</strong> Instead of browsing pre-generated alternatives, describe your editing
          vision in natural language. The AI creates an initial edit, then you refine iteratively through
          conversation. Each refinement builds on the previous version with a clear summary of changes.
        </p>

        {/* Transcript Input */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-3">Video Transcript</h2>
          <textarea
            value={transcript}
            onChange={e => setTranscript(e.target.value)}
            className="border p-3 w-full rounded h-28 resize-none text-sm"
            placeholder="e.g. Welcome to my vlog! Today we're going to explore Tokyo..."
            disabled={started}
          />
          {started && (
            <button
              onClick={() => { setStarted(false); setCurrentEdit(null); setHistory([]); setSections([]); }}
              className="text-xs text-red-500 hover:underline mt-2"
            >
              Reset &amp; start over
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: Chat History + Input */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {/* Preset buttons */}
            {!started && (
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-sm font-bold text-gray-700 mb-2">Quick Start Presets</p>
                <div className="grid grid-cols-2 gap-2">
                  {PRESETS.map((p, i) => (
                    <button
                      key={i}
                      onClick={() => sendPrompt(p.prompt)}
                      disabled={loading || !transcript}
                      className="text-xs text-left p-2 rounded bg-indigo-50 text-indigo-700 hover:bg-indigo-100 disabled:opacity-50 border border-indigo-200"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chat history */}
            <div className="bg-white rounded-lg shadow-sm flex-1 overflow-y-auto max-h-[500px]">
              {history.length === 0 && (
                <div className="p-6 text-center text-gray-400 text-sm">
                  Start by describing how you want to edit the video, or use a preset above.
                </div>
              )}
              {history.map((h, i) => (
                <div key={i} className="border-b last:border-b-0">
                  <div className="p-3 bg-indigo-50">
                    <p className="text-xs font-bold text-indigo-700">You (v{i + 1})</p>
                    <p className="text-sm text-gray-800">{h.prompt}</p>
                  </div>
                  <div className="p-3 bg-white">
                    <p className="text-xs font-bold text-gray-500">VideoDiff AI</p>
                    <p className="text-sm text-gray-700">{h.summary}</p>
                    {i < history.length - 1 && (
                      <button onClick={() => revertTo(i)} className="text-[10px] text-orange-600 hover:underline mt-1">
                        Revert to this version
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <textarea
                value={userPrompt}
                onChange={e => setUserPrompt(e.target.value)}
                className="border p-2 w-full rounded h-20 resize-none text-sm"
                placeholder={started ? 'Describe your next refinement...' : 'Describe how you want to edit this video...'}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendPrompt(); } }}
              />
              <div className="flex justify-between items-center mt-2">
                <span className="text-[10px] text-gray-400">Enter to send, Shift+Enter for newline</span>
                <button
                  onClick={() => sendPrompt()}
                  disabled={loading || !userPrompt || !transcript}
                  className="bg-indigo-600 text-white px-4 py-1.5 rounded text-sm hover:bg-indigo-700 disabled:opacity-50"
                >
                  {loading ? 'Thinking...' : started ? 'Refine' : 'Generate'}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Current Edit Preview */}
          <div className="lg:col-span-3">
            {currentEdit ? (
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-4 border-b bg-gray-50">
                  <h3 className="font-bold text-lg">{currentEdit.name}</h3>
                  <p className="text-sm text-gray-600">{currentEdit.description}</p>
                  <div className="flex gap-3 mt-1 text-xs text-gray-500">
                    <span>~{currentEdit.duration_pct}% of original</span>
                    <span>Version {history.length}</span>
                  </div>
                </div>

                {/* Timeline */}
                <div className="px-4 pt-3">
                  <div className="flex h-8 rounded overflow-hidden border">
                    {currentEdit.edits.map((edit: any, ei: number) => {
                      const secIdx = sections.findIndex((s: any) => s.id === edit.section_id);
                      const color = SECTION_COLORS[secIdx % SECTION_COLORS.length];
                      if (edit.action === 'cut') {
                        return <div key={ei} className="flex-1 bg-gray-200 flex items-center justify-center">
                          <span className="text-[10px] text-gray-400 line-through">{sections[secIdx]?.label}</span>
                        </div>;
                      }
                      return (
                        <div key={ei} className="flex-1 flex items-center justify-center relative" style={{ backgroundColor: color }}>
                          <span className="text-[10px] text-white font-bold truncate px-1">{sections[secIdx]?.label}</span>
                          {edit.action === 'add_broll' && <span className="absolute top-0 right-0 bg-blue-300 text-[8px] px-0.5 rounded-bl">B</span>}
                          {edit.action === 'add_text' && <span className="absolute top-0 right-0 bg-purple-300 text-[8px] px-0.5 rounded-bl">T</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Transcript Edits */}
                <div className="p-4 space-y-1">
                  {currentEdit.edits.map((edit: any, ei: number) => {
                    const secIdx = sections.findIndex((s: any) => s.id === edit.section_id);
                    const sec = sections[secIdx];
                    const style = ACTION_STYLES[edit.action] || ACTION_STYLES.keep;
                    return (
                      <div key={ei} className={`p-2 rounded text-sm ${style.bg} flex items-start gap-2`}>
                        <span className="shrink-0 w-5 h-5 rounded-full inline-flex items-center justify-center text-[10px] text-white font-bold" style={{ backgroundColor: SECTION_COLORS[secIdx % SECTION_COLORS.length] }}>
                          {sec?.id}
                        </span>
                        <div className="flex-1">
                          <span className="text-[10px] font-bold text-gray-500">{sec?.label} — {style.label}</span>
                          <p className={`text-xs mt-0.5 ${style.text}`}>{sec?.text}</p>
                          {edit.broll_keyword && <span className="text-[10px] text-blue-600 italic">[B-Roll: {edit.broll_keyword}]</span>}
                          {edit.text_effect && <span className="text-[10px] text-purple-600 italic">[{edit.text_effect}]</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm p-12 text-center text-gray-400">
                <p className="text-lg mb-2">No edit yet</p>
                <p className="text-sm">Enter a transcript and describe your editing vision to get started.</p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 p-4 bg-white rounded shadow text-sm text-gray-700">
          <strong>Design Decision:</strong> This variant replaces the original&apos;s <em>browse-and-select from
          pre-generated alternatives</em> with <em>iterative conversational refinement</em>. Instead of generating
          multiple options upfront, the user describes their editing intent in natural language and the AI produces
          a single edit, which the user then refines through dialogue. Each refinement builds on the previous version
          with an explicit change summary, creating a version history users can revert through. The tradeoff: users
          lose the ability to compare alternatives side-by-side, but gain precise control over individual edits and
          a more natural, directed exploration process. This follows the &quot;refine/recombine&quot; interaction
          from the paper but makes it the primary (rather than secondary) workflow.
        </div>
      </div>
    </div>
  );
}
