import { useState } from 'react';
import { Text } from 'react-native';

import { spacing, typography } from '@/shared/config';
import { scheduleLocalNotification } from '@/shared/lib/notifications';
import { makeStyles } from '@/shared/lib/theme';
import { Card, PrimaryButton } from '@/shared/ui';

import { useNotificationPermission } from '../model/useNotificationPermission';

const statusText = {
  granted: 'дозволено',
  denied: 'заборонено',
  undetermined: 'ще не питали',
} as const;

export function NotificationsCard() {
  const styles = useStyles();
  const { permission, request, openSettings } = useNotificationPermission();
  const [sent, setSent] = useState(false);

  const isDenied = permission?.status === 'denied';

  // Крок 2 з методички: сповіщення через 2 секунди. Спершу питаємо дозвіл.
  const handleSend = async () => {
    const { status } = await request();
    if (status !== 'granted') return;

    await scheduleLocalNotification({
      title: 'Оновлення 📬',
      body: 'Ваша фонова задача виконана успішно!',
      seconds: 2,
      data: { screen: 'Home' },
    });
    setSent(true);
  };

  return (
    <Card>
      <Text style={styles.section}>Сповіщення</Text>
      <Text style={styles.text}>Дозвіл: {permission ? statusText[permission.status] : '...'}</Text>

      {isDenied ? (
        <>
          {/* Обробка відмови: без сповіщень застосунок працює, але пояснюємо, що втрачається */}
          <Text style={styles.warning}>
            Сповіщення вимкнені, тому про оновлення каталогу ви не дізнаєтесь. Решта застосунку
            працює. Увімкнути їх можна в Параметрах.
          </Text>
          <PrimaryButton style={styles.button} title="Відкрити Параметри" onPress={openSettings} />
        </>
      ) : (
        <>
          <PrimaryButton
            style={styles.button}
            title="Надіслати сповіщення через 2 с"
            onPress={handleSend}
          />
          {sent && <Text style={styles.hint}>Можна згорнути застосунок, сповіщення все одно прийде.</Text>}
        </>
      )}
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
  },
  warning: {
    ...typography.body,
    color: colors.danger,
    marginTop: spacing.sm,
  },
  hint: {
    ...typography.subtitle,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  button: {
    marginTop: spacing.md,
  },
}));
