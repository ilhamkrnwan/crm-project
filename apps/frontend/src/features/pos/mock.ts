import { faker, seed, times } from '@/lib/mock';

export const categories = ['Makanan', 'Minuman', 'Snack', 'Dessert'] as const;
export type Category = (typeof categories)[number];

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  sku: string;
}

// Nama produk per kategori supaya terasa seperti kedai betulan (bukan lorem faker).
const names: Record<Category, string[]> = {
  Makanan: ['Nasi goreng spesial', 'Mie ayam bakso', 'Ayam geprek', 'Sate ayam', 'Gado-gado'],
  Minuman: ['Es teh manis', 'Kopi susu gula aren', 'Jus alpukat', 'Es jeruk', 'Teh tarik'],
  Snack: ['Kentang goreng', 'Pisang goreng', 'Tahu crispy', 'Cireng bumbu'],
  Dessert: ['Es krim vanila', 'Puding cokelat', 'Klepon', 'Roti bakar cokelat']
};

seed(80421);

export const products: Product[] = categories.flatMap((category) =>
  times(names[category].length, (i) => ({
    id: faker.string.uuid(),
    name: names[category][i],
    category,
    price: faker.number.int({ min: 5, max: 45 }) * 1000,
    sku: `SKU-${faker.string.numeric(6)}`
  }))
);
