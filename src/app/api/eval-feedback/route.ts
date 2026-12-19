/* eslint-disable @typescript-eslint/no-explicit-any, prefer-const */
import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { setPage, allPages, allPagesDetailed, addFeedback, getFeedback, addEvent, getSystemLog, getAllSystems, addSnapshot, getSnapshots, getAllSnapshots, type ScoreSnapshot } from '../generated-store';

function slugify(system: string, name: string, iteration: number): string {
  const base = system.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const suffix = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '');
  return `${base}-${suffix}-v${iteration}`;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const system = searchParams.get('system');

  if (system === '_all_systems') {
    const systems = await getAllSystems();
    return NextResponse.json({ systems });
  }

  if (system) {
    const [log, snapshots] = await Promise.all([getSystemLog(system), getSnapshots(system)]);
    return NextResponse.json({ ...log, snapshots });
  }

  const [feedback, generated, generatedVariants, snapshots] = await Promise.all([
    getFeedback(),
    allPages(),
    allPagesDetailed(),
    getAllSnapshots(),
  ]);
  return NextResponse.json({ feedback, generated, generatedVariants, snapshots });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === 'feedback') {
      const { system, variant, dimension, agentScore, humanScore, reason } = body;
      const entry = {
        system, variant, dimension, agentScore, humanScore, reason,
        timestamp: new Date().toISOString(),
      };
      await addFeedback(system, entry);
      const allFeedback = await getFeedback();
      return NextResponse.json({ ok: true, count: allFeedback.length });
    }

    if (action === 're-evaluate') {
      const { system, variants, explanations, dimensions, dimDescriptions, problem, feedback: clientFeedback } = body;

      const storedFeedback = await getFeedback(system);
      const feedback = clientFeedback ? clientFeedback.filter((fb: any) => fb.system === system) : storedFeedback;

      const hasUnscoredVariants = variants.some((v: any) => {
        const total = v.total ?? (Object.values(v.scores || {}) as number[]).reduce((a, b) => a + b, 0);
        return total === 0;
      });

      if (feedback.length === 0 && !hasUnscoredVariants) {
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
          scores: v.scores || Object.fromEntries(dimensions.map((d: string) => [d, v[d] || 0])),
          explanation: explanations[i]?.text || '',
        })),
        null, 2
      );

      const prompt = `You are re-evaluating interaction design variants for the system "${system}".

PROBLEM: ${problem}

RUBRIC (each dimension scored 1-5, higher is better — STRICTLY 1 to 5, never above 5 or below 1):
${JSON.stringify(dimDescriptions, null, 2)}

CURRENT SCORES AND EXPLANATIONS:
${currentScores}
${feedbackSection}
Re-score ALL variants on ALL dimensions. Each score MUST be an integer from 1 to 5 inclusive. Any score outside this range is invalid. For each variant, provide updated scores and a revised explanation that reflects any lessons from the human feedback.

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

      const updated = JSON.parse(match[0]).map((v: any) => {
        const clamped: Record<string, number> = {};
        for (const [k, val] of Object.entries(v.scores || {})) {
          clamped[k] = Math.max(1, Math.min(5, Math.round(val as number)));
        }
        return { ...v, scores: clamped };
      });
      await addEvent(system, {
        type: 're-evaluate',
        system,
        timestamp: new Date().toISOString(),
        data: { feedbackUsed: feedback.length, variants: updated },
      });
      return NextResponse.json({ updated });
    }

    if (action === 'optimize') {
      const { system, variants, explanations, dimensions, dimDescriptions, problem, feedback: clientFeedback } = body;

      const storedFeedback = await getFeedback(system);
      const feedback = clientFeedback ? clientFeedback.filter((fb: any) => fb.system === system) : storedFeedback;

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
          scores: v.scores || Object.fromEntries(dimensions.map((d: string) => [d, v[d] || 0])),
          explanation: explanations[i]?.text || '',
        })),
        null, 2
      );

      const prompt = `You are an expert HCI researcher redesigning interaction techniques.

SYSTEM: "${system}"
PROBLEM: ${problem}

RUBRIC (each dimension scored 1-5, higher is better — STRICTLY 1 to 5, never above 5 or below 1):
${JSON.stringify(dimDescriptions, null, 2)}

CURRENT VARIANTS AND SCORES:
${currentData}
${feedbackSection}
Your task: for each variant, propose a CONCRETE design improvement that would raise its weakest dimension scores without significantly hurting its strengths. Think about what specific interaction mechanism, visual change, or workflow modification would make the variant score higher overall.

