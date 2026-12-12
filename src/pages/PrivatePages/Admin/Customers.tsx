import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/utils";
import { useOrders } from "../useOrders";

export function Customers() {
  const [query, setQuery] = useState("");
  const { orders, error } = useOrders();
  const customers = new Map<string, { name: string; email: string; count: number; total: number }>();
  for (const order of orders ?? []) {
    const customer = customers.get(order.uid) ?? { name: order.name, email: order.buyer, count: 0, total: 0 };
    customer.count++;
    customer.total += order.total;
    customers.set(order.uid, customer);
  }
  const matches = [...customers].filter(([, c]) =>
    (c.name + " " + c.email).toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <Card>
      <CardHeader>
        <CardTitle>Customers</CardTitle>
        <Input aria-label="Search customers" placeholder="Search name or email" value={query} onChange={event => setQuery(event.target.value)} />
      </CardHeader>
      <CardContent className="divide-y">
        {error || (!orders ? "Loading customers…" : !matches.length && (query ? "No matches." : "No purchases yet."))}
        {matches.map(([uid, c]) => (
          <Link key={uid} to={"/admin/orders?customer=" + encodeURIComponent(uid)} className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm hover:text-primary">
            <div className="break-all"><strong>{c.name}</strong><p>{c.email}</p></div>
            <div>{c.count} {c.count === 1 ? "order" : "orders"} · {formatPrice(c.total)} →</div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
