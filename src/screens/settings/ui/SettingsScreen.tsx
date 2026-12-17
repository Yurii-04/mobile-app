import { Text, View } from 'react-native';

import { LogoutButton } from '@/features/auth';
import { CatalogUpdatesCard } from '@/features/catalog-updates';
import { NotificationsCard } from '@/features/notifications';
import { RememberMeSwitch, ThemeSwitch } from '@/features/settings';
import { spacing, typography } from '@/shared/config';
import { useAppNavigation } from '@/shared/navigation';
import { makeStyles } from '@/shared/lib/theme';
import { Card, PrimaryButton, Screen } from '@/shared/ui';

export function SettingsScreen() {
  const styles = useStyles();
  const navigation = useAppNavigation();

  return (
    <Screen scroll>
      <Card>
        <Text style={styles.section}>Налаштування (AsyncStorage)</Text>
        <ThemeSwitch />
        <RememberMeSwitch />
      </Card>

      <NotificationsCard />
      <CatalogUpdatesCard />

      <Card>
        <Text style={styles.section}>Безпека</Text>
        <PrimaryButton
          title="Особисті дані 🔒"
          variant="secondary"
          onPress={() => navigation.navigate('SecureData')}
        />
        <View style={styles.gap}>
          <LogoutButton />
        </View>
      </Card>
    </Screen>
  );
}

const useStyles = makeStyles((colors) => ({
  section: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  gap: {
    marginTop: spacing.md,
  },
}));
