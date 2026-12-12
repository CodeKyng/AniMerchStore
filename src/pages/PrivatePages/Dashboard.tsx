import { Navigate, NavLink } from "react-router-dom";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useStore } from "@/lib/store/account";
import { AdminDashboard } from "./Admin/AdminDashboard";
import { BuyerDashboard } from "./Buyer/BuyerDashboard";

const pages = {
  admin: { "": "Overview", inventory: "Inventory", new: "New listing", orders: "Orders", customers: "Customers" },
  buyer: { "": "Overview", orders: "Orders", wishlist: "Wishlist", profile: "Profile" },
};

export function Dashboard({ role }: { role: "admin" | "buyer" }) {
  const user = useStore(s => s.user);
  const [error, setError] = useState("");
  if (user === undefined) return <p className="p-8">Loading account…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role !== user.role) return <Navigate to={"/" + user.role} replace />;
  return (
    <section key={user.email} className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">{role === "admin" ? "Store dashboard" : "My account"}</h1>
        <Button variant="outline" onClick={async () => {
          try {
            await signOut(auth);
          } catch { setError("Unable to sign out. Try again."); }
        }}>Sign out</Button>
      </div>
      <nav aria-label="Dashboard" className="flex flex-wrap gap-1 rounded-xl bg-muted p-1">
        {Object.entries(pages[role]).map(([path, label]) => (
          <NavLink key={path} end={!path} to={path ? "/" + role + "/" + path : "/" + role}
            className={({ isActive }) => "rounded-lg px-4 py-2 text-sm font-medium " + (isActive ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}>
            {label}
          </NavLink>
        ))}
      </nav>
      {error && <p role="alert">{error}</p>}
      {role === "admin" ? <AdminDashboard /> : <BuyerDashboard user={user} />}
    </section>
  );
}
