import { useCallback, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { getErrorMessage } from '@/shared/api';

import { registerCatalogUpdateTask, type TaskStatus } from './catalogUpdateTask';
import { checkCatalogUpdates, loadLastCatalogCheck, type CatalogCheck } from './checkCatalogUpdates';

export function useCatalogUpdates() {
  const queryClient = useQueryClient();
  const [taskStatus, setTaskStatus] = useState<TaskStatus | null>(null);
  const [lastCheck, setLastCheck] = useState<CatalogCheck | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    // Повторна реєстрація нічого не ламає: якщо задача вже є, функція тільки поверне статус
    registerCatalogUpdateTask().then(setTaskStatus);
    loadLastCatalogCheck().then(setLastCheck);
  }, []);

  const checkNow = useCallback(async () => {
    setIsChecking(true);
    try {
      const result = await checkCatalogUpdates('вручну');
      setLastCheck(result);
      if (result.changed) {
        // Каталог змінився: список на головній завантажиться заново
        await queryClient.invalidateQueries({ queryKey: ['items'] });
        setMessage(`Є зміни: було ${result.previousTotal}, стало ${result.total}.`);
      } else {
        setMessage('Змін немає.');
      }
    } catch (error) {
      setMessage(`Не вдалося перевірити: ${getErrorMessage(error)}.`);
    } finally {
      setIsChecking(false);
    }
  }, [queryClient]);

  return { taskStatus, lastCheck, message, isChecking, checkNow };
}
