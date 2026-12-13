import { collection, getDocs, doc, getDocFromServer, getFirestore, serverTimestamp, setDoc } from "firebase/firestore";
import { onIdTokenChanged, signOut, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { create } from "zustand";
import type { Product } from "@/types";
import { products } from "@/lib/data/products";

const adminUid = "bFJOw4pXCwY8Olu4rukDdF4j4H62";
const adminEmail = "animerchadmin@animerch.com";

export type Account = { name: string; email: string; role: "admin" | "buyer" };
export type Purchase = {
  id: string;
  date: string;
  uid: string;
  buyer: string;
  name: string;
  address: Record<string, string>;
  total: number;
  items: { productId: string; name: string; quantity: number; price: number; image: string; options: string[] }[];
};

export async function request<T>(path: string, data?: unknown): Promise<T> {
  const token = await auth.currentUser?.getIdToken();
  const headers = new Headers();
  if (token) headers.set("Authorization", "Bearer " + token);
  if (data !== undefined) headers.set("Content-Type", "application/json");
  const response = await fetch("/api/" + path, {
    method: data === undefined ? "GET" : "POST",
    headers,
    body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401 && token) await signOut(auth);
    throw new Error(result.error);
  }
  return result;
}

export const useStore = create<{
  user: Account | null | undefined;
  profileError: boolean;
  catalog: Product[];
}>(() => ({ user: undefined, profileError: false, catalog: products }));

export async function refreshCatalog() {
  const snapshot = await getDocs(collection(db, "listings"));
  const items = new Map(products.map(product => [product.id, product]));
  for (const listing of snapshot.docs) items.set(listing.id, listing.data() as Product);
  const catalog = [...items.values()].sort((a,b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  useStore.setState({ catalog });
}

const db = getFirestore(auth.app);
let revision = 0;

export async function syncProfile(user: User) {
  const current = ++revision;
  try {
    const { claims } = await user.getIdTokenResult();
    if (auth.currentUser !== user || current !== revision) return;
    const isAdmin = user.uid === adminUid &&
      typeof claims.email === "string" && claims.email.toLowerCase() === adminEmail;
    const account: Account = {
      name: user.displayName?.trim() || user.email || "Buyer",
      email: user.email ?? "",
      role: isAdmin ? "admin" : "buyer",
    };
    const profile = doc(db, "users", user.uid);
    await setDoc(profile, {
      uid: user.uid,
      ...account,
      updatedAt: serverTimestamp(),
    }, { merge: true });
    if (auth.currentUser !== user || current !== revision) return;
    const saved = await getDocFromServer(profile);
    if (auth.currentUser !== user || current !== revision) return;
    if (saved.get("uid") !== user.uid || saved.get("role") !== account.role) {
      throw new Error("Firestore profile verification failed.");
    }
    useStore.setState({ user: account, profileError: false });
  } catch (error) {
    if (auth.currentUser === user && current === revision) {
      useStore.setState({ profileError: true, user: null });
      throw error;
    }
  }
}

onIdTokenChanged(auth, user => {
  if (!user) {
    revision++;
    useStore.setState({ user: null, profileError: false });
    return;
  }
  void syncProfile(user).catch(() => {
    // The app displays a retry action while the profile is unsaved.
  });
});
refreshCatalog().catch(console.error);
