import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native';

import { palettes, type ThemeMode } from '@/shared/config';

export function getNavigationTheme(mode: ThemeMode): Theme {
  const base = mode === 'dark' ? DarkTheme : DefaultTheme;
  const colors = palettes[mode];

  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accent,
      background: colors.background,
      card: colors.surface,
      text: colors.textPrimary,
      border: colors.border,
    },
  };
}
