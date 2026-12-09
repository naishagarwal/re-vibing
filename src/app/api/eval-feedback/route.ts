/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

const FEEDBACK_PATH = join(process.cwd(), 'eval-feedback.json');

function loadFeedback(): any[] {
  if (!existsSync(FEEDBACK_PATH)) return [];
  try {
    return JSON.parse(readFileSync(FEEDBACK_PATH, 'utf-8'));
  } catch {
    return [];
  }
}

function saveFeedback(entries: any[]) {
  writeFileSync(FEEDBACK_PATH, JSON.stringify(entries, null, 2));
}

export async function GET() {
  return NextResponse.json({ feedback: loadFeedback() });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === 'feedback') {
      const { system, variant, dimension, agentScore, humanScore, reason } = body;
      const entries = loadFeedback();
      entries.push({
        system, variant, dimension, agentScore, humanScore, reason,
        timestamp: new Date().toISOString(),
      });
      saveFeedback(entries);
      return NextResponse.json({ ok: true, count: entries.length });
    }

    if (action === 're-evaluate') {
      const { system, variants, explanations, dimensions, dimDescriptions, problem } = body;

      const feedback = loadFeedback().filter((fb: any) => fb.system === system);

      let feedbackSection = '';
      if (feedback.length > 0) {
        const lines = feedback.map((fb: any) =>
          `  - ${fb.variant} / ${fb.dimension}: You scored ${fb.agentScore}, human corrected to ${fb.humanScore}. Reason: ${fb.reason}`
        );
        feedbackSection = `
HUMAN FEEDBACK — a human evaluator disagreed with these scores:
${lines.join('\n')}

Carefully consider each correction. The human's reasoning explains WHY the score should differ.
Internalize the principle and apply it consistently across ALL variants, not just the corrected ones.
You may keep your original score if you have strong justification, but explain your reasoning.
`;
      }

      const currentScores = JSON.stringify(
        variants.map((v: any, i: number) => ({
          name: v.name,
          scores: Object.fromEntries(dimensions.map((d: string, j: number) => {
            const keys = ['eff', 'pre', 'cog', 'vis', 'exp'];
            return [d, v[keys[j]]];
          })),
          explanation: explanations[i]?.text || '',
        })),
        null, 2
      );

      const prompt = `You are re-evaluating interaction design variants for the system "${system}".

PROBLEM: ${problem}

RUBRIC (each dimension scored 1-5, higher is better):
${JSON.stringify(dimDescriptions, null, 2)}

CURRENT SCORES AND EXPLANATIONS:
${currentScores}
${feedbackSection}
Re-score ALL variants on ALL dimensions. For each variant, provide updated scores and a revised explanation that reflects any lessons from the human feedback.

Respond with ONLY a JSON array:
[
  {
    "name": "Variant Name",
    "scores": {${dimensions.map((d: string) => `"${d}": N`).join(', ')}},
    "explanation": "Updated 2-3 sentence explanation",
    "changes": "What changed and why (or 'No change')"
  }
]`;

      const client = new Anthropic();
      const response = await client.messages.create({
        model: 'claude-sonnet-4-5-20250514',
        max_tokens: 4096,
        messages: [{ role: 'user', content: prompt }],
      });

      const text = response.content
        .filter((b): b is Anthropic.TextBlock => b.type === 'text')
        .map(b => b.text)
        .join('');

      const match = text.match(/\[[\s\S]*\]/);
      if (!match) {
        return NextResponse.json({ error: 'Failed to parse response', raw: text.slice(0, 500) }, { status: 500 });
      }

      const updated = JSON.parse(match[0]);
      return NextResponse.json({ updated });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
