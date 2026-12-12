import { create } from "zustand";
import type { Product } from "@/types";
import { products } from "@/lib/data/products";

export type Account = { name: string; email: string; role: "admin" | "buyer" };
export type Purchase = {
  id: string;
  date: string;
  buyer: string;
  name: string;
  address: Record<string, string>;
  total: number;
  items: { name: string; quantity: number; price: number; image: string; options: string[] }[];
};

export async function request<T>(path: string, data?: unknown): Promise<T> {
  const response = await fetch("/api/" + path, data === undefined ? {} : {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401) useStore.setState({ user: null });
    throw new Error(result.error);
  }
  return result;
}

export const useStore = create<{
  user: Account | null | undefined;
  catalog: Product[];
}>(() => ({ user: undefined, catalog: products }));

export async function refreshCatalog() {
  const catalog = await request<Product[]>("products");
  useStore.setState({ catalog });
}

request<Account | null>("session")
  .then(user => useStore.setState({ user }))
  .catch(() => useStore.setState({ user: null }));
refreshCatalog().catch(console.error);
