/* eslint-disable @typescript-eslint/no-explicit-any, prefer-const */
import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

let feedbackStore: any[] = [];

const SOURCE_MAP: Record<string, Record<string, string>> = {
  'Misty': {
    'Original (Semantic Diff)': 'misty',
    'Multiple Variations (A/B)': 'misty-variants',
    'Voice Driven': 'misty-voice',
    'Intensity Slider': 'misty-slider',
    'Lasso Region': 'misty-lasso',
  },
  'Selenite': {
    'Original (Text Matrix)': 'selenite',
    'Quantitative Scoring': 'selenite-scoring',
    'Interactive Decision Tree': 'selenite-kanban',
    'Conversational QA': 'selenite-swipe',
    'Radar Chart': 'selenite-radar',
  },
  'VideoDiff': {
    'Original (Parallel Transcripts)': 'videodiff',
    'Inline Merge UI': 'videodiff-merge',
    'Timeline NLE': 'videodiff-timeline',
    'Rule-based Constraints': 'videodiff-rules',
    'Storyboard Comics': 'videodiff-storyboard',
  },
  'TaleBrush': {
    'Original (Fortune Sketch)': 'talebrush',
    'Discrete Emotion Sliders': 'talebrush-sliders',
    'Emoji Timeline': 'talebrush-emoji',
    'Branching Narrative': 'talebrush-branching',
    'Story Cards': 'talebrush-emoji',
  },
  'BubbleCursor': {
    'Original (Voronoi Resizing)': 'bubblecursor',
    'Gravity Wells (Magnetic)': 'bubblecursor-magnetic',
  },
  'Octopocus': {
    'Original (Cursor Paths)': 'octopocus',
    'Static Sidebar': 'octopocus-cheatsheet',
    'Audio Sonification': 'octopocus-audio',
    'Haptic Friction': 'octopocus-haptic',
    'Ghost Tracing': 'octopocus-ghost',
  },
  'Shift': {
    'Original (Callout Window)': 'shift',
    'Offset Virtual Cursor': 'shift-offset',
    'Fisheye Distortion': 'shift-fisheye',
    'Transparent Finger': 'shift-transparent',
    'Page Peel': 'shift-peel',
  },
  'CrossY': {
    'Original (Line Crossing)': 'crossy',
    'Dwell Selection': 'crossy-dwell',
    'Pinch-to-Select': 'crossy-pinch',
    'Radial Dial': 'crossy-dial',
    'Scratch-off': 'crossy-scratch',
  },
  'Wedge': {
    'Original (Isosceles Triangles)': 'wedge',
    'Halo (Baudisch)': 'wedge-halo',
    'Mini-map Radar': 'wedge-radar',
    'Edge Glow': 'wedge-glow',
    '3D Arrows': 'wedge-arrows',
  },
};

function resolveSourceDir(system: string, variant: string): string | null {
  const sysMap = SOURCE_MAP[system];
  if (sysMap && sysMap[variant]) {
    return join(process.cwd(), 'src', 'app', sysMap[variant]);
  }
  for (const [, variants] of Object.entries(SOURCE_MAP)) {
    if (variants[variant]) {
      return join(process.cwd(), 'src', 'app', variants[variant]);
    }
  }
  return null;
}

function slugify(system: string, name: string, iteration: number): string {
  const base = system.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const suffix = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '');
  return `${base}-${suffix}-v${iteration}`;
}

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

    if (action === 'generate') {
      const { system, variant, improvement, mechanism, targetDimensions, predictedScores, iteration } = body;

      const sourceDir = resolveSourceDir(system, variant);
      if (!sourceDir || !existsSync(sourceDir)) {
        return NextResponse.json({ error: `Source not found for ${system}/${variant}` }, { status: 400 });
      }

      const pagePath = join(sourceDir, 'page.tsx');
      if (!existsSync(pagePath)) {
        return NextResponse.json({ error: `No page.tsx in ${sourceDir}` }, { status: 400 });
      }

      const sourceCode = readFileSync(pagePath, 'utf-8');
      const slug = slugify(system, variant, iteration || 2);

      const prompt = `You are generating an improved version of a React interface component.

SYSTEM: "${system}"
BASE VARIANT: "${variant}"
IMPROVEMENT: ${improvement}
MECHANISM: ${mechanism}
TARGET DIMENSIONS: ${(targetDimensions || []).join(', ')}
PREDICTED SCORES: ${JSON.stringify(predictedScores)}

ORIGINAL SOURCE CODE:
\`\`\`tsx
${sourceCode}
\`\`\`

Generate a COMPLETE, working React page component that implements the described improvement.

RULES:
- Output ONLY the complete TypeScript/React code for page.tsx — no explanations, no markdown fences
- Must be a valid Next.js page: "use client" directive, default export
- Use the same imports pattern as the original (React, Link from next/link, etc.)
- Include a "← Back to Showcase" link to "/" at the top
- Include a title that clearly identifies this as an improved version: "${variant} (v${iteration || 2})"
- Include a subtitle describing the improvement
- The component must be self-contained — no external dependencies beyond what the original uses
- Implement the actual interaction mechanism described, not just a mockup
- Keep the same visual style/theme as the original
- The function name should be PascalCase based on the slug: ${slug.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join('')}`;

      const client = new Anthropic();
      const response = await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 16384,
        messages: [{ role: 'user', content: prompt }],
      });

      let generatedCode = response.content
        .filter((b): b is Anthropic.TextBlock => b.type === 'text')
        .map(b => b.text)
        .join('');

      // Strip markdown fences if present
      generatedCode = generatedCode.replace(/^```(?:tsx?|javascript|jsx)?\n?/m, '').replace(/\n?```\s*$/m, '').trim();

      // Write the new page
      const newDir = join(process.cwd(), 'src', 'app', slug);
      mkdirSync(newDir, { recursive: true });
      writeFileSync(join(newDir, 'page.tsx'), generatedCode);

      return NextResponse.json({
        generated: true,
        slug,
        route: `/${slug}`,
        sourceVariant: variant,
        improvement,
      });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
