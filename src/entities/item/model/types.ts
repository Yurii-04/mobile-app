export interface Item {
  id: number;
  title: string;
  image: string;
  price: number;
  category: string;
}

export interface ItemsPage {
  items: Item[];
  total: number;
  skip: number;
}
