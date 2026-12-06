export const locales = ['ko', 'ja', 'en', 'es'] as const;
export type Locale = typeof locales[number];

export const site = {
  title: 'My Film Diary',
  defaultLocale: 'ko' as Locale,
  defaultTheme: 'system' as 'system' | 'light' | 'dark',
  pageSize: 12,
  showSamples: true,
  description: {
    ko: '영화가 끝난 뒤에도 오래 남는 장면과 이야기를 기록합니다.',
    ja: '映画が終わったあとも心に残るシーンや物語を綴ります。',
    en: 'A diary of the scenes and stories that stay with me after the credits roll.',
    es: 'Un diario de las escenas e historias que se quedan conmigo después de los créditos.',
  },
  profile: {
    name: '',
    image: '',
    imageAlt: '',
    bio: {} as Partial<Record<Locale, string>>,
    films: [] as string[],
    genres: [] as string[],
    directors: [] as string[],
    links: [] as {label: string; url: string}[],
  },
};
