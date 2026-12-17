import { useEffect, useState } from 'react';

type PersistedStore = {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (listener: () => void) => () => void;
  };
};

// Zustand читає AsyncStorage асинхронно, тому чекаємо, поки стор завантажиться
export function useStoreHydrated(store: PersistedStore) {
  const [hydrated, setHydrated] = useState(() => store.persist.hasHydrated());

  useEffect(() => {
    if (store.persist.hasHydrated()) setHydrated(true);
    return store.persist.onFinishHydration(() => setHydrated(true));
  }, [store]);

  return hydrated;
}
