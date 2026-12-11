/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { saveStudy, getAllStudies, getStudy, updateStudy, setPage, getFeedback, getEvents, getSnapshots, allPagesDetailed, type StudySystem } from '../generated-store';

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '').replace(/^-+/, '');
}

const COLORS = ['green', 'red', 'blue', 'purple', 'orange', 'teal'];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (id) {
    const study = await getStudy(id);
    if (!study) return NextResponse.json({ error: 'Study not found' }, { status: 404 });

    if (searchParams.get('export') === 'true') {
      const [feedback, events, snapshots, generatedPages] = await Promise.all([
        getFeedback(study.name),
        getEvents(study.name),
        getSnapshots(study.name),
        allPagesDetailed(),
      ]);
      const studyPages = generatedPages.filter(p => p.system === study.name);

      return NextResponse.json({
        exportedAt: new Date().toISOString(),
        study,
        feedback,
        events,
        snapshots,
        generatedPages: studyPages,
        summary: {
          totalFeedback: feedback.length,
          totalEvents: events.length,
          totalSnapshots: snapshots.length,
          totalGeneratedPages: studyPages.length,
          dimensionKeys: study.dimensions.map((d: any) => d.key),
          variantNames: study.variants.map((v: any) => v.name),
          scoreEvolution: snapshots.map((s: any) => ({
            version: s.version,
            trigger: s.trigger,
            label: s.label,
            timestamp: s.timestamp,
            variantTotals: (s.table || []).map((v: any) => ({ name: v.name, total: v.total })),
          })),
        },
      });
    }

    return NextResponse.json({ study });
  }

  const studies = await getAllStudies();
  return NextResponse.json({ studies });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === 'extract-pdf') {
      const { pdf } = body;
      if (!pdf) return NextResponse.json({ error: 'No PDF provided' }, { status: 400 });

      const client = new Anthropic();
      const response = await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 4096,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'document',
              source: { type: 'base64', media_type: 'application/pdf', data: pdf },
            },
            {
              type: 'text',
              text: `Extract the following from this research paper and respond with ONLY a JSON object:

{
  "name": "The system/tool name presented in the paper (short, e.g. 'TaleBrush', 'BubbleCursor')",
  "citation": "Authors et al., Venue Year (e.g. 'Chung et al., CHI 2022')",
  "problem": "The core problem the paper addresses, in 2-3 sentences",
  "systemDescription": "A detailed description of the system's design, interaction techniques, visual elements, key features, and how users interact with it. Be thorough — include enough detail (4-8 sentences) that someone could re-implement the core interaction. Focus on the INTERFACE and INTERACTION design, not the algorithm or ML model behind it."
}`,
            },
          ],
        }],
      });

      const text = response.content
        .filter((b): b is Anthropic.TextBlock => b.type === 'text')
        .map(b => b.text)
        .join('');

      const match = text.match(/\{[\s\S]*\}/);
      if (!match) {
        return NextResponse.json({ error: 'Failed to extract paper details', raw: text.slice(0, 500) }, { status: 500 });
      }

      const extracted = JSON.parse(match[0]);
      return NextResponse.json(extracted);
    }

    if (action === 'create') {
      const { name, paper, problem, systemPrompt } = body;
      const id = slugify(name);
      const client = new Anthropic();

      // Step 1: Generate description, design decisions, eval dimensions, and variants
      const analysisPrompt = `You are an HCI researcher analyzing a system from a research paper to generate a comprehensive evaluation framework.

SYSTEM NAME: "${name}"
PAPER: ${paper}
PROBLEM: ${problem}

SYSTEM PROMPT / DESCRIPTION:
${systemPrompt}

Based on this system, generate:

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

      const analysisResponse = await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 8192,
        messages: [{ role: 'user', content: analysisPrompt }],
      });

      const analysisText = analysisResponse.content
        .filter((b): b is Anthropic.TextBlock => b.type === 'text')
        .map(b => b.text)
        .join('');

      const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return NextResponse.json({ error: 'Failed to parse analysis', raw: analysisText.slice(0, 500) }, { status: 500 });
      }

      const analysis = JSON.parse(jsonMatch[0]);

      const STANDARD_DIMS = [
        { key: 'efficiency', label: 'EFF', description: 'Speed of interaction and reduction of physical motor steps to accomplish the task.' },
        { key: 'precision', label: 'PRE', description: 'Granularity of control and ability to specify exact outcomes without accidental errors.' },
        { key: 'cognitive_load', label: 'COG', description: 'Ease of understanding; how little mental effort is required to use the system effectively.' },
        { key: 'visual_unobtrusiveness', label: 'VIS', description: 'Minimization of screen clutter, visual distraction, and content occlusion.' },
        { key: 'expressiveness', label: 'EXP', description: 'Richness and range of intentions the user can communicate through the interface.' },
      ];
      const standardKeys = new Set(STANDARD_DIMS.map(d => d.key));
      const customDims = (analysis.dimensions || []).filter((d: any) => !standardKeys.has(d.key));
      analysis.dimensions = [...STANDARD_DIMS, ...customDims];

      // Step 2: Generate the original interface
      const interfacePrompt = `Generate a COMPLETE standalone HTML page that implements an interactive demo of the following HCI system.

SYSTEM: "${name}"
DESCRIPTION: ${analysis.description}
PROBLEM: ${problem}

DESIGN DETAILS FROM THE PAPER:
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

      const interfaceResponse = await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 16384,
        messages: [{ role: 'user', content: interfacePrompt }],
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
    }

    if (action === 'update-decisions') {
      const { id, designDecisions } = body;
      const updated = await updateStudy(id, { designDecisions });
      if (!updated) return NextResponse.json({ error: 'Study not found' }, { status: 404 });
      return NextResponse.json({ study: updated });
    }

    if (action === 'update-dimensions') {
      const { id, dimensions } = body;
      const updated = await updateStudy(id, { dimensions });
      if (!updated) return NextResponse.json({ error: 'Study not found' }, { status: 404 });
      return NextResponse.json({ study: updated });
    }

    if (action === 'update-variants') {
      const { id, variants, explanations, best, bestDesc } = body;
      const updated = await updateStudy(id, { variants, explanations, best, bestDesc });
      if (!updated) return NextResponse.json({ error: 'Study not found' }, { status: 404 });
      return NextResponse.json({ study: updated });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
