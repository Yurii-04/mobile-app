import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { useUserStore } from '@/entities/user';
import { BiometricGate } from '@/features/biometric-lock';
import { radius, spacing, typography } from '@/shared/config';
import { getAuthToken } from '@/shared/lib/storage';
import { makeStyles } from '@/shared/lib/theme';
import { Card, Screen } from '@/shared/ui';

// Цей блок рендериться тільки після біометрії, тому токен читається вже після неї
function SecureDetails() {
  const styles = useStyles();
  const username = useUserStore((state) => state.currentUser);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    getAuthToken().then(setToken);
  }, []);

  return (
    <Card>
      <Text style={styles.section}>Користувач</Text>
      <Text style={styles.value}>{username ?? 'невідомо'}</Text>

      <Text style={[styles.section, styles.gap]}>Токен сесії (SecureStore)</Text>
      <View style={styles.tokenBox}>
        <Text style={styles.token}>{token ?? 'токена немає'}</Text>
      </View>
    </Card>
  );
}

export function SecureDataScreen() {
  return (
    <Screen centered={false}>
      <BiometricGate reason="Доступ до особистих даних">
        <SecureDetails />
      </BiometricGate>
    </Screen>
  );
}

const useStyles = makeStyles((colors) => ({
  section: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  value: {
    ...typography.body,
    color: colors.textPrimary,
  },
  gap: {
    marginTop: spacing.lg,
  },
  tokenBox: {
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    padding: spacing.md,
  },
  token: {
    fontFamily: 'Menlo',
    fontSize: 14,
    color: colors.textPrimary,
  },
}));
