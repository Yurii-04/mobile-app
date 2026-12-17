import { Button, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius } from '@/shared/config';
import { makeStyles, useTheme } from '@/shared/lib/theme';

type ButtonVariant = 'primary' | 'secondary' | 'danger';

type PrimaryButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
  style?: StyleProp<ViewStyle>;
};

export function PrimaryButton({
  title,
  onPress,
  disabled = false,
  variant = 'primary',
  style,
}: PrimaryButtonProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const textColor = variant === 'secondary' ? colors.textPrimary : colors.onPrimary;

  return (
    <View style={[styles.wrapper, styles[variant], disabled && styles.disabled, style]}>
      <Button title={title} color={textColor} onPress={onPress} disabled={disabled} />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  wrapper: {
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  primary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
  },
  danger: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
  },
  disabled: {
    opacity: 0.5,
  },
}));
