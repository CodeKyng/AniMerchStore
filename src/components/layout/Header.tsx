import { useStore } from "@/lib/store/account";
import { StoreLogo } from "@/components/layout/StoreLogo";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  UserRound,
  Search,
  ShoppingBag,
  Heart,
  Sun,
  Moon,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCartStore } from "@/lib/store/cartStore";
import { useWishlistStore } from "@/lib/store/wishlistStore";
import { useThemeStore } from "@/lib/store/themeStore";
import { franchises } from "@/lib/data/series";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "New Drops", href: "/products?sort=newest" },
  { label: "Figures", href: "/products?category=Figures" },
  { label: "Apparel", href: "/products?category=Apparel" },
  { label: "Exclusives", href: "/products?category=Exclusive+Drops" },
];

export function Header() {
  const user = useStore(s => s.user);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [seriesMenuOpen, setSeriesMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const cartCount = useCartStore((s) => s.getItemCount());
  const openCart = useCartStore((s) => s.openCart);
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-40 transition-all duration-300",
          scrolled ? "glass border-b border-border/50 py-2" : "py-4",
        )}
      >
        <div className="container mx-auto px-4 flex items-center gap-1 sm:gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0 mr-2">
            <StoreLogo />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1 flex-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-accent"
              >
                {link.label}
              </Link>
            ))}

            {/* Series mega-menu */}
            <div
              className="relative"
              onMouseEnter={() => setSeriesMenuOpen(true)}
              onMouseLeave={() => setSeriesMenuOpen(false)}
            >
              <button className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-accent">
                Series{" "}
                <ChevronDown
                  className={cn(
                    "w-3 h-3 transition-transform",
                    seriesMenuOpen && "rotate-180",
                  )}
                />
              </button>

              <AnimatePresence>
                {seriesMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 mt-2 w-72 glass rounded-xl border border-border/50 p-3 shadow-2xl"
                  >
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-2">
                      Browse Series
                    </p>
                    <div className="grid grid-cols-1 gap-1">
                      {franchises.map((f) => (
                        <Link
                          key={f.id}
                          to={`/products?series=${encodeURIComponent(f.name)}`}
                          className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-accent/50 transition-colors group"
                        >
                          <span className="text-lg">{f.logoText}</span>
                          <div>
                            <p className="text-sm font-medium group-hover:text-purple-400 transition-colors">
                              {f.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {f.productCount} products
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1 ml-auto">
            {/* Search toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSearchOpen((v) => !v)}
              className="text-muted-foreground hover:text-foreground"
            >
              {searchOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Search className="w-5 h-5" />
              )}
            </Button>

            {/* Theme toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="text-muted-foreground hover:text-foreground"
            >
              {theme === "dark" ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </Button>

            <Button asChild variant="ghost" size="icon" className="text-muted-foreground">
              <Link to={user ? "/" + user.role : "/login"} aria-label={user ? "My dashboard" : "Log in or sign up"}>
                <UserRound className="h-5 w-5" />
              </Link>
            </Button>

            {/* Wishlist */}
            <Link to={user?.role === "buyer" ? "/buyer/wishlist" : "/wishlist"} aria-label="Wishlist">
              <Button
                variant="ghost"
                size="icon"
                className="relative text-muted-foreground hover:text-foreground"
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-pink-500 text-white text-[10px] flex items-center justify-center font-bold">
                    {wishlistCount}
                  </span>
                )}
              </Button>
            </Link>

            {/* Cart */}
            <Button
              variant="ghost"
              size="icon"
              className="relative text-muted-foreground hover:text-foreground"
              id="cart-button"
              aria-label={`Open cart, ${cartCount} items`}
              onClick={openCart}
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-purple-500 text-white text-[10px] flex items-center justify-center font-bold"
                >
                  {cartCount}
                </motion.span>
              )}
            </Button>

            {/* Mobile menu */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-muted-foreground hover:text-foreground"
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Search bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-border/50"
            >
              <form
                onSubmit={handleSearch}
                className="container mx-auto px-4 py-3"
              >
                <div className="relative max-w-xl mx-auto">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products, series, characters..."
                    className="pl-10 border-purple-500/30 focus-visible:ring-purple-500/50"
                  />
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile nav sheet */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 z-40 w-72 glass border-r border-border/50 p-6 lg:hidden overflow-y-auto"
            >
              <div className="flex items-center gap-2 mb-8">
                <Link to="/" onClick={() => setMobileMenuOpen(false)}><StoreLogo /></Link>
              </div>

              <nav className="space-y-1 mb-6">
                <Link className="block px-3 py-2 font-medium text-primary" to={user ? "/" + user.role : "/login"} onClick={() => setMobileMenuOpen(false)}>
                  {user ? "Dashboard" : "Log in"}
                </Link>
                {!user && <Link className="block px-3 py-2" to="/signup" onClick={() => setMobileMenuOpen(false)}>Sign up</Link>}
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    to={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-accent hover:text-foreground text-muted-foreground transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>

              <div className="border-t border-border/50 pt-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2">
                  Series
                </p>
                {franchises.map((f) => (
                  <Link
                    key={f.id}
                    to={`/products?series=${encodeURIComponent(f.name)}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent transition-colors group"
                  >
                    <span className="text-base">{f.logoText}</span>
                    <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                      {f.name}
                    </span>
                  </Link>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
