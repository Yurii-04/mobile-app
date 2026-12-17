import { useSettingsStore } from '@/shared/lib/settings';
import { SwitchRow } from '@/shared/ui';

export function RememberMeSwitch() {
  const rememberMe = useSettingsStore((state) => state.rememberMe);
  const setRememberMe = useSettingsStore((state) => state.setRememberMe);

  return <SwitchRow label="Запам'ятати мене" value={rememberMe} onValueChange={setRememberMe} />;
}
