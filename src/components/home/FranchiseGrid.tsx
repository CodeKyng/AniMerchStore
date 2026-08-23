import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { franchises } from '@/lib/data/series';

export function FranchiseGrid() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section ref={ref} className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="font-display font-bold text-3xl md:text-4xl mb-3">
            Shop by{' '}
            <span className="text-gradient-purple-pink">Series</span>
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Dive deep into your favourite franchise. Exclusive merch for every series.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {franchises.map((franchise, i) => (
            <motion.div
              key={franchise.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: i * 0.1, duration: 0.4 }}
            >
              <Link
                to={`/products?series=${encodeURIComponent(franchise.name)}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-border/50 hover:border-purple-500/30 transition-all duration-300 hover:shadow-glow-purple/20 hover:shadow-lg aspect-[4/3]"
              >
                {/* Background image */}
                <img
                  src={franchise.coverImage}
                  alt={franchise.name}
                  className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-75 group-hover:scale-105 transition-all duration-500"
                />

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                {/* Content */}
                <div className="relative mt-auto p-4 md:p-5">
                  <div
                    className="text-2xl mb-1 font-display font-black opacity-70"
                    style={{ color: franchise.accentColor }}
                  >
                    {franchise.logoText}
                  </div>
                  <h3 className="font-display font-bold text-white text-lg md:text-xl leading-tight">
                    {franchise.name}
                  </h3>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-white/60">{franchise.productCount} products</span>
                    <span className="flex items-center gap-1 text-xs font-medium text-white/80 group-hover:text-white transition-colors opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-300">
                      Shop <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
