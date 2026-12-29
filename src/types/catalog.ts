export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  description: string | null;
  sortOrder: number;
  productCount: number;
}

export interface ProductSize {
  name: string;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string | null;
  price: number;
  oldPrice: number | null;
  /** Whole percent off, or null when not reduced. */
  discount: number | null;
  /** For a product with sizes: all sizes together. */
  stock: number;
  image: string;
  gallery: string[];
  video: string | null;
  specs: Record<string, string>;
  sizes: ProductSize[];
  /** Average number of stars; 0 without reviews. */
  rating: number;
  reviewCount: number;
  category: { id: string; name: string; slug: string };
}

export interface ProductDetail extends Product {
  related: Product[];
}

export interface Banner {
  id: string;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  ctaLabel: string;
  ctaLink: string;
  image: string;
}

export interface HomeData {
  banners: Banner[];
  categories: Category[];
  deals: Product[];
  featured: Product[];
  newArrivals: Product[];
}

export type ProductSort = "newest" | "price_asc" | "price_desc";

export interface ProductQuery {
  category?: string;
  search?: string;
  minPrice?: string;
  maxPrice?: string;
  onSale?: string;
  inStock?: string;
  sort?: string;
  page?: string;
  limit?: string;
}

export interface ProductListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
