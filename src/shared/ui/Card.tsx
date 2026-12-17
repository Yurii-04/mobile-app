import type { ReactNode } from 'react';
import { View } from 'react-native';

import { radius, spacing } from '@/shared/config';
import { makeStyles } from '@/shared/lib/theme';

type CardProps = {
  children: ReactNode;
};

export function Card({ children }: CardProps) {
  const styles = useStyles();
  return <View style={styles.card}>{children}</View>;
}

const useStyles = makeStyles((colors) => ({
  card: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
}));
