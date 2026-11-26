import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

import { getStyle } from '@/src/data/styles';
import {
  buildProjectTitle,
  enrichAsset,
  sortClipsByDate,
} from '@/src/services/enrich';
import { exportProject, estimatePreviewDuration } from '@/src/services/export';
import { generateMusicOptions } from '@/src/services/music';
import type {
  DayProject,
  MusicTrack,
  ProjectClip,
  StyleId,
  SubscriptionState,
} from '@/src/types/project';

type RawPickerAsset = {
  uri: string;
  fileName?: string | null;
  mediaType?: 'image' | 'video' | 'livePhoto' | 'pairedVideo' | null;
  duration?: number | null;
  width?: number;
  height?: number;
  exif?: Record<string, unknown> | null;
};

type ProjectContextValue = {
  project: DayProject;
  subscription: SubscriptionState;
  isEnriching: boolean;
  isGeneratingMusic: boolean;
  isExporting: boolean;
  setClipsFromDemo: (clips: ProjectClip[]) => void;
  importAndEnrich: (assets: RawPickerAsset[]) => Promise<void>;
  updateClipCity: (clipId: string, cityLabel: string) => void;
  setStyle: (styleId: StyleId) => void;
  toggleEffect: (effect: string) => void;
  regenerateMusic: () => Promise<void>;
  selectMusic: (musicId: string) => void;
  runExport: () => Promise<{
    ok: boolean;
    message: string;
    outputUri?: string;
  }>;
  unlockPro: (plan: SubscriptionState['plan']) => void;
  resetProject: () => void;
};

const ProjectContext = createContext<ProjectContextValue | null>(null);

