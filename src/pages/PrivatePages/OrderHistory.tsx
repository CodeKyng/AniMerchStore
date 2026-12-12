import { Link, useParams, useSearchParams } from "react-router-dom";
import { useOrders } from "./useOrders";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/utils";

export function OrderHistory({ admin = false, recent = false }: { admin?: boolean; recent?: boolean }) {
  const { orders, error } = useOrders();
  const { orderId } = useParams();
  const [params] = useSearchParams();
  const customer = admin ? params.get("customer") : null;
  const [query, setQuery] = useState("");
  const path = admin ? "/admin/orders" : "/buyer/orders";
  const results = orders?.filter(o => {
    if (orderId) return o.id === orderId;
    if (customer && customer !== o.uid) return false;
    return [o.buyer, o.name, o.id, ...Object.values(o.address)]
      .join(" ").toLowerCase().includes(query.trim().toLowerCase());
  }).slice(0, recent ? 3 : undefined);
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>{orderId ? "Order details" : recent ? "Recent orders" : admin ? "Orders" : "My orders"}</CardTitle>
        {(recent || orderId || customer) && <Link className="text-sm text-primary" to={path}>View all orders</Link>}
        {!recent && !orderId && <Input aria-label="Search orders" placeholder={admin ? "Search name, email, phone or order number" : "Search order number or delivery details"} value={query} onChange={e => setQuery(e.target.value)} />}
      </CardHeader>
      <CardContent className="space-y-5 break-words text-sm">
        {error || (!results ? "Loading orders…" : !results.length && (orderId || customer || query ? "No matches." : "No orders yet."))}
        {results?.map(order => (
          <article key={order.id} className="space-y-3">
            <Separator />
            <div className="flex flex-wrap justify-between gap-2 font-semibold">
              <span><Link className="text-primary underline" to={path + "/" + order.id}>#{order.id.slice(0,8)}</Link> · {new Date(order.date).toLocaleDateString()}</span>
              <span>{formatPrice(order.total)}</span>
            </div>
            {admin && <p>{order.name} · {order.buyer}</p>}
            {order.items.map((item,i) => (
              <div key={i} className="flex items-center gap-3">
                <img alt="" src={item.image} className="h-12 w-12 rounded-md object-cover" />
                <div><Link className="hover:underline" to={"/products/" + item.productId}>{item.name}</Link> × {item.quantity}<p className="text-muted-foreground">{item.options.join(" · ")}</p></div>
              </div>
            ))}
            <details open={Boolean(orderId)}>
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
