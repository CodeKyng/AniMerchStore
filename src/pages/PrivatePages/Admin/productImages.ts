import { doc, getFirestore, setDoc } from "firebase/firestore";
import { auth } from "@/lib/firebase";
import type { Product } from "@/types";

export interface ProductPhoto {
  file: File;
  preview: string;
  uploaded?: { url: string; publicId: string };
}

async function upload(photo: ProductPhoto) {
  if (photo.uploaded) return photo.uploaded;
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error("Sign in again to upload images.");
  const response = await fetch("/api/images", {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": photo.file.type },
    body: photo.file,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Image upload failed.");
  photo.uploaded = { url: result.url, publicId: result.publicId };
  return photo.uploaded;
}

export async function publishProduct(
  form: FormData,
  photos: ProductPhoto[],
  progress: (message: string) => void,
): Promise<Product> {
  const name = String(form.get("name") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const category = form.get("category") as Product["category"];
  const series = form.get("series") as Product["series"];
  if (!name || !description || !category || !series) throw new Error("Complete the product details.");
  if (!photos.length) throw new Error("Choose at least one product image.");

  const assets = [];
  for (const photo of photos) {
    progress(`Uploading image ${assets.length + 1} of ${photos.length}…`);
    assets.push(await upload(photo));
  }
  progress("Saving listing…");
  const product: Product = {
    id: crypto.randomUUID(), name, description, category, series,
    price: Number(form.get("price")), stock: Number(form.get("stock")),
    images: assets.map(asset => asset.url),
    imagePublicIds: assets.map(asset => asset.publicId),
    createdAt: Date.now(), isNew: true, rating: 0, reviewCount: 0,
    tags: [], specs: {}, variants: [], reviews: [],
  };
  await setDoc(doc(getFirestore(auth.app), "listings", product.id), product);
  return product;
}
