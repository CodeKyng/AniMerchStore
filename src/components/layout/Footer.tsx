import { StoreLogo } from "@/components/layout/StoreLogo";
import { Link } from 'react-router-dom';
import { useStore } from "@/lib/store/account";
import { franchises } from '@/lib/data/series';
import { Separator } from '@/components/ui/separator';

const FOOTER_LINKS = {
  Shop: [
    { label: 'New Drops', href: '/products?sort=newest' },
    { label: 'Best Sellers', href: '/products?sort=popularity' },
    { label: 'Figures', href: '/products?category=Figures' },
    { label: 'Apparel', href: '/products?category=Apparel' },
    { label: 'Exclusive Drops', href: '/products?category=Exclusive+Drops' },
  ],
};

export function Footer() {
  const user = useStore(s => s.user);
  const dashboard = "/" + (user?.role ?? "buyer");
  const linksBySection = {
    ...FOOTER_LINKS,
    Account: [
      ...(user ? [{ label: "Dashboard", href: dashboard }] : [
        { label: "Log in", href: "/login" },
        { label: "Sign up", href: "/signup" },
      ]),
      { label: "Orders", href: dashboard + "/orders" },
      ...(user?.role === "admin" ? [
        { label: "Inventory", href: "/admin/inventory" },
        { label: "Customers", href: "/admin/customers" },
      ] : [
        { label: "Wishlist", href: user ? "/buyer/wishlist" : "/wishlist" },
        { label: "Profile", href: "/buyer/profile" },
      ]),
    ],
    Support: [
      { label: "Shopping help", href: "/help" },
      { label: "Order history", href: dashboard + "/orders" },
    ],
  };
  return (
    <footer className="border-t border-border/50 bg-card/50">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand col */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <StoreLogo />
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs mb-6">
              Premium anime merch for serious collectors. Limited drops, exclusive collabs, and the highest quality figures in the game.
            </p>

          </div>

          {/* Link columns */}
          {Object.entries(linksBySection).map(([category, links]) => (
            <div key={category}>
              <h4 className="font-semibold text-foreground mb-4 text-sm">{category}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Series */}
          <div>
            <h4 className="font-semibold text-foreground mb-4 text-sm">Series</h4>
            <ul className="space-y-2.5">
              {franchises.map((f) => (
                <li key={f.id}>
                  <Link
                    to={`/products?series=${encodeURIComponent(f.name)}`}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {f.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="mb-8" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Animerch Store. All rights reserved.</p>

        </div>
      </div>
    </footer>
  );
}
