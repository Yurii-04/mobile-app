import type { ReactNode } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { spacing, typography } from '@/shared/config';
import { makeStyles, useTheme } from '@/shared/lib/theme';
import { Card, PrimaryButton } from '@/shared/ui';

import { useBiometricLock } from '../model/useBiometricLock';

type BiometricGateProps = {
  reason: string;
  children: ReactNode;
};

// Показує вміст тільки після Face ID / Touch ID. До того вміст навіть не рендериться.
export function BiometricGate({ reason, children }: BiometricGateProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const { isUnlocked, isChecking, error, unlock } = useBiometricLock(reason);

  if (isUnlocked) return <>{children}</>;

  return (
    <Card>
      <View style={styles.center}>
        <Text style={styles.lock}>🔒</Text>
        <Text style={styles.title}>Дані захищені</Text>
        <Text style={styles.text}>Щоб переглянути їх, підтвердіть, що це ви.</Text>
        {isChecking && <ActivityIndicator style={styles.gap} color={colors.accent} />}
        {error && <Text style={styles.error}>{error}</Text>}
      </View>
      {!isChecking && <PrimaryButton style={styles.gap} title="Розблокувати" onPress={unlock} />}
    </Card>
  );
}

const useStyles = makeStyles((colors) => ({
  center: {
    alignItems: 'center',
  },
  lock: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.accent,
    color: colors.textPrimary,
  },
  text: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  error: {
    ...typography.body,
    color: colors.danger,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  gap: {
    marginTop: spacing.lg,
  },
}));
