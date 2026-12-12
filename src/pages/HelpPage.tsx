import { Link } from "react-router-dom";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { useStore } from "@/lib/store/account";

export function HelpPage() {
  const user = useStore(s => s.user);
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12">
      <h1 className="font-display text-3xl font-bold">Shopping help</h1>
      <Card>
        <CardHeader><CardTitle>How much is shipping?</CardTitle></CardHeader>
        <CardContent>Shipping costs $8.99 for orders under $75. Orders of $75 or more ship free.</CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Where can I find my order?</CardTitle></CardHeader>
        <CardContent>Open <Link className="text-primary underline" to={"/" + (user?.role ?? "buyer") + "/orders"}>order history</Link> and select your order number to see items, totals and delivery details.</CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>How do I save a product?</CardTitle></CardHeader>
        <CardContent>Select the heart on a product to add it to your <Link to="/wishlist" className="text-primary underline">wishlist</Link> on this device.</CardContent>
      </Card>
    </div>
  );
}
