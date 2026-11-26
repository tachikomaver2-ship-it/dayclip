import type { MusicTrack, ProjectClip, StyleId } from '@/src/types/project';

const MOOD_BY_STYLE: Record<StyleId, string> = {
  travel: 'warm documentary travel bed',
  beat: 'upbeat electronic cut points',
  cinema: 'cinematic soft pads low tempo',
  diary: 'gentle acoustic diary',
};

function uniqueTags(clips: ProjectClip[]): string[] {
  return Array.from(new Set(clips.flatMap((c) => c.contentTags))).slice(0, 6);
}

function uniqueCities(clips: ProjectClip[]): string[] {
  return Array.from(
    new Set(clips.map((c) => c.cityLabel.split('·')[0]?.trim()).filter(Boolean)),
  ).slice(0, 3);
}

export function buildMusicPrompt(
  clips: ProjectClip[],
  styleId: StyleId,
): string {
  const cities = uniqueCities(clips).join(', ') || 'unknown city';
  const tags = uniqueTags(clips).join(', ') || 'everyday moments';
  return `${MOOD_BY_STYLE[styleId]}, ${cities}, ${tags}, instrumental, no vocals`;
}

/**
 * Mock generator — swap `fetchGeneratedTracks` for a real music model API
 * (Suno / Udio / custom) behind the same return type.
 */
export async function generateMusicOptions(
  clips: ProjectClip[],
  styleId: StyleId,
): Promise<{ prompt: string; tracks: MusicTrack[] }> {
  const prompt = buildMusicPrompt(clips, styleId);
  // Simulate model latency
  await new Promise((r) => setTimeout(r, 600));

  const city = uniqueCities(clips)[0] ?? '旅程';
  const tracks: MusicTrack[] = [
    {
      id: `gen-${Date.now()}-1`,
      name: `${city}黄昏`,
      mood: '温暖 · 轻电子',
      bpm: 92,
      prompt,
      source: 'mock',
    },
    {
      id: `gen-${Date.now()}-2`,
      name: `${city}巷弄`,
      mood: '松弛 · 原声',
      bpm: 78,
      prompt: `${prompt}, acoustic guitar`,
      source: 'mock',
    },
    {
      id: `gen-${Date.now()}-3`,
      name: `${city}夜色`,
      mood: '活力 · 合成器',
      bpm: 118,
      prompt: `${prompt}, night energy synth`,
      source: 'mock',
    },
  ];

  return { prompt, tracks };
}

/** Placeholder for real API */
export async function fetchGeneratedTracks(_prompt: string): Promise<MusicTrack[]> {
  throw new Error('Music model API not configured yet');
}
