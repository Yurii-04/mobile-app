import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';

import { spacing } from '@/shared/config';
import { makeStyles } from '@/shared/lib/theme';

type ScreenProps = {
  children: ReactNode;
  centered?: boolean;
  // Для екранів, де вміст може не влізти по висоті
  scroll?: boolean;
};

export function Screen({ children, centered = true, scroll = false }: ScreenProps) {
  const styles = useStyles();

  if (scroll) {
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {children}
      </ScrollView>
    );
  }

  return <View style={[styles.container, centered && styles.centered]}>{children}</View>;
}

const useStyles = makeStyles((colors) => ({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
}));
