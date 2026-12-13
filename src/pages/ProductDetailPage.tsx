import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Heart, ShoppingBag, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store/account";
import { addToCart } from "@/lib/addToCart";
import { useWishlistStore } from "@/lib/store/wishlistStore";
import { formatPrice } from "@/lib/utils";

export function ProductDetailPage() {
  const products = useStore(s => s.catalog);
  const { productId } = useParams();
  const navigate = useNavigate();
  const product = products.find((item) => item.id === productId);
  const [selection, setSelection] = useState({ productId, index: 0 });
  const image = selection.productId === productId ? selection.index : 0;
  const [options, setOptions] = useState<Record<string, string>>({});
  const toggleItem = useWishlistStore((state) => state.toggleItem);
  const wishlisted = useWishlistStore((state) =>
    product ? state.isWishlisted(product.id) : false,
  );
  if (!product)
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Product not found</h1>
        <Button className="mt-6" asChild>
          <Link to="/products">Back to shop</Link>
        </Button>
      </div>
    );

  return (
    <div className="container mx-auto px-4 py-10">
      <button
        onClick={() => navigate(-1)}
        className="mb-8 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-2xl border border-border/50 bg-muted">
            <img
              src={product.images[image]}
              alt={product.name}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            {product.images.map((src, index) => (
              <button
                key={index}
                aria-label={"View product image " + (index + 1)}
                aria-pressed={image === index}
                onClick={() => setSelection({ productId, index })}
                className={`h-20 w-20 overflow-hidden rounded-lg border-2 ${image === index ? "border-purple-500" : "border-border"}`}
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
        <div className="py-2">
          <div className="flex flex-wrap gap-2">
            {product.isNew && <Badge variant="new">New</Badge>}
            {product.isLimited && <Badge variant="limited">Limited</Badge>}
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            {product.series} · {product.category}
          </p>
          <h1 className="mt-2 font-display text-3xl font-black md:text-5xl">
            {product.name}
          </h1>
          <div className="mt-4 flex items-center gap-2">
            <div className="flex text-amber-400">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              {product.rating} ({product.reviewCount} reviews)
            </span>
          </div>
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-bold">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-muted-foreground line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          <p className="mt-6 leading-7 text-muted-foreground">
            {product.description}
          </p>
          <div className="mt-7 space-y-4">
            {product.variants.map((variant) => (
              <label key={variant.type} className="block text-sm font-medium">
                {variant.label}
                <select
                  value={options[variant.type] ?? ""}
                  onChange={(event) =>
                    setOptions({
                      ...options,
                      [variant.type]: event.target.value,
                    })
                  }
                  className="mt-2 block w-full rounded-lg border border-border bg-background px-3 py-2"
                >
                  <option value="">Choose {variant.label.toLowerCase()}</option>
                  {variant.options.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <div className="mt-8 flex gap-3">
            <Button
              size="lg"
              variant="gradient"
              className="flex-1"
              onClick={event => addToCart(event.currentTarget, product, options, product.images[image])}
              disabled={!product.stock}
            >
              <ShoppingBag className="h-5 w-5" /> Add to cart
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => toggleItem(product)}
              aria-label="Toggle wishlist"
            >
              <Heart
                className={wishlisted ? "fill-pink-500 text-pink-500" : ""}
              />
            </Button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {product.stock ? `${product.stock} in stock` : "Currently sold out"}
          </p>
        </div>
      </div>
    </div>
  );
}
