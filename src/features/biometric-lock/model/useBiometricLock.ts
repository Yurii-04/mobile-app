import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { authenticateWithBiometrics } from '@/shared/lib/biometrics';

export function useBiometricLock(reason: string) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const unlock = useCallback(async () => {
    setIsChecking(true);
    setError(null);
    const result = await authenticateWithBiometrics(reason);
    setIsChecking(false);
    if (result.ok) {
      setIsUnlocked(true);
    } else {
      setError(result.message);
    }
  }, [reason]);

  // Питаємо одразу при відкритті екрана
  useEffect(() => {
    void unlock();
  }, [unlock]);

  // Коли застосунок іде у фон, знову закриваємо дані. Інакше їх видно в перемикачі застосунків.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        setIsUnlocked(false);
        console.log('[biometrics] застосунок у фоні: дані знову закрито');
      }
    });
    return () => subscription.remove();
  }, []);

  return { isUnlocked, isChecking, error, unlock };
}
