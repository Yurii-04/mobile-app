import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';

import { checkCatalogUpdates } from './checkCatalogUpdates';

export const CATALOG_TASK = 'catalog-update-check';

// Задачу треба оголосити на верхньому рівні модуля, а не в компоненті:
// коли система будить застосунок у фоні, React-дерево не рендериться.
TaskManager.defineTask(CATALOG_TASK, async () => {
  try {
    await checkCatalogUpdates('фон');
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch (error) {
    console.log('[updates] фонова перевірка не вдалась', error);
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

export type TaskStatus = 'registered' | 'restricted' | 'error';

// Реєструє задачу з інтервалом не менше 15 хвилин. Точний час вибирає система.
export async function registerCatalogUpdateTask(): Promise<TaskStatus> {
  try {
    const status = await BackgroundTask.getStatusAsync();
    if (status === BackgroundTask.BackgroundTaskStatus.Restricted) {
      console.log('[updates] фонові задачі тут недоступні (Expo Go або симулятор)');
      return 'restricted';
    }

    if (!(await TaskManager.isTaskRegisteredAsync(CATALOG_TASK))) {
      await BackgroundTask.registerTaskAsync(CATALOG_TASK, { minimumInterval: 15 });
      console.log('[updates] фонову задачу зареєстровано, інтервал 15 хв');
    }
    return 'registered';
  } catch (error) {
    console.log('[updates] не вдалося зареєструвати фонову задачу', error);
    return 'error';
  }
}
