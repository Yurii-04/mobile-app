import { useMemo } from 'react';
import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';

import { palettes, type ThemeColors } from '@/shared/config';
import { useSettingsStore } from '@/shared/lib/settings';

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

export function useTheme() {
  const mode = useSettingsStore((state) => state.themeMode);
  return { mode, isDark: mode === 'dark', colors: palettes[mode] };
}

// Створює хук стилів, які перераховуються тільки при зміні теми
export function makeStyles<T extends NamedStyles<T>>(factory: (colors: ThemeColors) => T) {
  return function useStyles(): T {
    const { colors } = useTheme();
    return useMemo(() => StyleSheet.create(factory(colors)), [colors]);
  };
}
