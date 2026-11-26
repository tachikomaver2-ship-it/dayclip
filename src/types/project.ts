export type ClipContentTag =
  | 'sea'
  | 'sky'
  | 'people'
  | 'food'
  | 'street'
  | 'night'
  | 'nature'
  | 'indoor'
  | 'motion'
  | 'unknown';

export type StyleId = 'travel' | 'beat' | 'cinema' | 'diary';

export type MusicId = string;

export type ProjectClip = {
  id: string;
  uri: string;
  thumbnailUri?: string;
  mediaType: 'image' | 'video';
  durationSec?: number;
  width?: number;
  height?: number;
  /** ISO date from EXIF or file mtime */
  capturedAt: string;
  latitude?: number;
  longitude?: number;
  cityLabel: string;
  contentTags: ClipContentTag[];
  contentSummary: string;
  title: string;
};

export type StyleDefinition = {
  id: StyleId;
  name: string;
  description: string;
  effects: string[];
};

export type MusicTrack = {
  id: MusicId;
  name: string;
  mood: string;
  bpm: number;
  prompt: string;
  /** Local or remote preview URI; mock uses empty */
  previewUri?: string;
  source: 'generated' | 'mock';
};

export type DayProject = {
  id: string;
  name: string;
  createdAt: string;
  clips: ProjectClip[];
  styleId: StyleId;
  selectedEffects: string[];
  musicId?: MusicId;
  musicOptions: MusicTrack[];
  musicPrompt: string;
  previewDurationSec: number;
  hasWatermark: boolean;
  /** Last successful FFmpeg render URL from DayClip API */
  lastExportUri?: string;
};

export type SubscriptionPlan = 'free' | 'weekly' | 'yearly' | 'lifetime';

export type SubscriptionState = {
  plan: SubscriptionPlan;
  exportsUsedThisMonth: number;
  exportQuota: number;
  musicUsedThisMonth: number;
  musicQuota: number;
};
