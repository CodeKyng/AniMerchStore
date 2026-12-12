import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { request, useStore } from "@/lib/store/account";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types";
import { OrderHistory } from "../OrderHistory";

export function AdminDashboard() {
  const catalog = useStore(s => s.catalog);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  return (
    <Tabs defaultValue="catalog">
      <TabsList>
        <TabsTrigger value="catalog">Products ({catalog.length})</TabsTrigger>
        <TabsTrigger value="customers">Customers & orders</TabsTrigger>
      </TabsList>
      <TabsContent value="customers"><OrderHistory admin /></TabsContent>
      <TabsContent value="catalog" className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>New listing</CardTitle></CardHeader>
          <CardContent>
            <form className="grid gap-4 text-sm [&_label]:grid [&_label]:gap-2" onSubmit={async event => {
              event.preventDefault();
              const form = event.currentTarget;
              setBusy(true);
              setMessage("");
              try {
                const item = await request<Product>("products", Object.fromEntries(new FormData(form)));
                useStore.setState(s => ({ catalog: [item, ...s.catalog] }));
                form.reset();
                setMessage(item.name + " is now live.");
              } catch (e) { setMessage((e as Error).message); }
              finally { setBusy(false); }
            }}>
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
              <label>Image URL<Input name="image" type="url" placeholder="https://" required /></label>
              <label>Description<textarea className="min-h-24 rounded-md border bg-background p-3" name="description" maxLength={2000} required /></label>
              <Button disabled={busy}>{busy ? "Publishing…" : "Publish product"}</Button>
              <p role="status">{message}</p>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Inventory</CardTitle></CardHeader>
          <CardContent className="max-h-[36rem] divide-y overflow-auto">
            {catalog.map(p => <Link key={p.id} className="flex items-center gap-3 py-3 text-sm hover:text-primary" to={"/products/" + p.id}>
              <img src={p.images[0]} alt="" className="h-12 w-12 rounded object-cover" />
              <div>{p.name}<p className="text-muted-foreground">{formatPrice(p.price)} · {p.stock} left</p></div>
            </Link>)}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
