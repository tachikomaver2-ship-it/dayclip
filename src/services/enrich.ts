import * as Location from 'expo-location';

import type { ClipContentTag, ProjectClip } from '@/src/types/project';
import { analyzeVisualContent } from '@/src/services/vision';

type RawAsset = {
  uri: string;
  fileName?: string | null;
  mediaType?: 'image' | 'video' | 'livePhoto' | 'pairedVideo' | null;
  duration?: number | null;
  width?: number;
  height?: number;
  exif?: Record<string, unknown> | null;
};

function toIsoDate(value: unknown, fallback: Date): string {
  if (typeof value === 'string' && value.length > 0) {
    // EXIF often: "2026:11:22 17:40:00"
    const normalized = value.includes(':')
      ? value.replace(/^(\d{4}):(\d{2}):(\d{2})/, '$1-$2-$3').replace(' ', 'T')
      : value;
    const parsed = new Date(normalized);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }
  return fallback.toISOString();
}

function readGps(
  exif?: Record<string, unknown> | null,
): { latitude?: number; longitude?: number } {
  if (!exif) return {};
  const lat = exif.GPSLatitude ?? exif.latitude;
  const lng = exif.GPSLongitude ?? exif.longitude;
  const latNum = typeof lat === 'number' ? lat : Number(lat);
  const lngNum = typeof lng === 'number' ? lng : Number(lng);
  return {
    latitude: Number.isFinite(latNum) ? latNum : undefined,
    longitude: Number.isFinite(lngNum) ? lngNum : undefined,
  };
}

/** @deprecated use analyzeVisualContent — kept for local fallbacks */
export function inferContentTags(fileName?: string | null): {
  tags: ClipContentTag[];
  summary: string;
} {
  const name = (fileName ?? '').toLowerCase();
  if (name.includes('sea') || name.includes('beach') || name.includes('海')) {
    return { tags: ['sea', 'sky'], summary: '海边 / 天空' };
  }
  if (name.includes('food') || name.includes('cafe') || name.includes('餐')) {
    return { tags: ['food', 'indoor'], summary: '餐饮 / 室内' };
  }
  if (name.includes('night') || name.includes('夜')) {
    return { tags: ['night', 'street'], summary: '夜景 / 街道' };
  }
  return { tags: ['unknown'], summary: '日常片段（待视觉模型细化）' };
}

export async function reverseGeocodeCity(
  latitude?: number,
  longitude?: number,
): Promise<string> {
  if (latitude == null || longitude == null) {
    return '未知地点';
  }
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
    }
    const places = await Location.reverseGeocodeAsync({ latitude, longitude });
    const place = places[0];
    if (!place) return `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
    const city = place.city || place.subregion || place.region || '未知城市';
    const district = place.district || place.street || place.name;
    return district ? `${city} · ${district}` : city;
  } catch {
    return `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
  }
}

async function maybeImageBase64(uri: string): Promise<string | undefined> {
  // Only fetch remote / blob URIs for vision; skip demo placeholders
  if (uri.startsWith('demo://') || uri.startsWith('mock://')) return undefined;
  if (!uri.startsWith('http') && !uri.startsWith('blob:') && !uri.startsWith('data:')) {
    return undefined;
  }
  try {
    if (uri.startsWith('data:')) return uri;
    const res = await fetch(uri);
    if (!res.ok) return undefined;
    const blob = await res.blob();
    // Cap ~1.5MB to keep payload small
    if (blob.size > 1.5 * 1024 * 1024) return undefined;
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = typeof reader.result === 'string' ? reader.result : undefined;
        resolve(result);
      };
      reader.onerror = () => resolve(undefined);
      reader.readAsDataURL(blob);
    });
  } catch {
    return undefined;
  }
}

export async function enrichAsset(
  asset: RawAsset,
  index: number,
): Promise<ProjectClip> {
  const now = new Date();
  const gps = readGps(asset.exif);
  const capturedAt = toIsoDate(
    asset.exif?.DateTimeOriginal ?? asset.exif?.DateTime,
    now,
  );
  const cityLabel = await reverseGeocodeCity(gps.latitude, gps.longitude);
  const mediaType =
    asset.mediaType === 'video' || (asset.duration != null && asset.duration > 0)
      ? 'video'
      : 'image';

  const imageBase64 =
    mediaType === 'image' ? await maybeImageBase64(asset.uri) : undefined;
  const vision = await analyzeVisualContent({
    uri: asset.uri,
    fileName: asset.fileName,
    imageBase64,
  });

  return {
    id: `clip-${Date.now()}-${index}`,
    uri: asset.uri,
    mediaType,
    durationSec: asset.duration ?? (mediaType === 'image' ? 3 : undefined),
    width: asset.width,
    height: asset.height,
    capturedAt,
    latitude: gps.latitude,
    longitude: gps.longitude,
    cityLabel,
    contentTags: vision.tags,
    contentSummary: vision.summary,
    title:
      vision.title ||
      asset.fileName?.replace(/\.[^.]+$/, '') ||
      `片段 ${index + 1}`,
  };
}

export function sortClipsByDate(clips: ProjectClip[]): ProjectClip[] {
  return [...clips].sort(
    (a, b) => new Date(a.capturedAt).getTime() - new Date(b.capturedAt).getTime(),
  );
}

export function buildProjectTitle(clips: ProjectClip[]): string {
  const cities = Array.from(
    new Set(clips.map((c) => c.cityLabel.split('·')[0]?.trim()).filter(Boolean)),
  );
  if (cities.length === 0) return '未命名成片';
  if (cities.length === 1) return `${cities[0]}切片`;
  return `${cities[0]}等旅程`;
}
