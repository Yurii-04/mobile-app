import { useMemo } from 'react';
import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';

import { fetchItemsPage } from '../api/itemApi';
import type { ItemsPage } from './types';

// Пошуковий запит входить у ключ, тому для кожного запиту свій кеш
export const itemsQueryKey = (search: string) => ['items', search] as const;

// Наступна сторінка починається там, де закінчилась попередня. undefined означає, що сторінок більше немає.
export function getNextSkip(lastPage: ItemsPage): number | undefined {
  const nextSkip = lastPage.skip + lastPage.items.length;
  return nextSkip < lastPage.total ? nextSkip : undefined;
}

export function useItemsQuery(rawSearch: string) {
  const search = rawSearch.trim().toLowerCase();

  const query = useInfiniteQuery({
    queryKey: itemsQueryKey(search),
    queryFn: ({ pageParam }) => fetchItemsPage({ search, skip: pageParam }),
    initialPageParam: 0,
    getNextPageParam: getNextSkip,
    // Поки вантажиться новий пошук, показуємо попередній список
    placeholderData: keepPreviousData,
  });

  const items = useMemo(() => query.data?.pages.flatMap((page) => page.items) ?? [], [query.data]);
  const total = query.data?.pages[0]?.total ?? 0;

  return { ...query, items, total };
}
