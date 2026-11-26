import { getApiBaseUrl } from '@/src/services/api';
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

function normalizeTracks(raw: unknown[], prompt: string): MusicTrack[] {
  return raw.map((item, i) => {
    const t = item as Record<string, unknown>;
    const source = t.source === 'generated' ? 'generated' : 'mock';
    return {
      id: String(t.id ?? `track-${Date.now()}-${i}`),
      name: String(t.name ?? `曲目 ${i + 1}`),
      mood: String(t.mood ?? '氛围'),
      bpm: Number(t.bpm) || 100,
      prompt: String(t.prompt ?? prompt),
      previewUri: typeof t.previewUri === 'string' ? t.previewUri : undefined,
      source,
    };
  });
}

/**
 * Calls DayClip API `/v1/music` (Replicate MusicGen when token set, else mock).
 */
export async function generateMusicOptions(
  clips: ProjectClip[],
  styleId: StyleId,
): Promise<{ prompt: string; tracks: MusicTrack[]; note?: string }> {
  const prompt = buildMusicPrompt(clips, styleId);
  const city = uniqueCities(clips)[0] ?? '旅程';

  try {
    const res = await fetch(`${getApiBaseUrl()}/v1/music`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, city, count: 3 }),
    });
    if (!res.ok) {
      throw new Error(`music http ${res.status}`);
    }
    const data = await res.json();
    const tracks = normalizeTracks(
      Array.isArray(data.tracks) ? data.tracks : [],
      data.prompt || prompt,
    );
    if (tracks.length === 0) {
      return { prompt, tracks: localMockTracks(city, prompt) };
    }
    return {
      prompt: data.prompt || prompt,
      tracks,
      note: data.note,
    };
  } catch {
    return { prompt, tracks: localMockTracks(city, prompt) };
  }
}

function localMockTracks(city: string, prompt: string): MusicTrack[] {
  return [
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
}
