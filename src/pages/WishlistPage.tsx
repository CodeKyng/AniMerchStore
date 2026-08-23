import { Heart } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { useWishlistStore } from "@/lib/store/wishlistStore";

export function WishlistPage() {
  const items = useWishlistStore((state) => state.items);
  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-pink-400">
          Saved for later
        </p>
        <h1 className="font-display text-4xl font-black">Your wishlist</h1>
      </div>
      {items.length ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
          {items.map(({ product }) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-border text-center">
          <Heart className="mb-4 h-10 w-10 text-muted-foreground" />
          <h2 className="font-display text-xl font-bold">
            Your wishlist is waiting
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Tap the heart on anything you want to keep an eye on.
          </p>
        </div>
      )}
    </div>
  );
}
