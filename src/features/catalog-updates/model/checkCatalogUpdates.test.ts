import AsyncStorage from '@react-native-async-storage/async-storage';

import { fetchCatalogTotal } from '@/entities/item';
import { scheduleLocalNotification } from '@/shared/lib/notifications';

import { checkCatalogUpdates } from './checkCatalogUpdates';

jest.mock('@/entities/item', () => ({ fetchCatalogTotal: jest.fn() }));
jest.mock('@/shared/lib/notifications', () => ({ scheduleLocalNotification: jest.fn() }));

const mockedTotal = fetchCatalogTotal as jest.Mock;
const mockedNotify = scheduleLocalNotification as jest.Mock;

// AsyncStorage тут справжній мок з jest.setup.ts: дані лежать у пам'яті між викликами в одному тесті
beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

test('перша перевірка тільки запам\'ятовує кількість, без сповіщення', async () => {
  mockedTotal.mockResolvedValue(194);

  const result = await checkCatalogUpdates('вручну');

  expect(result).toMatchObject({ total: 194, previousTotal: null, changed: false });
  expect(mockedNotify).not.toHaveBeenCalled();
  const saved = JSON.parse((await AsyncStorage.getItem('@catalog_check')) ?? '{}');
  expect(saved.total).toBe(194);
});

test('кількість не змінилась: сповіщення немає', async () => {
  await AsyncStorage.setItem('@catalog_check', JSON.stringify({ total: 194, checkedAt: 1 }));
  mockedTotal.mockResolvedValue(194);

  const result = await checkCatalogUpdates('фон');

  expect(result.changed).toBe(false);
  expect(mockedNotify).not.toHaveBeenCalled();
});

test('з\'явились нові товари: сповіщення з різницею', async () => {
  await AsyncStorage.setItem('@catalog_check', JSON.stringify({ total: 190, checkedAt: 1 }));
  mockedTotal.mockResolvedValue(194);

  const result = await checkCatalogUpdates('фон');

  expect(result).toMatchObject({ previousTotal: 190, total: 194, changed: true });
  expect(mockedNotify).toHaveBeenCalledWith({
    title: 'Каталог оновився 📬',
    body: "З'явилось нових товарів: 4. Зараз у каталозі 194.",
    data: { screen: 'Home' },
  });
});

test('товарів поменшало: інший текст', async () => {
  await AsyncStorage.setItem('@catalog_check', JSON.stringify({ total: 200, checkedAt: 1 }));
  mockedTotal.mockResolvedValue(194);

  await checkCatalogUpdates('вручну');

  expect(mockedNotify).toHaveBeenCalledWith(
    expect.objectContaining({ body: 'Товарів поменшало на 6. Зараз у каталозі 194.' }),
  );
});
