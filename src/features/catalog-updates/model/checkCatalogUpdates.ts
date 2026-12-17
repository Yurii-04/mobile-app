import { fetchCatalogTotal } from '@/entities/item';
import { loadJson, saveJson } from '@/shared/lib/storage';
import { scheduleLocalNotification } from '@/shared/lib/notifications';

const STORAGE_KEY = '@catalog_check';

export type CatalogCheck = {
  total: number;
  checkedAt: number;
};

export type CatalogCheckResult = CatalogCheck & {
  previousTotal: number | null;
  changed: boolean;
};

export function loadLastCatalogCheck() {
  return loadJson<CatalogCheck>(STORAGE_KEY);
}

// Порівнює кількість товарів з тим, що було при минулій перевірці.
// Якщо змінилась, показує локальне сповіщення. Викликається і з фонової задачі, і кнопкою.
export async function checkCatalogUpdates(source: 'фон' | 'вручну'): Promise<CatalogCheckResult> {
  const previous = await loadLastCatalogCheck();
  const total = await fetchCatalogTotal();
  const check: CatalogCheck = { total, checkedAt: Date.now() };
  await saveJson(STORAGE_KEY, check);

  const previousTotal = previous?.total ?? null;
  const changed = previousTotal !== null && previousTotal !== total;
  console.log(`[updates] перевірка (${source}): було ${previousTotal ?? 'невідомо'}, стало ${total}`);

  if (changed) {
    const diff = total - previousTotal;
    await scheduleLocalNotification({
      title: 'Каталог оновився 📬',
      body:
        diff > 0
          ? `З'явилось нових товарів: ${diff}. Зараз у каталозі ${total}.`
          : `Товарів поменшало на ${-diff}. Зараз у каталозі ${total}.`,
      data: { screen: 'Home' },
    });
  }

  return { ...check, previousTotal, changed };
}
