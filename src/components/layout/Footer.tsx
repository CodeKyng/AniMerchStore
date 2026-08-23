import { Link } from 'react-router-dom';
import { Zap, Twitter, Instagram, Youtube, Github } from 'lucide-react';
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
  Support: [
    { label: 'FAQ', href: '#' },
    { label: 'Shipping Info', href: '#' },
    { label: 'Returns', href: '#' },
    { label: 'Track Order', href: '#' },
    { label: 'Contact Us', href: '#' },
  ],
  Company: [
    { label: 'About Us', href: '#' },
    { label: 'Blog', href: '#' },
    { label: 'Careers', href: '#' },
    { label: 'Press', href: '#' },
    { label: 'Affiliates', href: '#' },
  ],
};

const SOCIALS = [
  { icon: Twitter, label: 'Twitter', href: '#' },
  { icon: Instagram, label: 'Instagram', href: '#' },
  { icon: Youtube, label: 'YouTube', href: '#' },
  { icon: Github, label: 'GitHub', href: '#' },
];

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-card/50">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand col */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-vault-gradient flex items-center justify-center shadow-glow-purple">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-black text-xl">
                <span className="text-gradient-purple-pink">Otaku</span>Vault
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs mb-6">
              Premium anime merch for serious collectors. Limited drops, exclusive collabs, and the highest quality figures in the game.
            </p>
            <div className="flex items-center gap-3">
              {SOCIALS.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-purple-500/50 hover:bg-purple-500/10 transition-all"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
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
          <p>© 2024 OtakuVault. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-foreground transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
