import { useCartStore, type CartOptions } from "@/lib/store/cartStore";
import type { Product } from "@/types";

export function addToCart(
  source: Element,
  product: Product,
  options: CartOptions = {},
  image = product.images[0],
) {
  const cart = useCartStore.getState();
  const count = cart.getItemCount();
  if (product.stock <= 0) return;
  cart.addItem(product, options);
  if (cart.getItemCount() <= count) return;

  const target = document.getElementById("cart-button");
  if (!target || !source.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const start = source.getBoundingClientRect();
  const end = target.getBoundingClientRect();
  const x = start.left + start.width / 2;
  const y = start.top + start.height / 2;
  const dx = end.left + end.width / 2 - x;
  const dy = end.top + end.height / 2 - y;
  const lift = Math.min(100, Math.max(0, y + dy / 2 - 54));
  const spin = dx < 0 ? -360 : 360;

  const card = document.createElement("img");
  card.src = image;
  card.alt = "";
  card.className = "pointer-events-none fixed z-[100] h-20 w-20 rounded-xl border-2 border-purple-400 bg-card object-cover shadow-xl";
  card.style.left = x - 40 + "px";
  card.style.top = y - 40 + "px";
  document.body.append(card);

  const flight = card.animate([
    { transform: "scale(0.65)", opacity: 0.8 },
    { transform: `translate(${dx * 0.38}px, ${dy * 0.5 - lift}px) rotate(${spin * 0.45}deg) scale(1)`, opacity: 1, offset: 0.45 },
    { transform: `translate(${dx}px, ${dy}px) rotate(${spin}deg) scale(0.14)`, opacity: 0.4 },
  ], { duration: 650, easing: "cubic-bezier(.3,0,.5,1)" });

  flight.oncancel = () => card.remove();
  flight.onfinish = () => {
    card.remove();
    if (target.isConnected) {
      target.animate([{ scale: "1" }, { scale: "1.24" }, { scale: "1" }], { duration: 230 });
    }
  };
}
