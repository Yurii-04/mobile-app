import { Keyboard, Pressable, Text, View } from 'react-native';

import { useUserStore } from '@/entities/user';
import { RememberMeSwitch } from '@/features/settings';
import { radius, spacing, typography } from '@/shared/config';
import { useScreenFocusLog } from '@/shared/lib/lifecycle';
import { makeStyles } from '@/shared/lib/theme';
import type { LoginScreenProps } from '@/shared/navigation';
import { Card, PrimaryButton, Screen, TextField } from '@/shared/ui';

import { useUsernameDraft } from '../model/useUsernameDraft';

export function LoginScreen({ navigation }: LoginScreenProps) {
  const styles = useStyles();
  const { username, setUsername } = useUsernameDraft();
  // Історію входів persist сам завантажує з AsyncStorage, окремий loadUsers не потрібен
  const users = useUserStore((state) => state.users);
  const addUser = useUserStore((state) => state.addUser);
  useScreenFocusLog('Login');

  const enteredName = username.trim();

  const handleLogin = async () => {
    if (!enteredName) return;
    Keyboard.dismiss();
    await addUser(enteredName);
    navigation.navigate('Home', { username: enteredName });
  };

  return (
    <Screen>
      <Card>
        <Text style={styles.title}>Вхід</Text>
        <Text style={styles.subtitle}>Введіть ім'я, щоб продовжити</Text>

        <TextField
          placeholder="Введіть ваше ім'я"
          value={username}
          onChangeText={setUsername}
          onSubmitEditing={handleLogin}
          returnKeyType="done"
        />

        <View style={styles.remember}>
          <RememberMeSwitch />
        </View>

        <PrimaryButton title="Увійти" onPress={handleLogin} disabled={!enteredName} />

        {users.length > 0 && (
          <View style={styles.history}>
            <Text style={styles.historyTitle}>Останні входи</Text>
            <View style={styles.chips}>
              {users.map((name) => (
                <Pressable key={name} style={styles.chip} onPress={() => setUsername(name)}>
                  <Text style={styles.chipText}>{name}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </Card>
    </Screen>
  );
}

const useStyles = makeStyles((colors) => ({
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.subtitle,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  remember: {
    marginVertical: spacing.sm,
  },
  history: {
    marginTop: spacing.lg,
  },
  historyTitle: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  chipText: {
    ...typography.body,
    color: colors.textPrimary,
  },
}));