Rules:
- ALL scores (current and predicted) MUST be integers from 1 to 5 inclusive. Never use scores outside this range.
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

      const optimized = JSON.parse(match[0]).map((v: any) => {
        const clamped: Record<string, number> = {};
        for (const [k, val] of Object.entries(v.predictedScores || {})) {
          clamped[k] = Math.max(1, Math.min(5, Math.round(val as number)));
        }
        return { ...v, predictedScores: clamped, predictedTotal: Object.values(clamped).reduce((a, b) => a + b, 0) };
      });
      await addEvent(system, {
        type: 'optimize',
        system,
        timestamp: new Date().toISOString(),
        data: { proposals: optimized },
      });
      return NextResponse.json({ optimized });
    }

    if (action === 'generate') {
      const { system, variant, improvement, mechanism, targetDimensions, predictedScores, iteration, backLink } = body;

      const slug = slugify(system, variant, iteration || 2);
      const evalLink = backLink || '/evaluation';

      const prompt = `You are generating an improved version of an HCI interaction technique as a standalone web page.

SYSTEM: "${system}"
BASE VARIANT: "${variant}"
IMPROVEMENT: ${improvement}
MECHANISM: ${mechanism}
TARGET DIMENSIONS: ${(targetDimensions || []).join(', ')}
PREDICTED SCORES: ${JSON.stringify(predictedScores)}

Generate a COMPLETE standalone HTML page that implements the described improvement as an interactive demo.

RULES:
- Output ONLY the complete HTML document — no explanations, no markdown fences
- Use React 18 from CDN (unpkg.com/react@18, unpkg.com/react-dom@18, unpkg.com/@babel/standalone)
- Use Tailwind CSS from CDN (cdn.tailwindcss.com)
- Include a "← Back to Evaluation" link at the top that goes to "${evalLink}"
- Title: "${variant} (v${iteration || 2}) — ${system}"
- Include a subtitle/description of the improvement
- The page must be fully self-contained in one HTML file
- Implement the ACTUAL interaction mechanism described — working clicks, drags, hovers, animations, state changes
- Do NOT just describe the improvement — build a working interactive demo of it
- Use Babel standalone for JSX transformation (type="text/babel" on script tags)
- Use a clean, modern design with Tailwind utility classes
- Make it look professional and polished
- CRITICAL: Keep the code CONCISE. Use inline mock data sparingly. Avoid overly long sample texts. The entire HTML must fit within 12,000 tokens. Prioritize working functionality over exhaustive mock content.

HTML TEMPLATE TO FOLLOW:
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${variant} (v${iteration || 2}) — ${system}</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
  <script src="https://unpkg.com/react@18/umd/react.production.min.js"><\/script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"><\/script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"><\/script>
</head>
<body>
  <div id="root"></div>
  <script type="text/babel">
    // Your React component here
    function App() {
      return <div>...</div>;
    }
    ReactDOM.createRoot(document.getElementById('root')).render(<App />);
  <\/script>
</body>
</html>`;

      const client = new Anthropic();
      const response = await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 16384,
        messages: [{ role: 'user', content: prompt }],
      });

      let generatedHtml = response.content
        .filter((b): b is Anthropic.TextBlock => b.type === 'text')
        .map(b => b.text)
        .join('');

      // Strip markdown fences if present
      generatedHtml = generatedHtml.replace(/^```(?:html)?\n?/m, '').replace(/\n?```\s*$/m, '').trim();

      await setPage(slug, { html: generatedHtml, system, variant, improvement });
      await addEvent(system, {
        type: 'generate',
        system,
        timestamp: new Date().toISOString(),
        data: { slug, variant, improvement, mechanism, targetDimensions, predictedScores, iteration: iteration || 2 },
      });

      return NextResponse.json({
        generated: true,
        slug,
        route: `/api/generated/${slug}`,
        sourceVariant: variant,
        improvement,
      });
    }

    if (action === 'save-snapshot') {
      const { system, trigger, label, table, explanations, version } = body;
      const snapshot: ScoreSnapshot = {
        version: version || 1,
        timestamp: new Date().toISOString(),
        trigger: trigger || 'initial',
        label: label || `Version ${version || 1}`,
        table,
        explanations,
      };
      await addSnapshot(system, snapshot);
      return NextResponse.json({ ok: true, version: snapshot.version });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
