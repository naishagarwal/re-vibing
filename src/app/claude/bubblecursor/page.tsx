/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

interface Target {
  x: number;
  y: number;
  id: number;
  r: number;
}

export default function ClaudeBubbleCursor() {
  const [pos, setPos] = useState({ x: 400, y: 300 });
  const [targets, setTargets] = useState<Target[]>([]);
  const [clicked, setClicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [goalId, setGoalId] = useState<number | null>(null);

  const generateTargets = useCallback(() => {
    const t: Target[] = [];
    for (let i = 0; i < 30; i++) {
      const r = 8 + Math.random() * 14;
      t.push({
        x: 40 + Math.random() * 720,
        y: 40 + Math.random() * 520,
        id: i,
        r,
      });
    }
    return t;
  }, []);

  useEffect(() => {
    const t = generateTargets();
    setTargets(t);
    setGoalId(t[Math.floor(Math.random() * t.length)].id);
  }, [generateTargets]);

  const { nearest, nearDist, secondDist } = (() => {
    let n: Target | null = null;
    let nd = Infinity;
    let sd = Infinity;
    targets.forEach(t => {
      const d = Math.hypot(t.x - pos.x, t.y - pos.y) - t.r;
      if (d < nd) { sd = nd; nd = d; n = t; }
      else if (d < sd) sd = d;
    });
    return { nearest: n as Target | null, nearDist: nd, secondDist: sd };
  })();

  const containDist = nearest ? Math.hypot(nearest.x - pos.x, nearest.y - pos.y) + nearest.r : 20;
  const bubbleR = nearest ? Math.max(containDist, Math.min(secondDist, (nearDist + secondDist) / 2)) : 20;

  const handleClick = () => {
    if (nearest && nearest.id === goalId) {
      setScore(s => s + 1);
      setClicked(nearest.id);
      setTimeout(() => {
        setClicked(null);
        setGoalId(targets[Math.floor(Math.random() * targets.length)].id);
      }, 300);
    }
  };

  const goal = targets.find(t => t.id === goalId);

  return (
    <div className="p-8 max-w-5xl mx-auto font-sans bg-gray-50 min-h-screen">
      <Link href="/claude" className="text-violet-600 mb-4 block hover:underline">← Back to Claude Prototypes</Link>
      <h1 className="text-3xl font-bold mb-2 text-red-700">BubbleCursor</h1>
      <p className="mb-2 text-gray-600">
        <strong>Original Design:</strong> The cursor&apos;s activation area dynamically resizes to always capture exactly one target.
        Based on Grossman & Balakrishnan (CHI 2005). The radius adjusts so the nearest target is fully enclosed
        while the second-nearest remains outside.
      </p>
      <p className="mb-6 text-sm text-gray-500">Click the <span className="text-green-600 font-bold">green target</span> to score. Score: <strong>{score}</strong></p>
      <svg
        width="800"
        height="600"
        className="border bg-white cursor-none shadow-sm block rounded"
        onMouseMove={e => setPos({ x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY })}
        onClick={handleClick}
      >
        {targets.map(t => (
          <circle
            key={t.id}
            cx={t.x}
            cy={t.y}
            r={t.r}
            fill={
              clicked === t.id ? '#fbbf24' :
              t.id === goalId ? '#22c55e' :
              t === nearest ? '#ef4444' : '#9ca3af'
            }
            stroke={t === nearest ? '#991b1b' : 'transparent'}
            strokeWidth={2}
          />
        ))}
        <circle
          cx={pos.x}
          cy={pos.y}
          r={bubbleR}
          fill="rgba(239,68,68,0.08)"
          stroke="rgba(239,68,68,0.5)"
          strokeWidth={1.5}
          strokeDasharray="6 3"
          pointerEvents="none"
        />
        <line x1={pos.x - 6} y1={pos.y} x2={pos.x + 6} y2={pos.y} stroke="#333" strokeWidth={1.5} pointerEvents="none" />
        <line x1={pos.x} y1={pos.y - 6} x2={pos.x} y2={pos.y + 6} stroke="#333" strokeWidth={1.5} pointerEvents="none" />
        {goal && (
          <circle cx={goal.x} cy={goal.y} r={goal.r + 6} fill="none" stroke="#22c55e" strokeWidth={2} strokeDasharray="4 2" />
        )}
      </svg>
      <div className="mt-4 p-4 bg-white rounded shadow text-sm text-gray-700">
        <strong>How it works:</strong> The bubble cursor maintains a circular activation area whose radius continuously
        adjusts based on the Voronoi-like partitioning of target space. The radius is set to fully contain the nearest
        target while remaining smaller than the distance to the second-nearest target&apos;s border. This guarantees
        exactly one target is selectable at any time, effectively increasing every target&apos;s size in motor space.
      </div>
    </div>
  );
}
