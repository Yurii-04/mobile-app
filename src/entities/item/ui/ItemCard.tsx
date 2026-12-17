import { memo } from 'react';
import { Text, View } from 'react-native';
import { Image } from 'expo-image';

import { radius, spacing, typography } from '@/shared/config';
import { makeStyles } from '@/shared/lib/theme';

import type { Item } from '../model/types';

type ItemCardProps = {
  item: Item;
};

export const ItemCard = memo(function ItemCard({ item }: ItemCardProps) {
  const styles = useStyles();

  return (
    <View style={styles.card}>
      <Image
        source={{ uri: item.image }}
        style={styles.image}
        contentFit="cover"
        transition={300}
        cachePolicy="memory-disk"
      />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.category}>{item.category}</Text>
        <Text style={styles.price}>{item.price.toFixed(2)} $</Text>
      </View>
    </View>
  );
});

const useStyles = makeStyles((colors) => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
  },
  info: {
    flex: 1,
  },
  title: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  category: {
    ...typography.label,
    fontWeight: '400',
    color: colors.textSecondary,
    marginTop: 2,
  },
  price: {
    ...typography.body,
    color: colors.accent,
    marginTop: spacing.xs,
  },
}));
