import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text, View } from 'react-native';

import { ItemCard, useItemsQuery, type Item } from '@/entities/item';
import { getErrorMessage } from '@/shared/api';
import { radius, spacing, typography } from '@/shared/config';
import { useDebouncedValue } from '@/shared/lib/debounce';
import { useOnlineStatus } from '@/shared/lib/network';
import { makeStyles, useTheme } from '@/shared/lib/theme';
import { PrimaryButton, TextField } from '@/shared/ui';

const keyExtractor = (item: Item) => item.id.toString();
const renderItem = ({ item }: { item: Item }) => <ItemCard item={item} />;

export function ItemList() {
  const styles = useStyles();
  const { colors } = useTheme();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), 400);
  const isOnline = useOnlineStatus();
  const [isPulling, setIsPulling] = useState(false);

  const {
    items,
    total,
    error,
    isPending,
    isError,
    isRefetchError,
    isFetchNextPageError,
    isPlaceholderData,
    fetchStatus,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useItemsQuery(debouncedSearch);

  // Pull-to-Refresh: власний прапорець, щоб спінер не з'являвся при зміні пошуку
  const handleRefresh = useCallback(async () => {
    setIsPulling(true);
    await refetch();
    setIsPulling(false);
  }, [refetch]);

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage && !isFetchNextPageError) {
      void fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

  const searchField = (
    <View style={styles.searchRow}>
      <TextField
        style={styles.search}
        placeholder="Пошук товарів"
        value={search}
        onChangeText={setSearch}
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
        returnKeyType="search"
      />
      {isPlaceholderData && <ActivityIndicator style={styles.searchSpinner} color={colors.accent} />}
    </View>
  );

  // Даних ще немає зовсім: перше завантаження, помилка або офлайн без кешу
  if (isPending) {
    const isPaused = fetchStatus === 'paused';
    return (
      <View style={styles.container}>
        {searchField}
        <View style={styles.center}>
          {isPaused ? (
            <Text style={styles.message}>Немає мережі, а збережених даних для цього запиту немає.</Text>
          ) : (
            <>
              <ActivityIndicator size="large" color={colors.accent} />
              <Text style={styles.message}>Завантаження...</Text>
            </>
          )}
        </View>
      </View>
    );
  }

  if (isError && items.length === 0) {
    return (
      <View style={styles.container}>
        {searchField}
        <View style={styles.center}>
          <Text style={styles.message}>Помилка завантаження: {getErrorMessage(error)}</Text>
          <View style={styles.retry}>
            <PrimaryButton title="Спробувати ще" variant="secondary" onPress={() => void refetch()} />
          </View>
        </View>
      </View>
    );
  }

  // Дані є, але свіжих отримати не вдалося: показуємо кеш і попередження
  const banner = !isOnline
    ? 'Немає мережі. Показано збережені дані.'
    : isRefetchError
      ? 'Не вдалося оновити дані. Показано збережені.'
      : null;

  const footer = isFetchingNextPage ? (
    <ActivityIndicator style={styles.footer} color={colors.accent} />
  ) : isFetchNextPageError ? (
    <Pressable style={styles.footer} onPress={() => void fetchNextPage()}>
      <Text style={styles.link}>Не вдалося завантажити ще. Натисніть, щоб повторити</Text>
    </Pressable>
  ) : !hasNextPage && items.length > 0 ? (
    <Text style={[styles.message, styles.footer]}>Показано всі {total}</Text>
  ) : undefined;

  return (
    <View style={styles.container}>
      {searchField}
      {banner && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>{banner}</Text>
        </View>
      )}
      <Text style={styles.count}>Знайдено: {total}</Text>
      <FlatList
        data={items}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        // Рядки рендеряться тільки коли змінились дані, а не на кожну літеру в полі пошуку
        strictMode
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isPulling} onRefresh={handleRefresh} tintColor={colors.accent} />
        }
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.4}
        ListFooterComponent={footer}
        ListEmptyComponent={
          <Text style={[styles.message, styles.empty]}>Нічого не знайдено за запитом «{debouncedSearch}»</Text>
        }
        keyboardDismissMode="on-drag"
      />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: {
    flex: 1,
  },
  searchRow: {
    justifyContent: 'center',
  },
  search: {
    paddingRight: 44,
  },
  searchSpinner: {
    position: 'absolute',
    right: spacing.md,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  message: {
    ...typography.subtitle,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  retry: {
    alignSelf: 'stretch',
  },
  banner: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.danger,
  },
  bannerText: {
    ...typography.label,
    color: colors.danger,
    textAlign: 'center',
  },
  count: {
    ...typography.label,
    color: colors.textSecondary,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  list: {
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  footer: {
    paddingVertical: spacing.md,
  },
  link: {
    ...typography.label,
    color: colors.accent,
    textAlign: 'center',
  },
  empty: {
    marginTop: spacing.xl,
  },
}));
