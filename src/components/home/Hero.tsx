import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Zap, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const HERO_PRODUCTS = [
  {
    id: 1,
    series: 'Jujutsu Kaisen',
    title: 'Gojo Satoru\nInfinity Figure',
    subtitle: 'Limited 1/6 Scale · LED Base',
    badge: 'New Drop',
    image: 'https://images.unsplash.com/photo-1608889476518-738c9b1dcb40?w=1200&q=85',
    href: '/products/jjk-001',
    accent: '#8b5cf6',
  },
  {
    id: 2,
    series: 'Demon Slayer',
    title: 'Corps Streetwear\nHoodie Drop',
    subtitle: '420 GSM · 6 Colours Available',
    badge: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=1200&q=85',
    href: '/products/ds-002',
    accent: '#ef4444',
  },
  {
    id: 3,
    series: 'One Piece',
    title: 'Luffy Gear 5\nSun God Figure',
    subtitle: 'Premium 1/6 Scale · Limited Stock',
    badge: 'Limited',
    image: 'https://images.unsplash.com/photo-1601513237763-10aaaa60fbcf?w=1200&q=85',
    href: '/products/op-001',
    accent: '#f59e0b',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

export function Hero() {
  const featured = HERO_PRODUCTS[0];

  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-vault-dark">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src={featured.image}
          alt=""
          className="w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-vault-dark via-vault-dark/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-vault-dark via-transparent to-transparent" />
      </div>

      {/* Glow orbs */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-purple-600/20 blur-3xl animate-glow-pulse" />
      <div className="absolute bottom-1/4 left-1/3 w-64 h-64 rounded-full bg-pink-600/15 blur-3xl animate-glow-pulse" style={{ animationDelay: '1s' }} />

      <div className="container mx-auto px-4 py-24 relative z-10">
        <div className="max-w-3xl">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Series badge */}
            <motion.div variants={itemVariants} className="mb-6">
              <Badge className="bg-purple-500/20 text-purple-300 border border-purple-500/30 text-sm px-4 py-1.5 font-medium">
                <Zap className="w-3.5 h-3.5 mr-1.5" />
                {featured.series} · {featured.badge}
              </Badge>
            </motion.div>

            {/* Title */}
            <motion.h1
              variants={itemVariants}
              className="font-display text-5xl md:text-7xl font-black leading-[0.95] tracking-tight mb-6"
            >
              {featured.title.split('\n').map((line, i) => (
                <span key={i} className="block">
                  {i === 0 ? (
                    <span className="text-white">{line}</span>
                  ) : (
                    <span className="text-gradient-purple-pink">{line}</span>
                  )}
                </span>
              ))}
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={itemVariants}
              className="text-lg text-muted-foreground mb-8 max-w-md"
            >
              {featured.subtitle} — Only available through Animerch Store.
            </motion.p>

            {/* CTA buttons */}
            <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
              <Button variant="gradient" size="xl" asChild>
                <Link to={featured.href}>
                  <ShoppingBag className="w-5 h-5" />
                  Shop Now
                </Link>
              </Button>
              <Button variant="outline-glow" size="xl" asChild>
                <Link to="/products">
                  Browse All
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div
              variants={itemVariants}
              className="flex items-center gap-8 mt-12 pt-8 border-t border-border/30"
            >
              {[
                { value: '500+', label: 'Exclusive Products' },
                { value: '50K+', label: 'Happy Collectors' },
                { value: '4.9★', label: 'Average Rating' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-display font-bold text-2xl text-white">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Mini product cards on the right */}
        <div className="hidden xl:flex flex-col gap-3 absolute right-12 top-1/2 -translate-y-1/2 w-52">
          {HERO_PRODUCTS.slice(1).map((p, idx) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + idx * 0.2, duration: 0.5 }}
            >
              <Link to={p.href} className="group flex gap-3 glass rounded-xl p-3 hover:border-purple-500/30 transition-all">
                <img
                  src={p.image}
                  alt={p.series}
                  className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[10px] text-muted-foreground">{p.series}</p>
                  <p className="text-xs font-semibold line-clamp-2 group-hover:text-purple-400 transition-colors">
                    {p.title.replace('\n', ' ')}
                  </p>
                  <Badge variant="new" className="mt-1 text-[9px] px-1.5 py-0">{p.badge}</Badge>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
