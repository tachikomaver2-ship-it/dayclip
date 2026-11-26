import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * DayClip backend (FFmpeg / vision / music).
 * Set EXPO_PUBLIC_API_BASE_URL for device/LAN testing.
 */
export function getApiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');

  const hostUri = Constants.expoConfig?.hostUri ?? '';
  const lanHost = typeof hostUri === 'string' ? hostUri.split(':')[0] : '';

  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.location?.hostname) {
      // Dev: API on 8787, Expo web on 8081
      const { protocol, hostname } = window.location;
      if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return 'http://127.0.0.1:8787';
      }
      return `${protocol}//${hostname}:8787`;
    }
    return 'http://127.0.0.1:8787';
  }

  if (lanHost) {
    return `http://${lanHost}:8787`;
  }

  return Platform.OS === 'android' ? 'http://10.0.2.2:8787' : 'http://127.0.0.1:8787';
}

export async function apiHealth(): Promise<{
  ok: boolean;
  vision?: boolean;
  music?: boolean;
}> {
  try {
    const res = await fetch(`${getApiBaseUrl()}/health`);
    if (!res.ok) return { ok: false };
    return await res.json();
  } catch {
    return { ok: false };
  }
}
