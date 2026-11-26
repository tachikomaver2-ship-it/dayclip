import type { DayProject } from '@/src/types/project';

export type ExportResult = {
  ok: boolean;
  message: string;
  /** Future: local file URI from ffmpeg-kit */
  outputUri?: string;
};

/**
 * Week-2 target: ffmpeg-kit concat + burn subtitles + mix BGM.
 * MVP returns a structured plan so UI/paywall can ship first.
 */
export function buildRenderPlan(project: DayProject) {
  const ordered = [...project.clips].sort(
    (a, b) => new Date(a.capturedAt).getTime() - new Date(b.capturedAt).getTime(),
  );
  return {
    resolution: '1080x1920',
    fps: 30,
    clips: ordered.map((c) => ({
      uri: c.uri,
      durationSec: c.durationSec ?? 3,
      overlay: {
        date: c.capturedAt.slice(0, 10),
        city: c.cityLabel,
        tags: c.contentSummary,
      },
    })),
    styleId: project.styleId,
    effects: project.selectedEffects,
    musicId: project.musicId,
    watermark: project.hasWatermark,
  };
}

export async function exportProject(project: DayProject): Promise<ExportResult> {
  const plan = buildRenderPlan(project);
  if (plan.clips.length === 0) {
    return { ok: false, message: '没有可导出的素材' };
  }

  // Placeholder until ffmpeg pipeline lands
  await new Promise((r) => setTimeout(r, 800));
  return {
    ok: true,
    message: project.hasWatermark
      ? '已生成预览成片（含水印）。订阅后可导出无水印。'
      : '导出任务已排队（FFmpeg 管线接入后写入相册）。',
  };
}

export function estimatePreviewDuration(project: DayProject): number {
  return project.clips.reduce((sum, c) => sum + (c.durationSec ?? 3), 0);
}
