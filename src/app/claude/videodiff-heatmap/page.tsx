/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import Link from 'next/link';

const ACTION_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  keep: { bg: '#d1fae5', text: '#065f46', label: 'Keep' },
  cut: { bg: '#fecaca', text: '#991b1b', label: 'Cut' },
  add_broll: { bg: '#bfdbfe', text: '#1e40af', label: 'B-Roll' },
  add_text: { bg: '#e9d5ff', text: '#6b21a8', label: 'Text' },
};

export default function VideoDiffHeatmap() {
  const [transcript, setTranscript] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number } | null>(null);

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
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const getAgreement = (secIdx: number) => {
    if (!data) return '';
    const actions = data.alternatives.map((a: any) => {
      const edit = a.edits.find((e: any) => e.section_id === data.sections[secIdx].id);
      return edit?.action || 'keep';
    });
    const allSame = actions.every((a: string) => a === actions[0]);
    if (allSame) return actions[0] === 'keep' ? 'unanimous-keep' : 'unanimous-other';
    return 'divergent';
  };

  return (
    <div className="bg-gray-100 min-h-screen p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <Link href="/claude" className="text-violet-600 hover:underline mb-4 block">← Back to Claude Prototypes</Link>
        <h1 className="text-3xl font-bold mb-2 text-indigo-800">VideoDiff: Diff Heatmap</h1>
        <p className="text-gray-600 mb-2">Matrix view comparing all alternatives at once</p>
        <p className="mb-6 text-sm text-gray-500">
          <strong>Variant Design:</strong> Instead of viewing alternatives one at a time, this variant displays a
          matrix where rows are transcript sections and columns are alternatives. Each cell is color-coded by
          edit action, making it easy to spot where alternatives agree or diverge at a glance.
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
            Generate Heatmap View
          </button>
          {loading && <p className="text-gray-500 mt-2 animate-pulse">Generating alternatives for heatmap comparison...</p>}
        </div>

        {data && (
          <>
            {/* Legend */}
            <div className="flex gap-4 mb-4 flex-wrap items-center">
              <span className="text-sm font-bold text-gray-700">Legend:</span>
              {Object.entries(ACTION_COLORS).map(([action, style]) => (
                <span key={action} className="flex items-center gap-1 text-xs">
                  <span className="w-4 h-4 rounded" style={{ backgroundColor: style.bg, border: '1px solid #ccc' }} />
                  {style.label}
                </span>
              ))}
              <span className="text-xs text-gray-400 ml-4">★ = all alternatives agree on this section</span>
            </div>

            {/* Heatmap Matrix */}
            <div className="bg-white rounded-lg shadow-md overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="p-3 text-left text-sm font-bold text-gray-700 border-b min-w-[200px]">Section</th>
                    {data.alternatives.map((alt: any, ci: number) => (
                      <th key={ci} className="p-3 text-center text-sm font-bold text-gray-700 border-b border-l min-w-[180px]">
                        <div>{alt.name}</div>
                        <div className="text-[10px] font-normal text-gray-400">~{alt.duration_pct}%</div>
                      </th>
                    ))}
                    <th className="p-3 text-center text-sm font-bold text-gray-700 border-b border-l w-24">Consensus</th>
                  </tr>
                </thead>
                <tbody>
                  {data.sections.map((sec: any, ri: number) => {
                    const agreement = getAgreement(ri);
                    return (
                      <tr key={sec.id} className={`${agreement === 'divergent' ? 'bg-yellow-50/30' : ''}`}>
                        <td className="p-3 border-b">
                          <p className="font-bold text-xs text-gray-800">S{sec.id}: {sec.label}</p>
                          <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">{sec.text?.slice(0, 80)}{sec.text?.length > 80 ? '...' : ''}</p>
                        </td>
                        {data.alternatives.map((alt: any, ci: number) => {
                          const edit = alt.edits.find((e: any) => e.section_id === sec.id);
                          const action = edit?.action || 'keep';
                          const style = ACTION_COLORS[action] || ACTION_COLORS.keep;
                          const isHovered = hoveredCell?.row === ri && hoveredCell?.col === ci;
                          return (
                            <td
                              key={ci}
                              className="p-2 border-b border-l text-center relative cursor-pointer transition-all"
                              style={{ backgroundColor: style.bg }}
                              onMouseEnter={() => setHoveredCell({ row: ri, col: ci })}
                              onMouseLeave={() => setHoveredCell(null)}
                            >
                              <span className="font-bold text-xs" style={{ color: style.text }}>
                                {style.label}
                              </span>
                              {edit?.broll_keyword && <div className="text-[10px] text-blue-600 mt-0.5">{edit.broll_keyword}</div>}
                              {edit?.text_effect && <div className="text-[10px] text-purple-600 mt-0.5">{edit.text_effect}</div>}
                              {isHovered && edit?.note && (
                                <div className="absolute z-10 bottom-full left-1/2 -translate-x-1/2 mb-1 bg-gray-900 text-white text-[10px] px-2 py-1 rounded shadow-lg whitespace-nowrap max-w-[200px]">
                                  {edit.note}
                                </div>
                              )}
                            </td>
                          );
                        })}
                        <td className="p-2 border-b border-l text-center">
                          {agreement === 'unanimous-keep' && <span className="text-green-600 text-sm" title="All keep">★</span>}
                          {agreement === 'unanimous-other' && <span className="text-orange-500 text-sm" title="All agree (non-keep)">★</span>}
                          {agreement === 'divergent' && <span className="text-yellow-500 text-sm" title="Alternatives disagree">⚡</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Divergence Summary */}
            <div className="mt-4 bg-white rounded-lg shadow-sm p-4">
              <h3 className="font-bold text-sm text-gray-700 mb-2">Divergence Analysis</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                {data.sections.map((sec: any, ri: number) => {
                  const agreement = getAgreement(ri);
                  if (agreement !== 'divergent') return null;
                  const actions = data.alternatives.map((a: any) => {
                    const edit = a.edits.find((e: any) => e.section_id === sec.id);
                    return { name: a.name, action: edit?.action || 'keep' };
                  });
                  return (
                    <div key={sec.id} className="p-3 bg-yellow-50 border border-yellow-200 rounded">
                      <p className="font-bold text-xs text-yellow-800 mb-1">S{sec.id}: {sec.label}</p>
                      {actions.map((a: any, ai: number) => (
                        <p key={ai} className="text-[11px] text-gray-600">{a.name}: <span className="font-bold">{a.action}</span></p>
                      ))}
                    </div>
                  );
                }).filter(Boolean)}
                {data.sections.every((_: any, ri: number) => getAgreement(ri) !== 'divergent') && (
                  <p className="text-gray-400 col-span-3">All alternatives agree on every section.</p>
                )}
              </div>
            </div>
          </>
        )}

        <div className="mt-8 p-4 bg-white rounded shadow text-sm text-gray-700">
          <strong>Design Decision:</strong> This variant replaces the original&apos;s sequential per-alternative view
          with a <em>comparison matrix</em> (sections × alternatives). Each cell is color-coded by action type,
          creating a visual heatmap. A &quot;Consensus&quot; column highlights where alternatives agree (★) versus
          diverge (⚡), immediately directing attention to the interesting editorial decisions. The tradeoff:
          the matrix shows less detail per cell (no full transcript text) and requires horizontal space that
          can overflow on mobile, but it enables simultaneous comparison of all alternatives in one view.
        </div>
      </div>
    </div>
  );
}
