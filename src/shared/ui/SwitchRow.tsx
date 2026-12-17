import { Switch, Text, View } from 'react-native';

import { spacing, typography } from '@/shared/config';
import { makeStyles, useTheme } from '@/shared/lib/theme';

type SwitchRowProps = {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
};

export function SwitchRow({ label, value, onValueChange }: SwitchRowProps) {
  const { colors } = useTheme();
  const styles = useStyles();

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ true: colors.primary, false: colors.borderStrong }}
      />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  label: {
    ...typography.body,
    color: colors.textPrimary,
    flexShrink: 1,
    marginRight: spacing.md,
  },
}));
