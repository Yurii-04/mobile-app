import { Text } from 'react-native';

import { spacing, typography } from '@/shared/config';
import { makeStyles } from '@/shared/lib/theme';
import { Card, PrimaryButton } from '@/shared/ui';

import type { TaskStatus } from '../model/catalogUpdateTask';
import { useCatalogUpdates } from '../model/useCatalogUpdates';

const statusText: Record<TaskStatus, string> = {
  registered: 'зареєстрована, раз на 15 хв або рідше',
  restricted: 'недоступна в Expo Go і на симуляторі',
  error: 'не вдалося зареєструвати',
};

const formatTime = (time: number) =>
  new Date(time).toLocaleString('uk-UA', { dateStyle: 'short', timeStyle: 'medium' });

export function CatalogUpdatesCard() {
  const styles = useStyles();
  const { taskStatus, lastCheck, message, isChecking, checkNow } = useCatalogUpdates();

  return (
    <Card>
      <Text style={styles.section}>Фонова перевірка каталогу</Text>
      <Text style={styles.text}>Задача: {taskStatus ? statusText[taskStatus] : '...'}</Text>
      <Text style={styles.text}>
        Остання перевірка:{' '}
        {lastCheck ? `${formatTime(lastCheck.checkedAt)}, товарів ${lastCheck.total}` : 'ще не було'}
      </Text>
      {message && <Text style={styles.message}>{message}</Text>}
      <PrimaryButton
        style={styles.button}
        title={isChecking ? 'Перевіряю...' : 'Перевірити зараз'}
        variant="secondary"
        onPress={checkNow}
        disabled={isChecking}
      />
    </Card>
  );
}

const useStyles = makeStyles((colors) => ({
  section: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  text: {
    ...typography.body,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  message: {
    ...typography.body,
    color: colors.accent,
    marginTop: spacing.xs,
  },
  button: {
    marginTop: spacing.md,
  },
}));
