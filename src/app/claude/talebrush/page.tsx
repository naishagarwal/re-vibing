/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useRef, MouseEvent } from 'react';
import Link from 'next/link';

export default function ClaudeTaleBrush() {
  const [protagonist, setProtagonist] = useState('Melissa');
  const [startingText, setStartingText] = useState('Melissa fought a dragon.');
  const [loading, setLoading] = useState(false);
  const [sentences, setSentences] = useState<{ text: string; fortune: number }[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [points, setPoints] = useState<{ x: number; y: number; width: number }[]>([]);
  const [surprise, setSurprise] = useState(0.5);
  const [history, setHistory] = useState<{ sentences: { text: string; fortune: number }[]; points: { x: number; y: number }[] }[]>([]);
  const lastTime = useRef(Date.now());

  const W = 700;
  const H = 250;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const redraw = (pts: { x: number; y: number; width: number }[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, W, H);

    // grid lines
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) {
      const y = (H / 5) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    for (let i = 1; i <= 5; i++) {
      const x = (W / 5) * i;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // history arcs in low opacity
    history.forEach(h => {
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(99,102,241,0.15)';
      ctx.lineWidth = 2;
      h.points.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    });

    // current sketch with variable width
    if (pts.length > 1) {
      for (let i = 1; i < pts.length; i++) {
        ctx.beginPath();
        ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
        ctx.lineTo(pts[i].x, pts[i].y);
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = pts[i].width;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }

    // generated fortune dots
    if (sentences.length > 0) {
      sentences.forEach((s, i) => {
        const x = (W / sentences.length) * i + W / (sentences.length * 2);
        const y = H - s.fortune * H;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#6366f1';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
      // connect dots
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(99,102,241,0.6)';
      ctx.lineWidth = 2;
      sentences.forEach((s, i) => {
        const x = (W / sentences.length) * i + W / (sentences.length * 2);
        const y = H - s.fortune * H;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
  };

  const clearCanvas = () => {
    setPoints([]);
    setSentences([]);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, W, H);
    redraw([]);
  };

  const handleMouseDown = (e: MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    setSentences([]);
    const rect = canvasRef.current!.getBoundingClientRect();
    lastTime.current = Date.now();
    const p = [{ x: e.clientX - rect.left, y: e.clientY - rect.top, width: 4 }];
    setPoints(p);
    redraw(p);
  };

  const handleMouseMove = (e: MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (points.length > 0 && x <= points[points.length - 1].x) return;

    const now = Date.now();
    const dt = now - lastTime.current;
    lastTime.current = now;
    const speed = dt > 0 ? Math.min(1, 10 / dt) : 0.5;
    const lineWidth = 2 + (1 - speed) * 12;

    const newPoints = [...points, { x, y, width: lineWidth }];
    setPoints(newPoints);
    redraw(newPoints);
  };

  const generate = async () => {
    if (points.length < 10) return alert('Please sketch a longer curve left to right.');

    const numSentences = 5;
    const fortunes: number[] = [];
    for (let i = 0; i < numSentences; i++) {
      const targetX = (W / numSentences) * i + W / (numSentences * 2);
      let closest = points[0];
      let minDist = Math.abs(points[0].x - targetX);
      for (const p of points) {
        if (Math.abs(p.x - targetX) < minDist) {
          minDist = Math.abs(p.x - targetX);
          closest = p;
        }
      }
      fortunes.push(Math.max(0, Math.min(1, 1 - closest.y / H)));
    }

    setLoading(true);
    setSentences([]);
    try {
      const res = await fetch('/api/claude/talebrush', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ protagonist, starting_text: startingText, fortunes, surprise }),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);

      const newSentences = json.sentences.map((t: string, i: number) => ({ text: t, fortune: fortunes[i] }));
      setSentences(newSentences);
      setHistory(h => [...h, { sentences: newSentences, points: points.map(p => ({ x: p.x, y: p.y })) }]);
      redraw(points);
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
        <h1 className="text-3xl font-bold mb-2 text-green-800">TaleBrush</h1>
        <p className="text-gray-600 mb-2">
          <strong>Original Design:</strong> Sketch a fortune arc to control the protagonist&apos;s fortune across generated story sentences.
          Based on Chung et al. (CHI 2022).
        </p>
        <p className="text-sm text-gray-500 mb-6">
          Draw left-to-right: top = good fortune, bottom = bad fortune. Drawing speed controls tolerance (thick = loose, thin = tight).
        </p>

        <div className="bg-white p-6 rounded shadow-md mb-8 flex flex-col gap-5">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-semibold mb-1">Protagonist Name</label>
              <input type="text" value={protagonist} onChange={e => setProtagonist(e.target.value)} className="border p-2 w-full rounded" />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-semibold mb-1">Starting Text</label>
              <input type="text" value={startingText} onChange={e => setStartingText(e.target.value)} className="border p-2 w-full rounded" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Fortune Arc (sketch left → right)</label>
            <div className="relative rounded-lg border-2 border-gray-300 overflow-hidden" style={{ width: W, height: H, background: 'linear-gradient(to bottom, #dcfce7 0%, #ffffff 50%, #fee2e2 100%)' }}>
              <canvas
                ref={canvasRef}
                width={W}
                height={H}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={() => setIsDrawing(false)}
                onMouseLeave={() => setIsDrawing(false)}
                className="cursor-crosshair absolute top-0 left-0"
              />
              <span className="absolute top-1 left-2 text-xs text-green-700 font-bold pointer-events-none">Good Fortune</span>
              <span className="absolute bottom-1 left-2 text-xs text-red-700 font-bold pointer-events-none">Bad Fortune</span>
              {[1, 2, 3, 4].map(i => (
                <span key={i} className="absolute text-[10px] text-gray-400 pointer-events-none" style={{ bottom: 2, left: `${(i / 5) * 100}%`, transform: 'translateX(-50%)' }}>
                  S{i}
                </span>
              ))}
            </div>
            <div className="flex gap-4 mt-2 items-center">
              <button onClick={clearCanvas} className="text-sm text-gray-500 underline">Clear</button>
              <div className="flex items-center gap-2 ml-auto">
                <label className="text-sm text-gray-600">Surprise:</label>
                <input type="range" min="0" max="1" step="0.1" value={surprise} onChange={e => setSurprise(Number(e.target.value))} className="w-24" />
                <span className="text-sm font-mono w-8">{surprise.toFixed(1)}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3 items-center">
            <button onClick={generate} disabled={loading} className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 disabled:opacity-50 font-bold">
              Generate Story
            </button>
            {history.length > 0 && (
              <span className="text-xs text-gray-400">{history.length} generation(s) in history</span>
            )}
          </div>
          {loading && <p className="text-gray-500 animate-pulse">Generating story based on fortune curve...</p>}
        </div>

        {sentences.length > 0 && (
          <div className="bg-white p-6 rounded shadow-md">
            <h2 className="font-bold text-xl mb-4">Generated Story</h2>
            <p className="text-gray-500 italic mb-4">{startingText}</p>
            <div className="space-y-3">
              {sentences.map((s, i) => (
                <div key={i} className={`p-4 border rounded flex items-start justify-between gap-4 ${s.fortune >= 0.5 ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                  <span className="flex-1">{s.text}</span>
                  <span className="font-mono text-sm font-bold whitespace-nowrap">
                    {s.fortune >= 0.5 ? '↑' : '↓'} {s.fortune.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 p-4 bg-white rounded shadow text-sm text-gray-700">
          <strong>How it works:</strong> Following the TaleBrush paper, you draw a fortune arc where the y-position
          encodes the protagonist&apos;s fortune (high = good, low = bad) and the x-position maps to chronological
          story position. Drawing speed controls the tolerance envelope (draw slowly for tighter control). The sketch
          is sampled at 5 sentence positions and sent to Claude, which generates story sentences matching each
          fortune target. Generated results are overlaid on the canvas as blue dots. Previous generations appear as
          faded arcs for comparison.
        </div>
      </div>
    </div>
  );
}
