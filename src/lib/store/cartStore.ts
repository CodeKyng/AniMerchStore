import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product } from '@/types';

export type CartOptions = { size?: string; color?: string; edition?: string };

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (product: Product, opts?: CartOptions) => void;
  removeItem: (productId: string, size?: string, color?: string, edition?: string) => void;
  updateQuantity: (productId: string, quantity: number, size?: string, color?: string, edition?: string) => void;
  clearCart: () => void;
  getItemCount: () => number;
  getSubtotal: () => number;
}

const itemKey = (id: string, size?: string, color?: string, edition?: string) =>
  `${id}|${size ?? ''}|${color ?? ''}|${edition ?? ''}`;

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),

      addItem: (product, opts = {}) => {
        const { size, color, edition } = opts;
        set((state) => {
          const key = itemKey(product.id, size, color, edition);
          const existing = state.items.find(
            (i) =>
              itemKey(i.product.id, i.selectedSize, i.selectedColor, i.selectedEdition) === key,
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                itemKey(i.product.id, i.selectedSize, i.selectedColor, i.selectedEdition) === key
                  ? { ...i, quantity: Math.min(i.quantity + 1, i.product.stock) }
                  : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                product,
                quantity: 1,
                selectedSize: size,
                selectedColor: color,
                selectedEdition: edition,
              },
            ],
          };
        });
      },

      removeItem: (productId, size, color, edition) => {
        const key = itemKey(productId, size, color, edition);
        set((state) => ({
          items: state.items.filter(
            (i) =>
              itemKey(i.product.id, i.selectedSize, i.selectedColor, i.selectedEdition) !== key,
          ),
        }));
      },

      updateQuantity: (productId, quantity, size, color, edition) => {
        const key = itemKey(productId, size, color, edition);
        if (quantity <= 0) {
          get().removeItem(productId, size, color, edition);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            itemKey(i.product.id, i.selectedSize, i.selectedColor, i.selectedEdition) === key
              ? { ...i, quantity: Math.min(quantity, i.product.stock) }
              : i,
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      getItemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      getSubtotal: () =>
        get().items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
    }),
    {
      name: 'otakuvault-cart',
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