function createEmptyProject(): DayProject {
  const style = getStyle('travel');
  return {
    id: `proj-${Date.now()}`,
    name: '未命名成片',
    createdAt: new Date().toISOString(),
    clips: [],
    styleId: 'travel',
    selectedEffects: style.effects.slice(0, 2),
    musicOptions: [],
    musicPrompt: '',
    previewDurationSec: 0,
    hasWatermark: true,
  };
}

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const [project, setProject] = useState<DayProject>(createEmptyProject);
  const [subscription, setSubscription] = useState<SubscriptionState>({
    plan: 'free',
    exportsUsedThisMonth: 0,
    exportQuota: 3,
    musicUsedThisMonth: 0,
    musicQuota: 5,
  });
  const [isEnriching, setIsEnriching] = useState(false);
  const [isGeneratingMusic, setIsGeneratingMusic] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const setClipsFromDemo = useCallback((clips: ProjectClip[]) => {
    const sorted = sortClipsByDate(clips);
    const style = getStyle('travel');
    setProject((prev) => ({
      ...prev,
      id: `proj-${Date.now()}`,
      clips: sorted,
      name: buildProjectTitle(sorted),
      styleId: 'travel',
      selectedEffects: style.effects.slice(0, 2),
      musicId: undefined,
      musicOptions: [],
      musicPrompt: '',
      previewDurationSec: sorted.reduce((s, c) => s + (c.durationSec ?? 3), 0),
      hasWatermark: true,
    }));
  }, []);

  const importAndEnrich = useCallback(async (assets: RawPickerAsset[]) => {
    setIsEnriching(true);
    try {
      const enriched = await Promise.all(
        assets.map((asset, index) => enrichAsset(asset, index)),
      );
      const sorted = sortClipsByDate(enriched);
      setProject((prev) => ({
        ...prev,
        id: `proj-${Date.now()}`,
        clips: sorted,
        name: buildProjectTitle(sorted),
        musicId: undefined,
        musicOptions: [],
        musicPrompt: '',
        previewDurationSec: sorted.reduce((s, c) => s + (c.durationSec ?? 3), 0),
        hasWatermark: true,
      }));
    } finally {
      setIsEnriching(false);
    }
  }, []);

  const updateClipCity = useCallback((clipId: string, cityLabel: string) => {
    setProject((prev) => ({
      ...prev,
      clips: prev.clips.map((c) => (c.id === clipId ? { ...c, cityLabel } : c)),
      name: buildProjectTitle(
        prev.clips.map((c) => (c.id === clipId ? { ...c, cityLabel } : c)),
      ),
    }));
  }, []);

  const setStyle = useCallback((styleId: StyleId) => {
    const style = getStyle(styleId);
    setProject((prev) => ({
      ...prev,
      styleId,
      selectedEffects: style.effects.slice(0, 2),
    }));
  }, []);

  const toggleEffect = useCallback((effect: string) => {
    setProject((prev) => {
      const exists = prev.selectedEffects.includes(effect);
      return {
        ...prev,
        selectedEffects: exists
          ? prev.selectedEffects.filter((e) => e !== effect)
          : [...prev.selectedEffects, effect],
      };
    });
  }, []);

  const regenerateMusic = useCallback(async () => {
    setIsGeneratingMusic(true);
    try {
      const { prompt, tracks } = await generateMusicOptions(
        project.clips,
        project.styleId,
      );
      setProject((prev) => ({
        ...prev,
        musicPrompt: prompt,
        musicOptions: tracks,
        musicId: tracks[0]?.id,
      }));
      setSubscription((s) => ({
        ...s,
        musicUsedThisMonth: s.musicUsedThisMonth + 1,
      }));
    } finally {
      setIsGeneratingMusic(false);
    }
  }, [project.clips, project.styleId]);

  const selectMusic = useCallback((musicId: string) => {
    setProject((prev) => ({ ...prev, musicId }));
  }, []);

  const unlockPro = useCallback((plan: SubscriptionState['plan']) => {
    setSubscription((s) => ({
      ...s,
      plan,
      exportQuota: plan === 'free' ? 3 : 999,
      musicQuota: plan === 'free' ? 5 : 999,
    }));
    setProject((prev) => ({
      ...prev,
      hasWatermark: plan === 'free',
    }));
  }, []);

  const runExport = useCallback(async () => {
    setIsExporting(true);
    try {
      const isPro = subscription.plan !== 'free';
      const next: DayProject = {
        ...project,
        hasWatermark: !isPro,
        previewDurationSec: estimatePreviewDuration(project),
      };
      const result = await exportProject(next);
      if (result.ok) {
        setSubscription((s) => ({
          ...s,
          exportsUsedThisMonth: s.exportsUsedThisMonth + 1,
        }));
        if (result.outputUri) {
          setProject((prev) => ({
            ...prev,
            lastExportUri: result.outputUri,
          }));
        }
      }
      return result;
    } finally {
      setIsExporting(false);
    }
  }, [project, subscription.plan]);

  const resetProject = useCallback(() => {
    setProject(createEmptyProject());
  }, []);

  const value = useMemo<ProjectContextValue>(
    () => ({
      project,
      subscription,
      isEnriching,
      isGeneratingMusic,
      isExporting,
      setClipsFromDemo,
      importAndEnrich,
      updateClipCity,
      setStyle,
      toggleEffect,
      regenerateMusic,
      selectMusic,
      runExport,
      unlockPro,
      resetProject,
    }),
    [
      project,
      subscription,
      isEnriching,
      isGeneratingMusic,
      isExporting,
      setClipsFromDemo,
      importAndEnrich,
      updateClipCity,
      setStyle,
      toggleEffect,
      regenerateMusic,
      selectMusic,
      runExport,
      unlockPro,
      resetProject,
    ],
  );

  return (
    <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>
  );
}

export function useProject() {
  const ctx = useContext(ProjectContext);
  if (!ctx) {
    throw new Error('useProject must be used within ProjectProvider');
  }
  return ctx;
}

// silence unused import warning if MusicTrack only used in types elsewhere
export type { MusicTrack };
