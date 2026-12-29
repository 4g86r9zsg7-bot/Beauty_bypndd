import {canTrack} from '@/lib/consent';

export type TikTokEventProperties = Record<string, unknown>;

export function trackTikTokEvent(
  eventName: string,
  properties: TikTokEventProperties = {}
): boolean {
  if (typeof window === 'undefined' || !canTrack()) return false;

  const ttq = (window as any).ttq;
  if (!ttq || typeof ttq.track !== 'function') {
    return false;
  }

  try {
    ttq.track(eventName, properties);
    return true;
  } catch (error) {
    return false;
  }
}
