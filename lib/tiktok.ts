export type TikTokEventProperties = Record<string, unknown>;

export function trackTikTokEvent(
  eventName: string,
  properties: TikTokEventProperties = {}
): boolean {
  if (typeof window === 'undefined') return false;

  const ttq = (window as any).ttq;
  if (!ttq || typeof ttq.track !== 'function') {
    console.warn(`[BeautyByPND TikTok Pixel] ${eventName} not sent: ttq unavailable`);
    return false;
  }

  try {
    ttq.track(eventName, properties);
    console.info(`[BeautyByPND TikTok Pixel] ${eventName} sent`, properties);
    return true;
  } catch (error) {
    console.error(`[BeautyByPND TikTok Pixel] ${eventName} failed`, error);
    return false;
  }
}
