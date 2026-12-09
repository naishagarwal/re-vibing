/* eslint-disable @typescript-eslint/no-explicit-any, prefer-const */
import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

let feedbackStore: any[] = [];

export async function GET() {
  return NextResponse.json({ feedback: feedbackStore });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === 'feedback') {
      const { system, variant, dimension, agentScore, humanScore, reason } = body;
      feedbackStore.push({
        system, variant, dimension, agentScore, humanScore, reason,
        timestamp: new Date().toISOString(),
      });
      return NextResponse.json({ ok: true, count: feedbackStore.length });
    }

    if (action === 're-evaluate') {
      const { system, variants, explanations, dimensions, dimDescriptions, problem, feedback: clientFeedback } = body;

      const feedback = (clientFeedback || feedbackStore).filter((fb: any) => fb.system === system);

      if (feedback.length === 0) {
        return NextResponse.json({ error: 'No feedback yet for this system. Click on score cells to provide feedback first, then re-evaluate.' }, { status: 400 });
      }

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
        model: 'claude-sonnet-4-6',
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

    if (action === 'optimize') {
      const { system, variants, explanations, dimensions, dimDescriptions, problem, feedback: clientFeedback } = body;

      const feedback = (clientFeedback || feedbackStore).filter((fb: any) => fb.system === system);

      let feedbackSection = '';
      if (feedback.length > 0) {
        const lines = feedback.map((fb: any) =>
          `  - ${fb.variant} / ${fb.dimension}: agent=${fb.agentScore}, human=${fb.humanScore}. Reason: ${fb.reason}`
        );
        feedbackSection = `\nHUMAN FEEDBACK on current scores:\n${lines.join('\n')}\n`;
      }

      const currentData = JSON.stringify(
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

      const prompt = `You are an expert HCI researcher redesigning interaction techniques.

SYSTEM: "${system}"
PROBLEM: ${problem}

RUBRIC (each dimension scored 1-5, higher is better):
${JSON.stringify(dimDescriptions, null, 2)}

CURRENT VARIANTS AND SCORES:
${currentData}
${feedbackSection}
Your task: for each variant, propose a CONCRETE design improvement that would raise its weakest dimension scores without significantly hurting its strengths. Think about what specific interaction mechanism, visual change, or workflow modification would make the variant score higher overall.

Rules:
- Each improvement must be a specific, implementable design change — not vague advice like "make it simpler"
- Explain the interaction mechanism: what the user sees, does, and experiences differently
- Predict the new scores after your improvement and explain the tradeoff
- If a variant already scores very high (total 18+), you can suggest a minor polish or mark it as "Already near-optimal"
- Keep the core identity of each variant — improve it, don't replace it with something else entirely

Respond with ONLY a JSON array:
[
  {
    "name": "Variant Name",
    "currentTotal": N,
    "improvement": "Concrete 2-3 sentence description of the specific design change",
    "mechanism": "What the user sees and does differently — the interaction flow",
    "targetDimensions": ["dimension_name", ...],
    "predictedScores": {${dimensions.map((d: string) => `"${d}": N`).join(', ')}},
    "predictedTotal": N,
    "tradeoff": "What you gain vs what you might lose"
  }
]`;

      const client = new Anthropic();
      const response = await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 8192,
        messages: [{ role: 'user', content: prompt }],
      });

      const text = response.content
        .filter((b): b is Anthropic.TextBlock => b.type === 'text')
        .map(b => b.text)
        .join('');

      const match = text.match(/\[[\s\S]*\]/);
      if (!match) {
        return NextResponse.json({ error: 'Failed to parse optimization response', raw: text.slice(0, 500) }, { status: 500 });
      }

      const optimized = JSON.parse(match[0]);
      return NextResponse.json({ optimized });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
