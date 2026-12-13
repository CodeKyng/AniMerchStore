export type Category =
  | 'Apparel'
  | 'Figures'
  | 'Posters'
  | 'Keychains'
  | 'Acrylic Stands'
  | 'Exclusive Drops';

export type Series =
  | 'Demon Slayer'
  | 'Jujutsu Kaisen'
  | 'One Piece'
  | 'Attack on Titan'
  | 'Spy x Family'
  | 'Chainsaw Man'
  | 'Naruto'
  | 'My Hero Academia';

export interface ProductVariant {
  type: 'size' | 'color' | 'edition';
  label: string;
  options: string[];
}

export interface ProductReview {
  id: string;
  author: string;
  avatar: string;
  rating: number;
  date: string;
  title: string;
  body: string;
  verified: boolean;
}

export interface Product {
  createdAt?: number;
  imagePublicIds?: string[];
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  images: string[];
  series: Series;
  category: Category;
  rating: number;
  reviewCount: number;
  stock: number;
  tags: string[];
  description: string;
  specs: Record<string, string>;
  variants: ProductVariant[];
  reviews: ProductReview[];
  isNew?: boolean;
  isBestseller?: boolean;
  isLimited?: boolean;
  isFeatured?: boolean;
  soldCount?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  selectedEdition?: string;
}

export interface WishlistItem {
  product: Product;
  addedAt: string;
}

export interface Franchise {
  id: string;
  name: Series;
  slug: string;
  description: string;
  coverImage: string;
  accentColor: string;
  productCount: number;
  logoText: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  image: string;
}

export interface Order {
  id: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  createdAt: string;
  shippingAddress: ShippingAddress;
}

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'rating' | 'popularity';

export interface FilterState {
  series: Series[];
  categories: Category[];
  priceRange: [number, number];
  minRating: number;
  inStock: boolean;
  search: string;
  sort: SortOption;
}
