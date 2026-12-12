import type { Category, Product } from "./types";

export const categories: { name: Category; icon: string; count: string }[] = [
  { name: "Fashion", icon: "✦", count: "1,240+ items" },
  { name: "Home & Living", icon: "⌂", count: "860+ items" },
  { name: "Beauty", icon: "✿", count: "530+ items" },
  { name: "Electronics", icon: "◈", count: "920+ items" },
  { name: "Crafts", icon: "◇", count: "410+ items" },
];

export const products: Product[] = [
  { id: "woven-basket", name: "Handwoven Addis Basket", category: "Crafts", price: 1850, rating: 4.9, reviews: 86, seller: "Abyssinia Craft", location: "Addis Ababa", image: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=900&q=85", badge: "Bestseller", description: "A timeless handwoven basket made by Ethiopian artisans using natural fibers and traditional techniques.", stock: 14 },
  { id: "linen-dress", name: "Natural Linen Dress", category: "Fashion", price: 3200, rating: 4.8, reviews: 42, seller: "Sheger Studio", location: "Addis Ababa", image: "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=900&q=85", badge: "New", description: "A breathable, everyday linen silhouette designed and made locally.", stock: 8 },
  { id: "coffee-set", name: "Ethiopian Coffee Ceremony Set", category: "Home & Living", price: 2750, rating: 4.9, reviews: 61, seller: "Lalibela Living", location: "Lalibela", image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=85", description: "Bring the warmth of a traditional coffee ceremony into your home with this complete serving set.", stock: 21 },
  { id: "leather-bag", name: "Mekelle Leather Tote", category: "Fashion", price: 4200, rating: 4.7, reviews: 28, seller: "Nile Leather Co.", location: "Mekelle", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=85", description: "Full-grain leather tote with a spacious interior, made for workdays and weekends.", stock: 5 },
  { id: "woven-wall-art", name: "Woven Wall Art", category: "Crafts", price: 1600, rating: 4.8, reviews: 19, seller: "Abyssinia Craft", location: "Addis Ababa", image: "https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=900&q=85", description: "Textured wall art that adds a quiet, handmade character to any room.", stock: 12 },
  { id: "skincare-set", name: "Botanical Glow Set", category: "Beauty", price: 1950, rating: 4.6, reviews: 33, seller: "Saba Botanicals", location: "Bahir Dar", image: "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=900&q=85", description: "A simple botanical skincare ritual made with carefully selected local ingredients.", stock: 18 },
];

export const featuredProducts = products.slice(0, 4);

export function formatETB(value: number) {
  return new Intl.NumberFormat("en-ET", { maximumFractionDigits: 0 }).format(value) + " ETB";
}
