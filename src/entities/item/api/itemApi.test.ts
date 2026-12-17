import { httpClient } from '@/shared/api';

import { getNextSkip } from '../model/useItemsQuery';
import { fetchCatalogTotal, fetchItemsPage } from './itemApi';

// Справжніх запитів у тестах не робимо: підміняємо httpClient
jest.mock('@/shared/api', () => ({
  httpClient: { get: jest.fn() },
}));

const mockedGet = httpClient.get as jest.Mock;

const productDto = {
  id: 1,
  title: 'Essence Mascara Lash Princess',
  thumbnail: 'https://cdn.dummyjson.com/1.png',
  price: 9.99,
  category: 'beauty',
};

beforeEach(() => {
  mockedGet.mockReset();
});

describe('fetchItemsPage', () => {
  test('без пошуку бере /products і перетворює DTO на Item', async () => {
    mockedGet.mockResolvedValue({ data: { products: [productDto], total: 194, skip: 0, limit: 10 } });

    const page = await fetchItemsPage({ search: '', skip: 0 });

    expect(mockedGet).toHaveBeenCalledWith('/products', {
      params: { q: undefined, limit: 10, skip: 0, select: 'title,thumbnail,price,category' },
    });
    expect(page).toEqual({
      items: [
        {
          id: 1,
          title: 'Essence Mascara Lash Princess',
          image: 'https://cdn.dummyjson.com/1.png',
          price: 9.99,
          category: 'beauty',
        },
      ],
      total: 194,
      skip: 0,
    });
  });

  test('з пошуком бере /products/search і передає q та skip', async () => {
    mockedGet.mockResolvedValue({ data: { products: [], total: 0, skip: 20, limit: 10 } });

    await fetchItemsPage({ search: 'phone', skip: 20 });

    expect(mockedGet).toHaveBeenCalledWith(
      '/products/search',
      expect.objectContaining({ params: expect.objectContaining({ q: 'phone', skip: 20 }) }),
    );
  });

  test('помилку мережі не ховає, а передає далі в TanStack Query', async () => {
    mockedGet.mockRejectedValue(new Error('Network Error'));

    await expect(fetchItemsPage({ search: '', skip: 0 })).rejects.toThrow('Network Error');
  });
});

describe('fetchCatalogTotal', () => {
  test('повертає тільки кількість товарів', async () => {
    mockedGet.mockResolvedValue({ data: { products: [{ id: 1 }], total: 194, skip: 0, limit: 1 } });

    await expect(fetchCatalogTotal()).resolves.toBe(194);
    expect(mockedGet).toHaveBeenCalledWith('/products', { params: { limit: 1, select: 'id' } });
  });
});

describe('getNextSkip (пагінація)', () => {
  const page = (skip: number, count: number, total: number) => ({
    items: Array.from({ length: count }, (_, i) => ({ id: skip + i, title: '', image: '', price: 0, category: '' })),
    total,
    skip,
  });

  test('після першої сторінки починає з 10', () => {
    expect(getNextSkip(page(0, 10, 194))).toBe(10);
  });

  test('на останній неповній сторінці повертає undefined', () => {
    expect(getNextSkip(page(190, 4, 194))).toBeUndefined();
  });

  test('якщо нічого не знайдено, наступної сторінки немає', () => {
    expect(getNextSkip(page(0, 0, 0))).toBeUndefined();
  });
});
