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

export default function BubbleCursorGlow() {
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

  const GLOW_RADIUS = 180;

  const nearest = (() => {
    let n: Target | null = null;
    let nd = Infinity;
    targets.forEach(t => {
      const d = Math.hypot(t.x - pos.x, t.y - pos.y);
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
      <h1 className="text-3xl font-bold mb-2 text-red-700">BubbleCursor: Proximity Glow</h1>
      <p className="mb-2 text-gray-600">
        <strong>Variant Design:</strong> Instead of the cursor changing shape, targets themselves grow and glow
        based on proximity to the cursor. The nearest target expands the most, creating a visual &quot;heat map&quot;
        that guides selection without altering the cursor.
      </p>
      <p className="mb-6 text-sm text-gray-500">Click the <span className="text-green-600 font-bold">green target</span> to score. Score: <strong>{score}</strong></p>
      <svg
        width="800"
        height="600"
        className="border bg-white cursor-crosshair shadow-sm block rounded"
        onMouseMove={e => setPos({ x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY })}
        onClick={handleClick}
      >
        {targets.map(t => {
          const d = Math.hypot(t.x - pos.x, t.y - pos.y);
          const proximity = Math.max(0, 1 - d / GLOW_RADIUS);
          const scale = 1 + proximity * 1.2;
          const glowOpacity = proximity * 0.4;
          const isNearest = t === nearest;
          const isGoal = t.id === goalId;

          return (
            <g key={t.id}>
              {proximity > 0 && (
                <circle
                  cx={t.x}
                  cy={t.y}
                  r={t.r * scale + 8}
                  fill={isGoal ? `rgba(34,197,94,${glowOpacity})` : `rgba(239,68,68,${glowOpacity})`}
                  pointerEvents="none"
                />
              )}
              <circle
                cx={t.x}
                cy={t.y}
                r={t.r * scale}
                fill={
                  clicked === t.id ? '#fbbf24' :
                  isGoal ? '#22c55e' :
                  isNearest ? '#ef4444' :
                  proximity > 0 ? `rgba(239,68,68,${0.3 + proximity * 0.7})` : '#9ca3af'
                }
                stroke={isNearest ? '#991b1b' : 'transparent'}
                strokeWidth={isNearest ? 2 : 0}
              />
            </g>
          );
        })}
        <line x1={pos.x - 6} y1={pos.y} x2={pos.x + 6} y2={pos.y} stroke="#333" strokeWidth={1.5} pointerEvents="none" />
        <line x1={pos.x} y1={pos.y - 6} x2={pos.x} y2={pos.y + 6} stroke="#333" strokeWidth={1.5} pointerEvents="none" />
        {goal && !clicked && (
          <circle cx={goal.x} cy={goal.y} r={(goal.r * (1 + Math.max(0, 1 - Math.hypot(goal.x - pos.x, goal.y - pos.y) / GLOW_RADIUS) * 1.2)) + 6} fill="none" stroke="#22c55e" strokeWidth={2} strokeDasharray="4 2" />
        )}
      </svg>
      <div className="mt-4 p-4 bg-white rounded shadow text-sm text-gray-700">
        <strong>Design Decision:</strong> This variant inverts the bubble cursor&apos;s approach. Instead of modifying
        the cursor, it modifies the targets: nearby targets grow larger (up to 2.2x) and emit a colored glow, while
        distant ones remain at their base size. This increases effective target width (W in Fitts&apos; Law) similarly
        to expanding targets, but the visual feedback is distributed across the target field rather than concentrated
        on the cursor. The tradeoff: in dense areas, multiple targets may expand simultaneously, potentially creating
        visual clutter rather than clarity.
      </div>
    </div>
  );
}
