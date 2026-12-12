export type Category = "Fashion" | "Home & Living" | "Beauty" | "Electronics" | "Crafts";

export type Product = {
  id: string;
  name: string;
  category: Category;
  price: number;
  rating: number;
  reviews: number;
  seller: string;
  location: string;
  image: string;
  badge?: string;
  description: string;
  stock: number;
};
