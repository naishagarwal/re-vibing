/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

export async function POST(req: Request) {
  try {
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json({ error: 'ANTHROPIC_API_KEY is not set in .env' }, { status: 500 });
    }
    const body = await req.json();
    const { transcript, mode, refinement_prompt, current_edit } = body;

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    let prompt = '';
    if (mode === 'chat') {
      prompt = buildChatPrompt(transcript, refinement_prompt, current_edit);
    } else {
      prompt = buildDefaultPrompt(transcript);
    }

    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Failed to parse response');
    return NextResponse.json(JSON.parse(jsonMatch[0]));
  } catch (error: unknown) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

function buildDefaultPrompt(transcript: string) {
  return `You are VideoDiff, an AI video editing assistant that generates multiple editing alternatives for video transcripts.

Given this raw video transcript:
"${transcript}"

First, segment the transcript into 4-8 logical sections (intro, topic transitions, conclusions, etc). Then generate 3 very different editing alternatives. Each alternative applies different edit actions to each section.

Edit actions:
- "keep": Keep this section as-is
- "cut": Remove this section entirely
- "add_broll": Keep the section but suggest B-roll footage to overlay
- "add_text": Keep the section but add a text effect/overlay

Make the 3 alternatives very distinct:
1. A concise/tight edit (cuts filler, keeps core message)
2. A visual/cinematic edit (heavy B-roll, visual storytelling)
3. A polished/professional edit (text overlays, structured presentation)

Return strict JSON:
{
  "sections": [
    {"id": 1, "text": "exact transcript text for this section", "label": "short section label"}
  ],
  "alternatives": [
    {
      "name": "Alternative Name",
      "description": "Brief description of editing philosophy",
      "duration_pct": 85,
      "edits": [
        {"section_id": 1, "action": "keep", "note": "", "broll_keyword": "", "text_effect": ""}
      ]
    }
  ]
}

For add_broll edits, include a "broll_keyword" (e.g. "city skyline", "typing on laptop").
For add_text edits, include a "text_effect" (e.g. "TITLE: Key Takeaway", "LOWER THIRD: Step 1").
duration_pct is estimated percentage of original duration kept.
Every section must appear in every alternative's edits array.`;
}

function buildChatPrompt(transcript: string, refinementPrompt: string, currentEdit: any) {
  const currentDesc = currentEdit
    ? `Current edit state:\n${JSON.stringify(currentEdit, null, 2)}`
    : 'No current edit yet - start fresh.';

  return `You are VideoDiff in conversational refinement mode. The user is iteratively editing a video through natural language.

Transcript:
"${transcript}"

${currentDesc}

User's refinement request: "${refinementPrompt}"

Apply the user's request to refine the edit. If there's no current edit, create one based on the request.
Segment the transcript into 4-8 sections if not already segmented.

Return strict JSON:
{
  "sections": [
    {"id": 1, "text": "exact transcript text for this section", "label": "short section label"}
  ],
  "edit": {
    "name": "Refined Edit",
    "description": "Brief description of what changed",
    "duration_pct": 85,
    "edits": [
      {"section_id": 1, "action": "keep", "note": "", "broll_keyword": "", "text_effect": ""}
    ]
  },
  "summary": "One sentence describing what was changed from the previous version"
}`;
}
