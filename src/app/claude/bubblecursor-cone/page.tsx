/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';

interface Target {
  x: number;
  y: number;
  id: number;
  r: number;
}

export default function BubbleCursorCone() {
  const [pos, setPos] = useState({ x: 400, y: 300 });
  const [targets, setTargets] = useState<Target[]>([]);
  const [score, setScore] = useState(0);
  const [goalId, setGoalId] = useState<number | null>(null);
  const [clicked, setClicked] = useState<number | null>(null);
  const prevPos = useRef({ x: 400, y: 300 });
  const velocity = useRef({ dx: 0, dy: 0 });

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

  const handleMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const nx = e.nativeEvent.offsetX;
    const ny = e.nativeEvent.offsetY;
    velocity.current = {
      dx: nx - prevPos.current.x,
      dy: ny - prevPos.current.y,
    };
    prevPos.current = { x: nx, y: ny };
    setPos({ x: nx, y: ny });
  };

  const speed = Math.hypot(velocity.current.dx, velocity.current.dy);
  const hasDirection = speed > 2;
  const angle = hasDirection ? Math.atan2(velocity.current.dy, velocity.current.dx) : 0;
  const CONE_LENGTH = 150;
  const CONE_HALF_ANGLE = Math.PI / 6;

  const isInCone = (t: Target) => {
    if (!hasDirection) return false;
    const dx = t.x - pos.x;
    const dy = t.y - pos.y;
    const dist = Math.hypot(dx, dy);
    if (dist > CONE_LENGTH + t.r) return false;
    const tAngle = Math.atan2(dy, dx);
    let diff = tAngle - angle;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    return Math.abs(diff) < CONE_HALF_ANGLE;
  };

  const nearest = (() => {
    let n: Target | null = null;
    let nd = Infinity;
    const coneTargets = targets.filter(isInCone);
    const pool = coneTargets.length > 0 ? coneTargets : targets;
    pool.forEach(t => {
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

  const coneP1x = pos.x + Math.cos(angle - CONE_HALF_ANGLE) * CONE_LENGTH;
  const coneP1y = pos.y + Math.sin(angle - CONE_HALF_ANGLE) * CONE_LENGTH;
  const coneP2x = pos.x + Math.cos(angle + CONE_HALF_ANGLE) * CONE_LENGTH;
  const coneP2y = pos.y + Math.sin(angle + CONE_HALF_ANGLE) * CONE_LENGTH;

  const goal = targets.find(t => t.id === goalId);

  return (
    <div className="p-8 max-w-5xl mx-auto font-sans bg-gray-50 min-h-screen">
      <Link href="/claude" className="text-violet-600 mb-4 block hover:underline">← Back to Claude Prototypes</Link>
      <h1 className="text-3xl font-bold mb-2 text-red-700">BubbleCursor: Directional Cone</h1>
      <p className="mb-2 text-gray-600">
        <strong>Variant Design:</strong> Instead of a uniform circular expansion, a cone extends in the direction
        of cursor movement, biasing selection toward targets along the movement path.
      </p>
      <p className="mb-6 text-sm text-gray-500">Click the <span className="text-green-600 font-bold">green target</span> to score. Score: <strong>{score}</strong></p>
      <svg
        width="800"
        height="600"
        className="border bg-white cursor-none shadow-sm block rounded"
        onMouseMove={handleMove}
        onClick={handleClick}
      >
        {hasDirection && (
          <polygon
            points={`${pos.x},${pos.y} ${coneP1x},${coneP1y} ${coneP2x},${coneP2y}`}
            fill="rgba(239,68,68,0.06)"
            stroke="rgba(239,68,68,0.3)"
            strokeWidth={1}
            pointerEvents="none"
          />
        )}
        {targets.map(t => {
          const inCone = isInCone(t);
          return (
            <circle
              key={t.id}
              cx={t.x}
              cy={t.y}
              r={t.r}
              fill={
                clicked === t.id ? '#fbbf24' :
                t.id === goalId ? '#22c55e' :
                t === nearest ? '#ef4444' :
                inCone ? '#fca5a5' : '#9ca3af'
              }
              stroke={t === nearest ? '#991b1b' : 'transparent'}
              strokeWidth={2}
            />
          );
        })}
        <line x1={pos.x - 6} y1={pos.y} x2={pos.x + 6} y2={pos.y} stroke="#333" strokeWidth={1.5} pointerEvents="none" />
        <line x1={pos.x} y1={pos.y - 6} x2={pos.x} y2={pos.y + 6} stroke="#333" strokeWidth={1.5} pointerEvents="none" />
        {goal && (
          <circle cx={goal.x} cy={goal.y} r={goal.r + 6} fill="none" stroke="#22c55e" strokeWidth={2} strokeDasharray="4 2" />
        )}
      </svg>
      <div className="mt-4 p-4 bg-white rounded shadow text-sm text-gray-700">
        <strong>Design Decision:</strong> This variant replaces the uniform circular bubble with a directional cone
        that extends in the direction of cursor movement (60° aperture, 150px range). Targets within the cone are
        prioritized, with the nearest one highlighted. When the cursor is stationary, it falls back to simple nearest-target
        selection. This leverages trajectory prediction to reduce errors from targets perpendicular to the movement path,
        at the cost of requiring motion to activate the selection advantage.
      </div>
    </div>
  );
}
