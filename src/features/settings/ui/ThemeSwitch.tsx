import { useSettingsStore } from '@/shared/lib/settings';
import { SwitchRow } from '@/shared/ui';

export function ThemeSwitch() {
  const themeMode = useSettingsStore((state) => state.themeMode);
  const setThemeMode = useSettingsStore((state) => state.setThemeMode);

  return (
    <SwitchRow
      label="Темна тема"
      value={themeMode === 'dark'}
      onValueChange={(isDark) => setThemeMode(isDark ? 'dark' : 'light')}
    />
  );
}
