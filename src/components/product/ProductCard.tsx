import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star, Eye, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCartStore } from '@/lib/store/cartStore';
import { useWishlistStore } from '@/lib/store/wishlistStore';
import { formatPrice, formatDiscount, cn } from '@/lib/utils';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  className?: string;
}

export function ProductCard({ product, onQuickView, className }: ProductCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const { toggleItem, isWishlisted } = useWishlistStore();
  const wishlisted = isWishlisted(product.id);

  const discount = product.originalPrice
    ? formatDiscount(product.originalPrice, product.price)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product);
    openCart();
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleItem(product);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onQuickView?.(product);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      className={cn('group relative', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/products/${product.id}`} className="block">
        {/* Image container */}
        <div className="relative aspect-square rounded-xl overflow-hidden bg-muted mb-3 border border-border/50 transition-all duration-300 group-hover:border-purple-500/30 group-hover:shadow-glow-purple/20 group-hover:shadow-lg">
          {/* Skeleton */}
          {!imageLoaded && <div className="skeleton absolute inset-0" />}

          <img
            src={product.images[0]}
            alt={product.name}
            onLoad={() => setImageLoaded(true)}
            className={cn(
              'w-full h-full object-cover transition-all duration-500',
              imageLoaded ? 'opacity-100' : 'opacity-0',
              isHovered && product.images[1] ? 'opacity-0' : 'opacity-100',
            )}
          />

          {/* Second image on hover */}
          {product.images[1] && (
            <img
              src={product.images[1]}
              alt={product.name}
              className={cn(
                'absolute inset-0 w-full h-full object-cover transition-all duration-500',
                isHovered ? 'opacity-100' : 'opacity-0',
              )}
            />
          )}

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.isNew && <Badge variant="new">New</Badge>}
            {product.isLimited && <Badge variant="limited">Limited</Badge>}
            {product.isBestseller && <Badge variant="bestseller">Bestseller</Badge>}
            {discount > 0 && <Badge variant="discount">-{discount}%</Badge>}
          </div>

          {/* Stock warning */}
          {product.stock > 0 && product.stock <= 5 && (
            <div className="absolute top-2 right-2">
              <Badge variant="low-stock" className="text-[10px]">
                <Zap className="w-2.5 h-2.5 mr-0.5" />
                {product.stock} left
              </Badge>
            </div>
          )}

          {/* Out of stock */}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="text-white font-semibold text-sm">Sold Out</span>
            </div>
          )}

          {/* Action buttons */}
          <div className="absolute bottom-3 left-3 right-3 flex gap-2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            <Button
              variant="gradient"
              size="sm"
              className="flex-1 text-xs h-8"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              <ShoppingBag className="w-3.5 h-3.5 mr-1" />
              Add to Cart
            </Button>
            {onQuickView && (
              <Button
                variant="outline"
                size="icon-sm"
                className="bg-background/80 backdrop-blur-sm border-border/50 hover:border-purple-500/50"
                onClick={handleQuickView}
              >
                <Eye className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>

          {/* Wishlist button */}
          <button
            onClick={handleWishlist}
            className={cn(
              'absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200',
              wishlisted
                ? 'bg-pink-500 text-white shadow-glow-pink'
                : 'bg-background/80 backdrop-blur-sm text-muted-foreground hover:bg-pink-500/20 hover:text-pink-400',
              product.stock > 0 && product.stock <= 5 ? 'hidden' : '',
            )}
          >
            <Heart className={cn('w-3.5 h-3.5', wishlisted && 'fill-current')} />
          </button>
        </div>

        {/* Product info */}
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground font-medium">{product.series}</p>
          <h3 className="text-sm font-semibold line-clamp-2 group-hover:text-purple-400 transition-colors leading-tight">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    'w-3 h-3',
                    star <= Math.round(product.rating)
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-muted-foreground/30',
                  )}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-foreground">{formatPrice(product.price)}</span>
            {product.originalPrice && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
