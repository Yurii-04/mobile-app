import { useSyncExternalStore } from 'react';
import { onlineManager } from '@tanstack/react-query';

// Стан мережі беремо з onlineManager, який у App підключений до NetInfo
export function useOnlineStatus(): boolean {
  return useSyncExternalStore(
    (onChange) => onlineManager.subscribe(onChange),
    () => onlineManager.isOnline(),
  );
}
