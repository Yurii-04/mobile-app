import { Text, View } from 'react-native';

import { spacing, typography } from '@/shared/config';
import { useScreenFocusLog } from '@/shared/lib/lifecycle';
import { makeStyles } from '@/shared/lib/theme';
import { useAppNavigation, type HomeScreenProps } from '@/shared/navigation';
import { PrimaryButton, Screen } from '@/shared/ui';
import { ItemList } from '@/widgets/item-list';

export function HomeScreen({ route }: HomeScreenProps) {
  const styles = useStyles();
  const navigation = useAppNavigation();
  const { username } = route.params;
  useScreenFocusLog('Home');

  return (
    <Screen centered={false}>
      <Text style={styles.title}>Вітаємо, {username}!</Text>

      <View style={styles.actions}>
        <PrimaryButton style={styles.action} title="Мої нотатки" onPress={() => navigation.navigate('Notes')} />
        <PrimaryButton
          style={styles.action}
          title="Налаштування"
          variant="secondary"
          onPress={() => navigation.navigate('Settings')}
        />
      </View>

      {/* Каталог товарів з мережі: пошук, пагінація і кеш */}
      <ItemList />
    </Screen>
  );
}

const useStyles = makeStyles((colors) => ({
  title: {
    ...typography.accent,
    color: colors.textPrimary,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  action: {
    flex: 1,
  },
}));
