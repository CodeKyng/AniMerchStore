import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  ArrowRight,
  Package,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/lib/store/cartStore";
import { formatPrice } from "@/lib/utils";

const SHIPPING_THRESHOLD = 75;

export function CartSheet() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, getSubtotal } =
    useCartStore();
  const subtotal = getSubtotal();
  const freeShippingRemaining = Math.max(0, SHIPPING_THRESHOLD - subtotal);
  const shippingCost = subtotal >= SHIPPING_THRESHOLD ? 0 : 8.99;
  const total = subtotal + shippingCost;
  const navigate = useNavigate();

  const handleCheckout = () => {
    closeCart();
    navigate("/checkout");
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md flex flex-col p-0"
      >
        {/* Header */}
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-border/50">
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center gap-2 font-display text-lg">
              <ShoppingBag className="w-5 h-5 text-purple-400" />
              Your Cart
              {items.length > 0 && (
                <Badge variant="default" className="ml-1 text-xs">
                  {items.reduce((s, i) => s + i.quantity, 0)}
                </Badge>
              )}
            </SheetTitle>
          </div>

          {/* Free shipping progress */}
          {subtotal > 0 && freeShippingRemaining > 0 && (
            <div className="mt-3">
              <p className="text-xs text-muted-foreground mb-1.5">
                Add{" "}
                <span className="text-purple-400 font-semibold">
                  {formatPrice(freeShippingRemaining)}
                </span>{" "}
                more for free shipping
              </p>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-vault-gradient rounded-full"
                  initial={{ width: 0 }}
                  animate={{
                    width: `${Math.min((subtotal / SHIPPING_THRESHOLD) * 100, 100)}%`,
                  }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
          )}
          {subtotal >= SHIPPING_THRESHOLD && (
            <p className="text-xs text-green-400 font-medium mt-2 flex items-center gap-1">
              <Package className="w-3 h-3" /> You qualify for free shipping! 🎉
            </p>
          )}
        </SheetHeader>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-display font-semibold text-lg mb-2">
                Your vault is empty
              </h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-[220px]">
                Add some premium anime merch to get started!
              </p>
              <Button variant="gradient" onClick={closeCart} asChild>
                <Link to="/products">Browse Products</Link>
              </Button>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              <div className="space-y-4">
                {items.map((item) => {
                  const key = `${item.product.id}|${item.selectedSize}|${item.selectedColor}|${item.selectedEdition}`;
                  return (
                    <motion.div
                      key={key}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex gap-3"
                    >
                      {/* Image */}
                      <Link
                        to={`/products/${item.product.id}`}
                        onClick={closeCart}
                        className="shrink-0"
                      >
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-20 h-20 object-cover rounded-lg border border-border/50"
                        />
                      </Link>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/products/${item.product.id}`}
                          onClick={closeCart}
                          className="text-sm font-medium hover:text-purple-400 transition-colors line-clamp-2 leading-tight"
                        >
                          {item.product.name}
                        </Link>

                        {/* Variant tags */}
                        <div className="flex flex-wrap gap-1 mt-1">
                          {item.selectedSize && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                              {item.selectedSize}
                            </span>
                          )}
                          {item.selectedColor && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                              {item.selectedColor}
                            </span>
                          )}
                          {item.selectedEdition && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                              {item.selectedEdition}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          <span className="text-sm font-bold text-purple-400">
                            {formatPrice(item.product.price * item.quantity)}
                          </span>

                          <div className="flex items-center gap-2">
                            {/* Qty controls */}
                            <div className="flex items-center gap-1 border border-border rounded-lg">
                              <button
                                onClick={() =>
                                  updateQuantity(
                                    item.product.id,
                                    item.quantity - 1,
                                    item.selectedSize,
                                    item.selectedColor,
                                    item.selectedEdition,
                                  )
                                }
                                className="w-6 h-6 flex items-center justify-center hover:bg-accent transition-colors rounded-l-lg"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-medium px-1 min-w-[1.5rem] text-center">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateQuantity(
                                    item.product.id,
                                    item.quantity + 1,
                                    item.selectedSize,
                                    item.selectedColor,
                                    item.selectedEdition,
                                  )
                                }
                                className="w-6 h-6 flex items-center justify-center hover:bg-accent transition-colors rounded-r-lg"
                                disabled={item.quantity >= item.product.stock}
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            {/* Remove */}
                            <button
                              onClick={() =>
                                removeItem(
                                  item.product.id,
                                  item.selectedSize,
                                  item.selectedColor,
                                  item.selectedEdition,
                                )
                              }
                              className="w-6 h-6 flex items-center justify-center hover:text-destructive transition-colors text-muted-foreground"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </AnimatePresence>
          )}
        </div>

        {/* Footer totals */}
        {items.length > 0 && (
          <div className="border-t border-border/50 px-6 py-5 space-y-4 bg-card/50">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>
                  {shippingCost === 0 ? (
                    <span className="text-green-400">Free</span>
                  ) : (
                    formatPrice(shippingCost)
                  )}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-base">
                <span>Total</span>
                <span className="text-gradient-purple-pink">
                  {formatPrice(total)}
                </span>
              </div>
            </div>

            <Button
              variant="gradient"
              size="lg"
              className="w-full"
              onClick={handleCheckout}
            >
              Checkout <ArrowRight className="w-4 h-4" />
            </Button>

            <button
              onClick={closeCart}
              className="w-full text-sm text-center text-muted-foreground hover:text-foreground transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
