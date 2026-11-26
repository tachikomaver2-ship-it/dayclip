import { getApiBaseUrl } from '@/src/services/api';
import type { ClipContentTag } from '@/src/types/project';

export type VisionResult = {
  tags: ClipContentTag[];
  summary: string;
  title?: string;
  source: 'openai' | 'heuristic' | string;
  note?: string;
};

const ALLOWED: ClipContentTag[] = [
  'sea',
  'sky',
  'people',
  'food',
  'street',
  'night',
  'nature',
  'indoor',
  'motion',
  'unknown',
];

function normalizeTags(tags: unknown): ClipContentTag[] {
  if (!Array.isArray(tags)) return ['unknown'];
  const cleaned = tags
    .map((t) => String(t))
    .filter((t): t is ClipContentTag =>
      (ALLOWED as string[]).includes(t),
    );
  return cleaned.length ? cleaned : ['unknown'];
}

export async function analyzeVisualContent(input: {
  uri?: string;
  fileName?: string | null;
  imageBase64?: string;
}): Promise<VisionResult> {
  try {
    const body: Record<string, string> = {};
    if (input.fileName) body.fileName = input.fileName;
    if (input.imageBase64) body.imageBase64 = input.imageBase64;
    // Remote http(s) URIs can be passed through; local file:// need base64
    if (input.uri?.startsWith('http')) body.imageUrl = input.uri;

    const res = await fetch(`${getApiBaseUrl()}/v1/vision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      throw new Error(`vision http ${res.status}`);
    }
    const data = await res.json();
    return {
      tags: normalizeTags(data.tags),
      summary: data.summary || '日常片段',
      title: data.title,
      source: data.source || 'heuristic',
      note: data.note,
    };
  } catch {
    return heuristicFromName(input.fileName);
  }
}

export function heuristicFromName(fileName?: string | null): VisionResult {
  const name = (fileName ?? '').toLowerCase();
  if (name.includes('sea') || name.includes('beach') || name.includes('海')) {
    return {
      tags: ['sea', 'sky'],
      summary: '海边 / 天空',
      title: '海边',
      source: 'heuristic',
    };
  }
  if (name.includes('food') || name.includes('cafe') || name.includes('餐')) {
    return {
      tags: ['food', 'indoor'],
      summary: '餐饮 / 室内',
      title: '美食',
      source: 'heuristic',
    };
  }
  if (name.includes('night') || name.includes('夜')) {
    return {
      tags: ['night', 'street'],
      summary: '夜景 / 街道',
      title: '夜色',
      source: 'heuristic',
    };
  }
  return {
    tags: ['unknown'],
    summary: '日常片段',
    title: '日常',
    source: 'heuristic',
  };
}
