import { cookies } from 'next/headers';
import { LOCALE_COOKIE, THEME_COOKIE, type Locale, type Theme } from '@/lib/preferences';

export async function getUserPreferences(): Promise<{ locale: Locale; theme: Theme }> {
  const cookieStore = await cookies();
  return {
    locale: cookieStore.get(LOCALE_COOKIE)?.value === 'en' ? 'en' : 'id',
    theme: cookieStore.get(THEME_COOKIE)?.value === 'dark' ? 'dark' : 'light',
  };
}
