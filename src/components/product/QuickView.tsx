import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ShoppingBag, Heart, ArrowRight, Zap } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/lib/store/cartStore";
import { useWishlistStore } from "@/lib/store/wishlistStore";
import { formatPrice, formatDiscount, cn } from "@/lib/utils";
import type { Product } from "@/types";

interface QuickViewProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickView({ product, onClose }: QuickViewProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, string>
  >({});
  const [qty] = useState(1);

  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const { toggleItem, isWishlisted } = useWishlistStore();

  if (!product) return null;

  const discount = product.originalPrice
    ? formatDiscount(product.originalPrice, product.price)
    : 0;
  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = () => {
    for (let i = 0; i < qty; i++) {
      addItem(product, {
        size: selectedVariants["size"],
        color: selectedVariants["color"],
        edition: selectedVariants["edition"],
      });
    }
    openCart();
    onClose();
  };

  return (
    <Dialog open={!!product} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl w-full p-0 overflow-hidden">
        <div className="grid md:grid-cols-2">
          {/* Images */}
          <div className="bg-muted/50 p-4">
            <div className="aspect-square rounded-lg overflow-hidden mb-3">
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedImage}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  src={product.images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-2">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={cn(
                      "w-14 h-14 rounded-lg overflow-hidden border-2 transition-all",
                      i === selectedImage
                        ? "border-purple-500"
                        : "border-transparent opacity-60 hover:opacity-100",
                    )}
                  >
                    <img
                      src={img}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="p-6 flex flex-col gap-4 overflow-y-auto max-h-[80vh]">
            <DialogHeader>
              <p className="text-xs text-muted-foreground font-medium">
                {product.series} · {product.category}
              </p>
              <DialogTitle className="text-xl font-display leading-tight">
                {product.name}
              </DialogTitle>
            </DialogHeader>

            {/* Badges */}
            <div className="flex flex-wrap gap-1.5">
              {product.isNew && <Badge variant="new">New Drop</Badge>}
              {product.isLimited && (
                <Badge variant="limited">Limited Edition</Badge>
              )}
              {product.isBestseller && (
                <Badge variant="bestseller">Bestseller</Badge>
              )}
              {discount > 0 && (
                <Badge variant="discount">Save {discount}%</Badge>
              )}
            </div>

            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={cn(
                      "w-4 h-4",
                      star <= Math.round(product.rating)
                        ? "text-amber-400 fill-amber-400"
                        : "text-muted-foreground/30",
                    )}
                  />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">
                {product.rating} ({product.reviewCount} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-bold text-gradient-purple-pink">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-muted-foreground line-through text-sm">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>

            {/* Stock */}
            {product.stock <= 5 && product.stock > 0 && (
              <div className="flex items-center gap-1.5 text-orange-400 text-sm font-medium">
                <Zap className="w-4 h-4" />
                Only {product.stock} left in stock!
              </div>
            )}

            {/* Variants */}
            {product.variants.map((v) => (
              <div key={v.type}>
                <p className="text-sm font-semibold mb-2">{v.label}</p>
                <div className="flex flex-wrap gap-2">
                  {v.options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() =>
                        setSelectedVariants((prev) => ({
                          ...prev,
                          [v.type]: opt,
                        }))
                      }
                      className={cn(
                        "px-3 py-1.5 rounded-lg border text-xs font-medium transition-all",
                        selectedVariants[v.type] === opt
                          ? "border-purple-500 bg-purple-500/20 text-purple-300"
                          : "border-border hover:border-purple-500/50 text-muted-foreground",
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Description snippet */}
            <p className="text-sm text-muted-foreground line-clamp-3">
              {product.description}
            </p>

            {/* Actions */}
            <div className="flex gap-2 mt-auto">
              <Button
                variant="gradient"
                className="flex-1"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                {product.stock === 0 ? "Sold Out" : "Add to Cart"}
              </Button>
              <Button
                variant={wishlisted ? "pink-glow" : "outline"}
                size="icon"
                onClick={() => toggleItem(product)}
              >
                <Heart
                  className={cn("w-4 h-4", wishlisted && "fill-current")}
                />
              </Button>
            </div>

            <Link
              to={`/products/${product.id}`}
              onClick={onClose}
              className="flex items-center justify-center gap-1 text-sm text-purple-400 hover:text-purple-300 transition-colors font-medium"
            >
              View full details <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
