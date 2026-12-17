import { TextInput, type TextInputProps } from 'react-native';

import { radius, spacing, typography } from '@/shared/config';
import { makeStyles, useTheme } from '@/shared/lib/theme';

export function TextField({ style, ...props }: TextInputProps) {
  const { colors } = useTheme();
  const styles = useStyles();

  return (
    <TextInput placeholderTextColor={colors.textMuted} style={[styles.input, style]} {...props} />
  );
}

const useStyles = makeStyles((colors) => ({
  input: {
    ...typography.body,
    backgroundColor: colors.background,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
  },
}));
