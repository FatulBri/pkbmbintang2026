import type { Locale } from '@/lib/preferences';

export function buildGoogleMapsEmbedUrl(place: string, locale: Locale): string {
  const mapUrl = new URL('https://www.google.com/maps');
  mapUrl.searchParams.set('q', place);
  mapUrl.searchParams.set('z', '16');
  mapUrl.searchParams.set('output', 'embed');
  mapUrl.searchParams.set('hl', locale);

  return mapUrl.toString();
}
