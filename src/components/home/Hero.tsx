import { useEffect, useMemo, useState } from 'react';
import { useStore } from '@/lib/store/account';
import { formatPrice } from '@/lib/utils';
import { useThemeStore } from '@/lib/store/themeStore';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Zap, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

export function Hero() {
  const theme = useThemeStore(state => state.theme);
  const catalog = useStore(state => state.catalog);
  const bestsellers = useMemo(
    () => catalog.filter(product => product.isBestseller && product.stock > 0),
    [catalog],
  );
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const count = bestsellers.length;

  useEffect(() => {
    if (count < 2 || hovered || focused) return;
    const timer = window.setInterval(() => {
      setIndex(current => (current + 1) % count);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [count, index, hovered, focused]);

  const featured = bestsellers[index % count] ?? catalog.find(product => product.stock > 0);
  if (!featured) return null;
  const upcoming = bestsellers.slice(index + 1).concat(bestsellers.slice(0, index))
    .filter(product => product.id !== featured.id).slice(0, 2);
  const words = featured.name.split(' ');
  const split = Math.ceil(words.length / 2);
  const title = [words.slice(0, split).join(' '), words.slice(split).join(' ')];

  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-white dark:bg-vault-dark">
      <div className="absolute inset-x-0 top-0 h-[26rem] md:h-full">
        <img
          src={theme === 'dark' ? '/hero-gojo.png' : '/hero-gojo-light.png'}
          alt=""
          fetchPriority="high"
          className="h-full w-full object-cover object-[76%_top] md:object-[62%_top] xl:object-right-top"
        />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-white/95 via-white/60 dark:from-vault-dark/95 dark:via-vault-dark/55 to-transparent md:block" />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/60 to-transparent dark:from-vault-dark dark:via-vault-dark/30 md:via-transparent dark:md:via-transparent" />
      </div>

      <div
        className="container mx-auto px-4 pb-14 pt-64 md:py-24 relative z-10"
        onMouseOver={event => setHovered(event.target instanceof Element && !!event.target.closest('a'))}
        onMouseLeave={() => setHovered(false)}
        onFocus={event => setFocused(event.target.tagName === 'A')}
        onBlur={() => setFocused(false)}
      >
        <div className="max-w-3xl">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Series badge */}
            <motion.div variants={itemVariants} className="mb-6">
              <Badge className="bg-purple-100/90 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300 border border-purple-500/30 text-sm px-4 py-1.5 font-medium">
                <Zap className="w-3.5 h-3.5 mr-1.5" />
                {featured.series} · {count ? 'Best Seller' : featured.category}
              </Badge>
            </motion.div>

            {/* Title */}
            <motion.h1
              key={featured.id}
              variants={itemVariants}
              className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black leading-[0.95] tracking-tight mb-6"
            >
              {title.map((line, i) => (
                <span key={i} className="block">
                  {i === 0 ? (
                    <span className="text-slate-950 dark:text-white">{line}</span>
                  ) : (
                    <span className="text-gradient-purple-pink">{line}</span>
                  )}
                </span>
              ))}
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={itemVariants}
              className="text-lg text-slate-800 dark:text-slate-200 mb-8 max-w-md"
            >
              {featured.category} · {formatPrice(featured.price)}
            </motion.p>

            {/* CTA buttons */}
            <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
              <Button variant="gradient" size="xl" asChild>
                <Link to={"/products/" + featured.id} aria-label={"Shop Now: " + featured.name}>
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

            {count > 1 && (
              <div className="mt-6 flex items-center gap-2">
                {bestsellers.map((product, position) => (
                  <button
                    type="button"
                    key={product.id}
                    aria-label={"Show " + product.name}
                    aria-pressed={product.id === featured.id}
                    className="grid h-8 min-w-6 place-items-center"
                    onClick={() => setIndex(position)}
                  >
                    <span className={product.id === featured.id
                      ? "h-2 w-6 rounded-full bg-purple-500"
                      : "h-2 w-2 rounded-full bg-foreground/40"} />
                  </button>
                ))}
              </div>
            )}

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
                  <p className="font-display font-bold text-2xl text-slate-950 dark:text-white">{stat.value}</p>
                  <p className="text-xs text-slate-700 dark:text-slate-300">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Mini product cards on the right */}
        <div className="hidden xl:flex flex-col gap-3 absolute right-12 top-1/2 -translate-y-1/2 w-52">
          {upcoming.map((p, idx) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + idx * 0.2, duration: 0.5 }}
            >
              <Link to={"/products/" + p.id} className="group flex gap-3 glass rounded-xl p-3 hover:border-purple-500/30 transition-all">
                <img
                  src={p.images[0]}
                  alt={p.series}
                  className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[10px] text-muted-foreground">{p.series}</p>
                  <p className="text-xs font-semibold line-clamp-2 group-hover:text-purple-400 transition-colors">
                    {p.name}
                  </p>
                  <Badge variant="new" className="mt-1 text-[9px] px-1.5 py-0">{formatPrice(p.price)}</Badge>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
