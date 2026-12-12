import { Navigate } from "react-router-dom";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useStore, request } from "@/lib/store/account";
import { AdminDashboard } from "./Admin/AdminDashboard";
import { BuyerDashboard } from "./Buyer/BuyerDashboard";

export function Dashboard({ role }: { role: "admin" | "buyer" }) {
  const user = useStore(s => s.user);
  const [error, setError] = useState("");
  if (user === undefined) return <p className="p-8">Loading account…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role !== user.role) return <Navigate to={"/" + user.role} replace />;
  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">{role === "admin" ? "Store dashboard" : "My account"}</h1>
        <Button variant="outline" onClick={async () => {
          try {
            await request("logout", {});
            useStore.setState({ user: null });
          } catch { setError("Unable to sign out. Try again."); }
        }}>Sign out</Button>
      </div>
      {error && <p role="alert">{error}</p>}
      {role === "admin" ? <AdminDashboard /> : <BuyerDashboard user={user} />}
    </section>
  );
}
