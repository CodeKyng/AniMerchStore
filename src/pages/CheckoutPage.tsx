import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { request, refreshCatalog, useStore } from "@/lib/store/account";
import { Input } from "@/components/ui/input";
import { StoreLogo } from "@/components/layout/StoreLogo";
import { Link } from "react-router-dom";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/lib/store/cartStore";
import { formatPrice } from "@/lib/utils";

export function CheckoutPage() {
  const { items, getSubtotal, clearCart } = useCartStore();
  const user = useStore(s => s.user);
  const navigate = useNavigate();
  const [id] = useState(() => crypto.randomUUID());
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user === undefined) return null;
  if (!user) return <Navigate to="/login" replace />;
  const subtotal = getSubtotal();
  const shipping = subtotal >= 75 ? 0 : subtotal ? 8.99 : 0;
  if (!items.length)
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Your cart is empty</h1>
        <Button className="mt-6" asChild>
          <Link to="/products">Explore the collection</Link>
        </Button>
      </div>
    );
  return (
    <div className="min-h-screen bg-muted/20">
      <div className="container mx-auto max-w-5xl px-4 py-10">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> <StoreLogo />
        </Link>
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <form
            className="rounded-2xl border border-border/60 bg-card p-6 md:p-8"
            onSubmit={async (event) => {
              event.preventDefault();
              setBusy(true);
              try {
                await request("orders", {
                  ...Object.fromEntries(new FormData(event.currentTarget)),
                  id,
                  items: items.map(item => ({
                    productId: item.product.id, price: item.product.price, quantity: item.quantity,
                    size: item.selectedSize, color: item.selectedColor, edition: item.selectedEdition,
                  })),
                });
                clearCart();
                refreshCatalog().catch(console.error);
                navigate("/" + user.role + "/orders/" + id, { replace: true });
              } catch (e) {
                setError((e as Error).message);
                setBusy(false);
              }
            }}
          >
            <h1 className="font-display text-3xl font-black">Checkout</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Secure your next piece from the vault.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                "First name",
                "Last name",
                "Email address",
                "Phone number",
                "Address",
                "City",
                "Postcode",
                "Country",
              ].map((label) => (
                <label
                  key={label}
                  className="text-sm font-medium sm:last:col-span-2"
                >
                  {label}
                  <Input
                    name={label}
                    type={label === "Email address" ? "email" : "text"}
                    defaultValue={label === "Email address" ? user.email : undefined}
                    required
                    placeholder={label}
                    className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:border-purple-500"
                  />
                </label>
              ))}
            </div>
            {error && <p role="alert">{error}</p>}
            <Button disabled={busy} type="submit"
              variant="gradient"
              size="lg"
              className="mt-8 w-full"
            >
              <LockKeyhole className="h-4 w-4" /> Place order
            </Button>
          </form>
          <aside className="h-fit rounded-2xl border border-border/60 bg-card p-6">
            <h2 className="font-display text-xl font-bold">Order summary</h2>
            <div className="mt-5 space-y-4">
              {items.map((item) => (
                <div key={item.product.id} className="flex gap-3">
                  <img
                    src={item.product.images[0]}
                    alt=""
                    className="h-14 w-14 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">
                    {formatPrice(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>{shipping ? formatPrice(shipping) : "Free"}</span>
              </div>
              <div className="flex justify-between pt-2 text-base font-bold">
                <span>Total</span>
                <span>{formatPrice(subtotal + shipping)}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
