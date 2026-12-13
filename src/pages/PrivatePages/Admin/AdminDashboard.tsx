import { useEffect, useRef, useState } from "react";
import { Customers } from "./Customers";
import { Link, useSearchParams, Routes, Route, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore } from "@/lib/store/account";
import { formatPrice } from "@/lib/utils";
import { publishProduct, type ProductPhoto } from "./productImages";
import { OrderHistory } from "../OrderHistory";

export function AdminDashboard() {
  const catalog = useStore(s => s.catalog);
  const lowStock = catalog.filter(p => p.stock <= 5);
  return (
    <Routes>
      <Route path="orders/:orderId?" element={<OrderHistory admin />} />
      <Route path="customers" element={<Customers />} />
      <Route path="new" element={<NewListing />} />
      <Route path="inventory" element={<Inventory />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
      <Route index element={
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: "Products", value: catalog.length, to: "/admin/inventory" },
              { label: "5 or fewer left", value: lowStock.length, to: "/admin/inventory?low=1" },
              { label: "New listing", value: "+", to: "/admin/new" },
            ].map(item => <Link key={item.label} to={item.to}>
              <Card className="p-5 hover:border-primary">
                <p className="text-sm text-muted-foreground">{item.label}</p>
                <p className="mt-2 text-3xl font-bold">{item.value}</p>
              </Card>
            </Link>)}
          </div>
          <OrderHistory admin recent />
        </div>
      } />
    </Routes>
  );
}

function NewListing() {
  const catalog = useStore(s => s.catalog);
  const [photos, setPhotos] = useState<ProductPhoto[]>([]);
  const previews = useRef(new Set<string>());
  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, []);

  function selectPhotos(files: File[]) {
    if (photos.length + files.length > 8) return setMessage("Choose up to eight images.");
    if (files.some(file => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || !file.size || file.size > 8 * 1024 * 1024)) {
      return setMessage("Choose JPEG, PNG or WebP files up to 8 MB each.");
    }
    const additions = files.map(file => {
      const preview = URL.createObjectURL(file);
      previews.current.add(preview);
      return { file, preview };
    });
    setPhotos([...photos, ...additions]);
    setMessage("");
  }

  function removePhoto(photo: ProductPhoto) {
    URL.revokeObjectURL(photo.preview);
    previews.current.delete(photo.preview);
    setPhotos(photos.filter(item => item !== photo));
  }

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  return (
        <Card className="max-w-2xl">
          <CardHeader><CardTitle>New listing</CardTitle></CardHeader>
          <CardContent>
            <form className="grid gap-4 text-sm [&_label]:grid [&_label]:gap-2" onSubmit={async event => {
              event.preventDefault();
              const form = event.currentTarget;
              setBusy(true);
              setMessage("");
              try {
                const item = await publishProduct(new FormData(form), photos, setMessage);
                useStore.setState(s => ({ catalog: [item, ...s.catalog] }));
                previews.current.forEach(url => URL.revokeObjectURL(url));
                previews.current.clear();
                setPhotos([]);
                form.reset();
                setMessage(item.name + " is now live.");
              } catch (e) { setMessage((e as Error).message); }
              finally { setBusy(false); }
            }}>
              <fieldset disabled={busy} className="grid min-w-0 gap-4">
              <label>Product name<Input name="name" required maxLength={150} /></label>
              <div className="grid grid-cols-2 gap-3">
                <label>Price (USD)<Input name="price" type="number" min="0.01" step="0.01" required /></label>
                <label>In stock<Input name="stock" type="number" min="1" required /></label>
              </div>
              {(["category","series"] as const).map(key => (
                <label key={key} className="capitalize">{key}
                  <Select name={key} required>
                    <SelectTrigger><SelectValue placeholder={"Choose " + key} /></SelectTrigger>
                    <SelectContent>{[...new Set(catalog.map(p => p[key]))].sort().map(value =>
                      <SelectItem key={value} value={value}>{value}</SelectItem>
                    )}</SelectContent>
                  </Select>
                </label>
              ))}
              <label>Product images
                <Input type="file" multiple accept="image/jpeg,image/png,image/webp"
                  disabled={photos.length >= 8}
                  onChange={event => {
                    selectPhotos(Array.from(event.target.files ?? []));
                    event.target.value = "";
                  }} />
                <span className="text-xs text-muted-foreground">Up to 8 images · JPEG, PNG or WebP · 8 MB each. The main image appears on store cards.</span>
              </label>
              {photos.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {photos.map((photo, index) => (
                    <div key={photo.preview} className="space-y-2 rounded-xl border p-2">
                      <img src={photo.preview} alt={photo.file.name} className="aspect-square w-full rounded-lg bg-muted object-contain" />
                      <Button type="button" size="sm" className="w-full" variant={index ? "outline" : "default"}
                        disabled={!index} onClick={() => setPhotos([photo, ...photos.filter(item => item !== photo)])}>
                        {index ? "Make main" : "Main image"}
                      </Button>
                      <Button type="button" size="sm" variant="ghost" className="w-full" aria-label={"Remove " + photo.file.name}
                        onClick={() => removePhoto(photo)}>Remove</Button>
                    </div>
                  ))}
                </div>
              )}
              <label>Description<textarea className="min-h-24 rounded-md border bg-background p-3" name="description" maxLength={2000} required /></label>
              <Button disabled={busy}>{busy ? "Publishing…" : "Publish product"}</Button>
              </fieldset>
              <p role="status">{message}</p>
            </form>
          </CardContent>
        </Card>
  );
}

function Inventory() {
  const catalog = useStore(s => s.catalog);
  const [params] = useSearchParams();
  const low = params.has("low");
  const [query, setQuery] = useState("");
  const results = catalog.filter(p => (!low || p.stock <= 5) &&
    (p.name + " " + p.series).toLowerCase().includes(query.trim().toLowerCase()));
  return (
        <Card>
          <CardHeader>
            <CardTitle>Inventory</CardTitle>
            <Link className="text-sm text-primary" to={low ? "/admin/inventory" : "/admin/inventory?low=1"}>{low ? "Show all products" : "Show low stock"}</Link>
            <Input aria-label="Search inventory" placeholder="Search product or series" value={query} onChange={e => setQuery(e.target.value)} />
          </CardHeader>
          <CardContent className="max-h-[36rem] divide-y overflow-auto">
            {!results.length && <p>No matching products.</p>}
            {results.map(p => <Link key={p.id} className="flex items-center gap-3 py-3 text-sm hover:text-primary" to={"/products/" + p.id}>
              <img src={p.images[0]} alt="" className="h-12 w-12 rounded object-cover" />
              <div>{p.name}<p className="text-muted-foreground">{formatPrice(p.price)} · {p.stock} left</p></div>
            </Link>)}
          </CardContent>
        </Card>

  );
}
