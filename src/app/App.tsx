import { NavigationContainer } from '@react-navigation/native';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { registerCatalogUpdateTask } from '@/features/catalog-updates';
import { useAppStateLog } from '@/shared/lib/lifecycle';
import { configureNotificationHandler } from '@/shared/lib/notifications';
import { useTheme } from '@/shared/lib/theme';

import { migrateDbIfNeeded } from './db/migrate';
import { useAppStartup } from './model/useAppStartup';
import { useNotificationResponse } from './model/useNotificationResponse';
import { navigationRef } from './navigation/navigationRef';
import { saveNavigationState } from './navigation/navigationStateStorage';
import { getNavigationTheme } from './navigation/navigationTheme';
import { RootNavigator } from './navigation/RootNavigator';
import { CACHE_MAX_AGE, queryClient, queryPersister, shouldPersistQuery } from './providers/queryClient';

// Як показувати сповіщення, коли застосунок відкритий
configureNotificationHandler();

export default function App() {
  useAppStateLog();
  const { mode, colors } = useTheme();
  const { isReady, initialState } = useAppStartup();
  const [isNavigationReady, setIsNavigationReady] = useState(false);
  useNotificationResponse(isNavigationReady);

  // Фонова перевірка каталогу. Задача оголошена при імпорті модуля, тут тільки реєстрація.
  useEffect(() => {
    void registerCatalogUpdateTask();
  }, []);

  // Поки читаємо сховища, показуємо порожній екран кольору фону
  if (!isReady) {
    return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  }

  return (
    // Корінь для жестів: без нього свайп нотаток не спрацює
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        {/* Як QueryClientProvider, але ще зберігає кеш запитів в AsyncStorage */}
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={{
            persister: queryPersister,
            maxAge: CACHE_MAX_AGE,
            dehydrateOptions: { shouldDehydrateQuery: shouldPersistQuery },
          }}
          onSuccess={() => console.log('[query] кеш запитів відновлено з AsyncStorage')}
        >
          <SQLiteProvider databaseName="app.db" onInit={migrateDbIfNeeded}>
            <NavigationContainer
              ref={navigationRef}
              onReady={() => setIsNavigationReady(true)}
              theme={getNavigationTheme(mode)}
              initialState={initialState}
              onStateChange={saveNavigationState}
            >
              <RootNavigator />
              <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
            </NavigationContainer>
          </SQLiteProvider>
        </PersistQueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
