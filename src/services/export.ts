import { Platform } from 'react-native';

import { getApiBaseUrl } from '@/src/services/api';
import type { DayProject, MusicTrack } from '@/src/types/project';

export type ExportResult = {
  ok: boolean;
  message: string;
  /** Remote MP4 from DayClip API */
  outputUri?: string;
  jobId?: string;
};

/**
 * Build the render plan sent as JSON `meta` to POST /v1/render.
 */
export function buildRenderPlan(project: DayProject) {
  const ordered = [...project.clips].sort(
    (a, b) => new Date(a.capturedAt).getTime() - new Date(b.capturedAt).getTime(),
  );
  const music = project.musicOptions.find((m) => m.id === project.musicId);
  return {
    resolution: '1080x1920',
    fps: 30,
    clips: ordered.map((c, i) => ({
      uri: c.uri,
      durationSec: c.durationSec ?? 3,
      mediaType: c.mediaType,
      date: c.capturedAt.slice(0, 10),
      city: c.cityLabel,
      tags: c.contentSummary,
      color: DEMO_COLORS[i % DEMO_COLORS.length],
    })),
    styleId: project.styleId,
    effects: project.selectedEffects,
    musicId: project.musicId,
    musicUrl: music?.previewUri,
    watermark: project.hasWatermark,
  };
}

const DEMO_COLORS = ['0x1A3A5C', '0x3D9CF0', '0x2E3A48', '0x3DBE7A', '0xC45C26'];

async function uriToBlob(uri: string): Promise<Blob | null> {
  try {
    if (uri.startsWith('demo://') || uri.startsWith('mock://')) return null;
    const res = await fetch(uri);
    if (!res.ok) return null;
    return await res.blob();
  } catch {
    return null;
  }
}

/**
 * Upload clips + meta to the local FFmpeg API and return the MP4 URL.
 */
export async function exportProject(project: DayProject): Promise<ExportResult> {
  const plan = buildRenderPlan(project);
  if (plan.clips.length === 0) {
    return { ok: false, message: '没有可导出的素材' };
  }

  try {
    const form = new FormData();
    form.append('meta', JSON.stringify(plan));

    // Attach real media when available; demo:// falls back to color bars server-side
    for (let i = 0; i < plan.clips.length; i++) {
      const clip = plan.clips[i];
      const blob = await uriToBlob(clip.uri);
      if (blob) {
        const ext =
          clip.mediaType === 'video'
            ? 'mp4'
            : blob.type.includes('png')
              ? 'png'
              : 'jpg';
        const fileName = `clip-${i}.${ext}`;
        if (Platform.OS === 'web') {
          form.append('files', blob, fileName);
        } else {
          // React Native FormData file shape
          form.append('files', {
            uri: clip.uri,
            name: fileName,
            type: clip.mediaType === 'video' ? 'video/mp4' : 'image/jpeg',
          } as unknown as Blob);
        }
      }
    }

    const res = await fetch(`${getApiBaseUrl()}/v1/render`, {
      method: 'POST',
      body: form,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        message: data.message || `渲染失败（HTTP ${res.status}）`,
      };
    }

    return {
      ok: true,
      message: data.message || '成片已生成',
      outputUri: data.outputUrl,
      jobId: data.jobId,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      message: `无法连接渲染服务（${getApiBaseUrl()}）：${msg}。请先运行 npm run api`,
    };
  }
}

export function estimatePreviewDuration(project: DayProject): number {
  return project.clips.reduce((sum, c) => sum + (c.durationSec ?? 3), 0);
}

export function resolveMusicPreview(
  tracks: MusicTrack[],
  musicId?: string,
): string | undefined {
  return tracks.find((t) => t.id === musicId)?.previewUri;
}
