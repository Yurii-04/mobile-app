import { httpClient } from '@/shared/api';
import { PAGE_SIZE } from '@/shared/config';

import type { Item, ItemsPage } from '../model/types';

// Так товар приходить з DummyJSON
type ProductDto = {
  id: number;
  title: string;
  thumbnail: string;
  price: number;
  category: string;
};

type ProductsResponse = {
  products: ProductDto[];
  total: number;
  skip: number;
  limit: number;
};

const toItem = (dto: ProductDto): Item => ({
  id: dto.id,
  title: dto.title,
  image: dto.thumbnail,
  price: dto.price,
  category: dto.category,
});

type FetchItemsParams = {
  search: string;
  skip: number;
};

export async function fetchItemsPage({ search, skip }: FetchItemsParams): Promise<ItemsPage> {
  const url = search ? '/products/search' : '/products';
  const { data } = await httpClient.get<ProductsResponse>(url, {
    params: {
      q: search || undefined,
      limit: PAGE_SIZE,
      skip,
      select: 'title,thumbnail,price,category',
    },
  });

  console.log(`[api] GET ${url} q="${search}" skip=${skip}: ${data.products.length} з ${data.total}`);
  return { items: data.products.map(toItem), total: data.total, skip: data.skip };
}

// Скільки зараз товарів у каталозі. Просимо одну позицію, нам потрібне тільки поле total.
export async function fetchCatalogTotal(): Promise<number> {
  const { data } = await httpClient.get<ProductsResponse>('/products', {
    params: { limit: 1, select: 'id' },
  });
  console.log(`[api] GET /products: товарів у каталозі ${data.total}`);
  return data.total;
}
