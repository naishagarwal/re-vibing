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

export default function BubbleCursorGravity() {
  const [pos, setPos] = useState({ x: 400, y: 300 });
  const [targets, setTargets] = useState<Target[]>([]);
  const [score, setScore] = useState(0);
  const [goalId, setGoalId] = useState<number | null>(null);
  const [clicked, setClicked] = useState<number | null>(null);

  const generateTargets = useCallback(() => {
    const t: Target[] = [];
    for (let i = 0; i < 30; i++) {
      t.push({ x: 40 + Math.random() * 720, y: 40 + Math.random() * 520, id: i, r: 10 + Math.random() * 10 });
    }
    return t;
  }, []);

  useEffect(() => {
    const t = generateTargets();
    setTargets(t);
    setGoalId(t[Math.floor(Math.random() * t.length)].id);
  }, [generateTargets]);

  const PULL_RADIUS = 120;
  const PULL_STRENGTH = 0.45;

  const getDrawPos = (t: Target) => {
    const d = Math.hypot(t.x - pos.x, t.y - pos.y);
    if (d > PULL_RADIUS || d === 0) return { cx: t.x, cy: t.y };
    const pull = PULL_STRENGTH * (1 - d / PULL_RADIUS);
    return {
      cx: t.x + (pos.x - t.x) * pull,
      cy: t.y + (pos.y - t.y) * pull,
    };
  };

  const nearest = (() => {
    let n: Target | null = null;
    let nd = Infinity;
    targets.forEach(t => {
      const dp = getDrawPos(t);
      const d = Math.hypot(dp.cx - pos.x, dp.cy - pos.y);
      if (d < nd) { nd = d; n = t; }
    });
    return n as Target | null;
  })();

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
      <h1 className="text-3xl font-bold mb-2 text-red-700">BubbleCursor: Gravity Wells</h1>
      <p className="mb-2 text-gray-600">
        <strong>Variant Design:</strong> Instead of the cursor expanding, targets are magnetically attracted toward the cursor.
        The cursor stays a standard crosshair while nearby targets drift closer, making them easier to click.
      </p>
      <p className="mb-6 text-sm text-gray-500">Click the <span className="text-green-600 font-bold">green target</span> to score. Score: <strong>{score}</strong></p>
      <svg
        width="800"
        height="600"
        className="border bg-white cursor-crosshair shadow-sm block rounded"
        onMouseMove={e => setPos({ x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY })}
        onClick={handleClick}
      >
        <circle cx={pos.x} cy={pos.y} r={PULL_RADIUS} fill="none" stroke="rgba(99,102,241,0.15)" strokeWidth={1} strokeDasharray="4 4" pointerEvents="none" />
        {targets.map(t => {
          const dp = getDrawPos(t);
          const d = Math.hypot(t.x - pos.x, t.y - pos.y);
          const inField = d < PULL_RADIUS;
          return (
            <g key={t.id}>
              {inField && (
                <line x1={t.x} y1={t.y} x2={dp.cx} y2={dp.cy} stroke="rgba(99,102,241,0.2)" strokeWidth={1} />
              )}
              <circle
                cx={dp.cx}
                cy={dp.cy}
                r={t.r}
                fill={
                  clicked === t.id ? '#fbbf24' :
                  t.id === goalId ? '#22c55e' :
                  t === nearest ? '#ef4444' : '#9ca3af'
                }
                className="transition-all duration-75"
              />
            </g>
          );
        })}
        <line x1={pos.x - 8} y1={pos.y} x2={pos.x + 8} y2={pos.y} stroke="#333" strokeWidth={1.5} pointerEvents="none" />
        <line x1={pos.x} y1={pos.y - 8} x2={pos.x} y2={pos.y + 8} stroke="#333" strokeWidth={1.5} pointerEvents="none" />
        {goal && (
          <circle cx={goal.x} cy={goal.y} r={goal.r + 6} fill="none" stroke="#22c55e" strokeWidth={2} strokeDasharray="4 2" />
        )}
      </svg>
      <div className="mt-4 p-4 bg-white rounded shadow text-sm text-gray-700">
        <strong>Design Decision:</strong> Rather than modifying the cursor, this variant modifies the targets.
        Objects within a 120px gravity radius are pulled toward the cursor position proportionally to their proximity.
        This achieves the same Fitts&apos; Law benefit (reducing effective distance A) while keeping the cursor visually
        clean and unobtrusive. The tradeoff: targets shifting position can be disorienting in dense layouts.
      </div>
    </div>
  );
}
