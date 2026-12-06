interface SearchRow {
  title?: string;
  genre?: string;
  rating?: string;
  year?: string;
  watched?: string;
  published?: string;
}
const normalize = (value: string) => value.normalize('NFKD').replace(/(\p{Script=Latin})\p{M}+/gu, '$1').toLowerCase();
export function filterReviews<T extends SearchRow>(rows: T[], filters: Record<string, string>) {
  const query = normalize((filters.search ?? '').trim());
  return rows.filter(row => (!query || normalize(row.title ?? '').includes(query))
    && (!filters.genre || row.genre?.split(' ').includes(filters.genre))
    && (!filters.rating || row.rating === filters.rating)
    && (!filters.year || row.year === filters.year)
    && (!filters.watchedYear || row.watched?.startsWith(filters.watchedYear)))
    .sort((a, b) => {
      const newest = () => (b.published ?? '').localeCompare(a.published ?? '');
      if (filters.sort === 'rating') return Number(b.rating ?? -1) - Number(a.rating ?? -1) || newest();
      if (filters.sort === 'watched') return (b.watched ?? '').localeCompare(a.watched ?? '') || newest();
      return newest();
    });
}
