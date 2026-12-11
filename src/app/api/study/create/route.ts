/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { saveStudy, setPage, type StudySystem } from '../../generated-store';

export const runtime = 'nodejs';

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '').replace(/^-+/, '');
}

const COLORS = ['green', 'red', 'blue', 'purple', 'orange', 'teal'];

const STANDARD_DIMS = [
  { key: 'efficiency', label: 'EFF', description: 'Speed of interaction and reduction of physical motor steps to accomplish the task.' },
  { key: 'precision', label: 'PRE', description: 'Granularity of control and ability to specify exact outcomes without accidental errors.' },
  { key: 'cognitive_load', label: 'COG', description: 'Ease of understanding; how little mental effort is required to use the system effectively.' },
  { key: 'visual_unobtrusiveness', label: 'VIS', description: 'Minimization of screen clutter, visual distraction, and content occlusion.' },
  { key: 'expressiveness', label: 'EXP', description: 'Richness and range of intentions the user can communicate through the interface.' },
];

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const name = formData.get('name') as string;
    const paper = (formData.get('paper') as string) || 'Unknown';
    const problem = (formData.get('problem') as string) || 'Not specified';
    const systemPrompt = formData.get('systemPrompt') as string;
    const pdfFile = formData.get('pdf') as File | null;

    if (!name || !systemPrompt) {
      return NextResponse.json({ error: 'Name and system prompt are required' }, { status: 400 });
    }

    let pdfBase64: string | null = null;
    if (pdfFile && pdfFile.size > 0) {
      const buffer = await pdfFile.arrayBuffer();
      pdfBase64 = Buffer.from(buffer).toString('base64');
    }

    const id = slugify(name);
    const client = new Anthropic();

    const analysisText = `You are an HCI researcher analyzing a system from a research paper to generate a comprehensive evaluation framework.

SYSTEM NAME: "${name}"
PAPER: ${paper}
PROBLEM: ${problem}

SYSTEM PROMPT / DESCRIPTION:
${systemPrompt}

Based on this system${pdfBase64 ? ' and the attached paper PDF' : ''}, generate:

1. A concise description of the system (2-3 sentences capturing what it does and how)
2. 3-4 key design decisions that define this system's approach (each is a named concept with a description of the design choice made)
3. 2-3 ADDITIONAL evaluation dimensions that are specific to THIS system (beyond the 5 standard ones below). Each needs a short key (snake_case), a label (3-4 chars uppercase), and a description.
4. 3-4 alternative variant designs that explore different approaches to the same problem. For each variant: a name, scores on ALL dimensions (the 5 standard ones PLUS your additional ones, all scored 1-5), whether it's a strong contender (bold), and a 2-3 sentence explanation.
5. Which variant(s) are best overall, and why.

THE 5 STANDARD DIMENSIONS (always included — these let us compare across different systems):
- "efficiency" (EFF): Speed of interaction and reduction of physical motor steps to accomplish the task.
- "precision" (PRE): Granularity of control and ability to specify exact outcomes without accidental errors.
- "cognitive_load" (COG): Ease of understanding; how little mental effort is required to use the system effectively.
- "visual_unobtrusiveness" (VIS): Minimization of screen clutter, visual distraction, and content occlusion.
- "expressiveness" (EXP): Richness and range of intentions the user can communicate through the interface.

Do NOT include these 5 in the "dimensions" array — they are added automatically. Only return your ADDITIONAL system-specific dimensions.

Respond with ONLY a JSON object:
{
  "description": "2-3 sentence description of the system",
  "designDecisions": [
    {"name": "Decision Name", "description": "What design choice was made and why"}
  ],
  "dimensions": [
    {"key": "snake_case_key", "label": "LBL", "description": "What this dimension measures (ONLY additional ones, NOT the 5 standard)"}
  ],
  "variants": [
    {
      "name": "Variant Name",
      "scores": {"efficiency": N, "precision": N, "cognitive_load": N, "visual_unobtrusiveness": N, "expressiveness": N, "your_custom_key": N, ...},
      "total": N,
      "bold": true/false,
      "explanation": "2-3 sentence explanation"
    }
  ],
  "best": "Best variant name(s)",
  "bestDesc": "Why this variant is best (2-3 sentences)"
}`;

    const analysisContent: any[] = [];
    if (pdfBase64) {
      analysisContent.push({
        type: 'document',
        source: { type: 'base64', media_type: 'application/pdf', data: pdfBase64 },
      });
    }
    analysisContent.push({ type: 'text', text: analysisText });

    const analysisResponse = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 8192,
      messages: [{ role: 'user', content: analysisContent }],
    });

    const analysisResult = analysisResponse.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map(b => b.text)
      .join('');

    const jsonMatch = analysisResult.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Failed to parse analysis', raw: analysisResult.slice(0, 500) }, { status: 500 });
    }

    const analysis = JSON.parse(jsonMatch[0]);

    const standardKeys = new Set(STANDARD_DIMS.map(d => d.key));
    const customDims = (analysis.dimensions || []).filter((d: any) => !standardKeys.has(d.key));
    analysis.dimensions = [...STANDARD_DIMS, ...customDims];

    // Step 2: Generate the original interface
    const interfaceText = `Generate a COMPLETE standalone HTML page that implements an interactive demo of the following HCI system.

SYSTEM: "${name}"
DESCRIPTION: ${analysis.description}
PROBLEM: ${problem}

DESIGN DETAILS:
${systemPrompt}

RULES:
- Output ONLY the complete HTML document — no explanations, no markdown fences
- Use React 18 from CDN (unpkg.com/react@18, unpkg.com/react-dom@18, unpkg.com/@babel/standalone)
- Use Tailwind CSS from CDN (cdn.tailwindcss.com)
- Include a "← Back" link at the top that goes to "/claude"
- Title: "${name} — Re-Vibed"
- Include a subtitle with the paper citation
- The page must be fully self-contained in one HTML file
- Implement a WORKING interactive demo of the system — not just a description
- Use Babel standalone for JSX transformation (type="text/babel" on script tags)
- Use a clean, modern design with Tailwind utility classes
- Make it look professional and polished`;

    const interfaceContent: any[] = [];
    if (pdfBase64) {
      interfaceContent.push({
        type: 'document',
        source: { type: 'base64', media_type: 'application/pdf', data: pdfBase64 },
      });
    }
    interfaceContent.push({ type: 'text', text: interfaceText });

    const interfaceResponse = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 16384,
      messages: [{ role: 'user', content: interfaceContent }],
    });

    let interfaceHtml = interfaceResponse.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map(b => b.text)
      .join('');

    interfaceHtml = interfaceHtml.replace(/^```(?:html)?\n?/m, '').replace(/\n?```\s*$/m, '').trim();

    const originalSlug = `${id}-original`;
    await setPage(originalSlug, {
      html: interfaceHtml,
      system: name,
      variant: 'Original',
      improvement: 'Original re-vibed implementation',
    });

    const study: StudySystem = {
      id,
      name,
      paper,
      problem,
      description: analysis.description,
      systemPrompt,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      dimensions: analysis.dimensions,
      designDecisions: analysis.designDecisions,
      variants: analysis.variants.map((v: any) => ({
        ...v,
        generatedRoute: v.name === analysis.variants[0]?.name ? `/api/generated/${originalSlug}` : undefined,
      })),
      explanations: analysis.variants.map((v: any) => ({ name: v.name, text: v.explanation })),
      best: analysis.best,
      bestDesc: analysis.bestDesc,
      originalRoute: `/api/generated/${originalSlug}`,
      createdAt: new Date().toISOString(),
    };

    await saveStudy(study);

    return NextResponse.json({ study });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
