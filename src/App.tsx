import { auth } from "@/lib/firebase";
import { syncProfile, useStore } from "@/lib/store/account";
import { Button } from "@/components/ui/button";
import { HelpPage } from "@/pages/HelpPage";
import { AuthPage } from "@/pages/AuthPage";
import { Dashboard } from "@/pages/PrivatePages/Dashboard";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartSheet } from "@/components/layout/CartSheet";
import { HomePage } from "@/pages/HomePage";
import { ProductsPage } from "@/pages/ProductsPage";
import { ProductDetailPage } from "@/pages/ProductDetailPage";
import { WishlistPage } from "@/pages/WishlistPage";
import { CheckoutPage } from "@/pages/CheckoutPage";

function AppLayout() {
  const profileError = useStore(s => s.profileError);
  const location = useLocation();
  if (location.pathname === "/login") return <AuthPage key="login" />;
  if (location.pathname === "/signup") return <AuthPage key="signup" signup />;
  const isCheckout = location.pathname === "/checkout";

  return (
    <div className="min-h-screen bg-background">
      {!isCheckout && <Header />}
      <main className={isCheckout ? "" : "pt-20"}>
        {profileError && (
          <div role="alert" className="flex flex-wrap items-center justify-center gap-3 bg-muted p-3 text-sm">
            Your profile could not be saved to Firestore.
            <Button variant="outline" onClick={() => {
              if (auth.currentUser) void syncProfile(auth.currentUser).catch(() => undefined);
            }}>Retry</Button>
          </div>
        )}
        <Routes>
          <Route path="/help" element={<HelpPage />} />
          <Route path="/admin/*" element={<Dashboard role="admin" />} />
          <Route path="/buyer/*" element={<Dashboard role="buyer" />} />
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage key={location.search} />} />
          <Route path="/products/:productId" element={<ProductDetailPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isCheckout && <Footer />}
      <CartSheet />
    </div>
  );
}

export default AppLayout;
