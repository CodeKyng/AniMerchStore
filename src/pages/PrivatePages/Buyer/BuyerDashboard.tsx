import { Profile } from "./Profile";
import { WishlistPage } from "@/pages/WishlistPage";
import { Link, Routes, Route, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderHistory } from "../OrderHistory";
import type { Account } from "@/lib/store/account";

export function BuyerDashboard({ user }: { user: Account }) {
  return (
    <Routes>
      <Route path="profile" element={<Profile user={user} />} />
      <Route path="wishlist" element={<WishlistPage />} />
      <Route path="orders/:orderId?" element={<OrderHistory />} />
      <Route path="*" element={<Navigate to="/buyer" replace />} />
      <Route index element={
    <div className="grid items-start gap-6 md:grid-cols-[16rem_1fr]">
      <Card>
        <CardHeader><CardTitle className="break-words">{user.name}</CardTitle></CardHeader>
        <CardContent className="grid gap-3">
          <p className="break-all text-sm text-muted-foreground">{user.email}</p>
          <Button asChild><Link to="/products">Shop collection</Link></Button>
          <Button asChild variant="outline"><Link to="/buyer/wishlist">My wishlist</Link></Button>
        </CardContent>
      </Card>
      <OrderHistory recent />
    </div>
      } />
    </Routes>
  );
}
