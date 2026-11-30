/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

export async function POST(req: Request) {
  try {
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json({ error: 'ANTHROPIC_API_KEY is not set in .env' }, { status: 500 });
    }
    const body = await req.json();
    const { protagonist, starting_text, fortunes, mode, emotions, beats, arc_description } = body;

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    let prompt = '';
    if (mode === 'palette') {
      prompt = buildPalettePrompt(protagonist, starting_text, fortunes, emotions);
    } else if (mode === 'cards') {
      prompt = buildCardsPrompt(protagonist, starting_text, beats || fortunes);
    } else if (mode === 'voice') {
      prompt = buildVoicePrompt(protagonist, starting_text, arc_description || '');
    } else {
      prompt = buildDefaultPrompt(protagonist, starting_text, fortunes);
    }

    let lastError: Error | null = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        if (attempt > 0) await new Promise(r => setTimeout(r, 1000 * Math.pow(2, attempt)));
        const response = await client.messages.create({
          model: 'claude-sonnet-5-5',
          max_tokens: 1024,
          messages: [{ role: 'user', content: prompt }],
        });
        const text = response.content[0].type === 'text' ? response.content[0].text : '';
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error('Failed to parse response');
        return NextResponse.json(JSON.parse(jsonMatch[0]));
      } catch (e: unknown) {
        lastError = e as Error;
        const status = (e as any)?.status;
        if (status !== 429 && status !== 500 && status !== 529) throw e;
      }
    }
    return NextResponse.json({ error: lastError?.message ?? 'API failed after retries' }, { status: 500 });
  } catch (error: unknown) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

function buildDefaultPrompt(protagonist: string, startingText: string, fortunes: number[]) {
  const fortuneText = fortunes.map((f: number) => f.toFixed(2)).join(', ');
  return `You are TaleBrush, an AI that co-creates stories based on a sketched fortune curve.
Protagonist: ${protagonist}
Starting Text: "${startingText}"

The user has sketched a fortune arc with ${fortunes.length} points.
Fortune values range from 0 (terrible misfortune) to 1 (great fortune).
The values at each story beat: ${fortuneText}

Generate exactly ${fortunes.length} story sentences that continue the Starting Text.
Each sentence must correspond to its fortune value: low values mean bad things happen, high values mean good things happen.
Make the story coherent and engaging, with the protagonist's fortune following the arc.

Return strict JSON:
{
  "sentences": ["sentence 1", "sentence 2", ...]
}`;
}

function buildPalettePrompt(protagonist: string, startingText: string, fortunes: number[], emotions: any) {
  const emotionDesc = emotions
    ? Object.entries(emotions).map(([k, v]) => `${k}: ${v}`).join(', ')
    : `fortune values: ${fortunes.map((f: number) => f.toFixed(2)).join(', ')}`;
  return `You are TaleBrush (Emotion Palette mode). Generate story sentences with specific emotional tones.
Protagonist: ${protagonist}
Starting Text: "${startingText}"
Emotion targets per sentence: ${emotionDesc}

Generate exactly ${fortunes.length} story sentences. Each should reflect the specified emotions.
Return strict JSON:
{
  "sentences": ["sentence 1", "sentence 2", ...]
}`;
}

function buildCardsPrompt(protagonist: string, startingText: string, beats: number[] | string[]) {
  const beatDesc = Array.isArray(beats) ? beats.join(' → ') : String(beats);
  return `You are TaleBrush (Story Beat Cards mode). Generate story sentences following narrative beat cards.
Protagonist: ${protagonist}
Starting Text: "${startingText}"
Story beats in order: ${beatDesc}

Generate one vivid sentence per beat that continues the story, following the narrative structure indicated.
Return strict JSON:
{
  "sentences": ["sentence 1", "sentence 2", ...]
}`;
}

function buildVoicePrompt(protagonist: string, startingText: string, arcDescription: number[] | string) {
  return `You are TaleBrush (Conversational Arc mode). Generate a story matching a natural language arc description.
Protagonist: ${protagonist}
Starting Text: "${startingText}"
Arc description: "${arcDescription}"

Interpret the arc description and generate exactly 5 story sentences continuing the starting text.
Also return fortune values (0-1) for each sentence based on the arc.
Return strict JSON:
{
  "sentences": ["sentence 1", "sentence 2", ...],
  "fortunes": [0.8, 0.3, ...]
}`;
}
