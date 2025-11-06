export type Song = {
  title: string;
  videoId: string;
  artists: string[];
  thumbnail?: string;
  duration?: string;
};
import { Platform } from 'react-native';

// Prefer env override if provided
const PUBLIC_URL = process.env.EXPO_PUBLIC_API_URL;
// Platform-aware defaults
const DEFAULT_BASE_URL = Platform.select({
  web: 'http://localhost:8000',
  ios: 'http://127.0.0.1:8000',
  android: 'http://10.0.2.2:8000', // Android emulator loopback
  default: 'http://localhost:8000',
});

const BASE_URL = PUBLIC_URL || DEFAULT_BASE_URL!;

export async function search(query: string): Promise<Song[]> {
  const res = await fetch(`${BASE_URL}/search?query=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error('Search failed');
  return res.json();
}

export function streamUrl(videoId: string): string {
  // The backend issues a 302 to the direct audio URL; expo-av can follow it.
  return `${BASE_URL}/stream/${videoId}`;
}

export function downloadUrl(videoId: string): string {
  return `${BASE_URL}/download/${videoId}`;
}
