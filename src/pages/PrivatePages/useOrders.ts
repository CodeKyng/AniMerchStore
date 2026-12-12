import { useEffect, useState } from "react";
import { request, type Purchase } from "@/lib/store/account";

export function useOrders() {
  const [orders, setOrders] = useState<Purchase[]>();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    request<Purchase[]>("orders")
      .then(data => { if (active) setOrders(data); })
      .catch(() => { if (active) setError("Orders are unavailable. Please try again later."); });
    return () => { active = false; };
  }, []);
  return { orders, error };
}
