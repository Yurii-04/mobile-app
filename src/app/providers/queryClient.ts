import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import {
  defaultShouldDehydrateQuery,
  focusManager,
  onlineManager,
  QueryCache,
  QueryClient,
  type Query,
} from '@tanstack/react-query';
import { AppState } from 'react-native';

import { getErrorMessage } from '@/shared/api';

const DAY = 1000 * 60 * 60 * 24;

// Скільки часу зберігати кеш на диску
export const CACHE_MAX_AGE = DAY;

export const queryClient = new QueryClient({
  // Логуємо кожен запит, який не вдався навіть після повторних спроб
  queryCache: new QueryCache({
    onError: (error, query) => {
      console.log(`[query] помилка ${JSON.stringify(query.queryKey)}: ${getErrorMessage(error)}`);
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // дані вважаються свіжими 5 хвилин
      gcTime: DAY, // не менше CACHE_MAX_AGE, інакше кеш видалиться раніше, ніж збережеться
      retry: 2,
    },
  },
});

// Кеш запитів зберігаємо в AsyncStorage, щоб після перезапуску дані були без мережі
export const queryPersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: '@query_cache',
  throttleTime: 1000,
});

// За замовчуванням зберігаються тільки запити зі статусом success. Якщо оновлення
// без мережі не вдалося, запит отримує статус error і зникав би з диска разом з даними.
// Тому зберігаємо кожен запит, у якого є дані.
export const shouldPersistQuery = (query: Query) =>
  defaultShouldDehydrateQuery(query) || query.state.data !== undefined;

// У React Native TanStack Query сам не бачить мережу, тому підключаємо NetInfo
let lastOnline: boolean | null = null;
onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((state) => {
    const online = state.isConnected !== false;
    if (online !== lastOnline) {
      console.log(`[network] ${online ? 'мережа є' : 'мережі немає'}`);
      lastOnline = online;
    }
    setOnline(online);
  }),
);

// Коли застосунок повертається з фону, застарілі запити оновлюються
AppState.addEventListener('change', (status) => {
  focusManager.setFocused(status === 'active');
});
