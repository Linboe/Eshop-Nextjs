export type Product = {
  id: number;
  name: string;
  description: string;
  material: string;
  price: number;
  stock: number;
  category: string;
  image_url: string | null;
};

export type CartItem = {
  productId: number;
  quantity: number;
};
