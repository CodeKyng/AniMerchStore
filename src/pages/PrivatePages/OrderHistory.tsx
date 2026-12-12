import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { request, type Purchase } from "@/lib/store/account";
import { formatPrice } from "@/lib/utils";

export function OrderHistory({ admin = false }: { admin?: boolean }) {
  const [orders, setOrders] = useState<Purchase[]>();
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    request<Purchase[]>("orders").then(setOrders).catch(e => setError(e.message));
  }, []);
  const results = orders?.filter(o => [o.buyer, o.name, o.id, ...Object.values(o.address)]
    .join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>{admin ? "Customers and orders" : "My orders"}</CardTitle>
        {admin && <Input aria-label="Search orders" placeholder="Search name, email, phone or order number" value={query} onChange={e => setQuery(e.target.value)} />}
      </CardHeader>
      <CardContent className="space-y-5 break-words text-sm">
        {error || (!results ? "Loading orders…" : !results.length && (query ? "No matches." : "No orders yet."))}
        {results?.map(order => (
          <article key={order.id} className="space-y-3">
            <Separator />
            <div className="flex flex-wrap justify-between gap-2 font-semibold">
              <span>#{order.id.slice(0,8)} · {new Date(order.date).toLocaleDateString()}</span>
              <span>{formatPrice(order.total)}</span>
            </div>
            {admin && <p>{order.name} · {order.buyer}</p>}
            {order.items.map((item,i) => (
              <div key={i} className="flex items-center gap-3">
                <img alt="" src={item.image} className="h-12 w-12 rounded-md object-cover" />
                <div>{item.name} × {item.quantity}<p className="text-muted-foreground">{item.options.join(" · ")}</p></div>
              </div>
            ))}
            <details>
              <summary className="cursor-pointer text-primary">Delivery details</summary>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                {Object.entries(order.address).map(([key,value]) => <div className="contents" key={key}><dt className="text-muted-foreground">{key}</dt><dd className="min-w-0">{value}</dd></div>)}
              </dl>
            </details>
          </article>
        ))}
      </CardContent>
    </Card>
  );
}
