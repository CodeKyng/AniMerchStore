import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { Zap, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCountdown } from '@/hooks/useCountdown';

// Drop ends 3 days from now
const DROP_END = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

function CountdownBlock({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="w-14 h-14 md:w-16 md:h-16 rounded-xl glass flex items-center justify-center">
        <span className="font-display font-black text-xl md:text-2xl text-white">
          {String(value).padStart(2, '0')}
        </span>
      </div>
      <span className="text-[10px] text-white/50 mt-1 uppercase tracking-widest">{label}</span>
    </div>
  );
}

export function LimitedEditionBanner() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const { days, hours, minutes, seconds } = useCountdown(DROP_END);

  return (
    <section ref={ref} className="py-8">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-2xl"
          style={{
            background: 'linear-gradient(135deg, #1a0a2e 0%, #0d0d1f 50%, #0a1a2e 100%)',
          }}
        >
          {/* Background glow */}
          <div className="absolute top-0 left-1/4 w-64 h-64 rounded-full bg-purple-600/20 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full bg-pink-600/15 blur-3xl" />
          <div className="absolute inset-0 border border-purple-500/20 rounded-2xl" />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 p-8 md:p-12">
            {/* Left content */}
            <div className="text-center md:text-left">
              <Badge className="bg-pink-500/20 text-pink-300 border border-pink-500/30 mb-4">
                <Zap className="w-3 h-3 mr-1" /> Limited Drop — Ending Soon
              </Badge>
              <h2 className="font-display font-black text-3xl md:text-4xl text-white mb-2">
                All-Stars Collab Tee
              </h2>
              <p className="text-white/60 text-sm md:text-base max-w-sm">
                Only 500 units. 6 series. 1 legendary tee. When it's gone, it's gone.
              </p>
              <div className="flex gap-4 mt-6">
                <Button variant="gradient" size="lg" asChild>
                  <Link to="/products/ex-001">
                    Grab Yours <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Countdown */}
            <div className="flex flex-col items-center gap-3">
              <p className="text-white/50 text-xs uppercase tracking-widest">Drop ends in</p>
              <div className="flex items-end gap-3">
                <CountdownBlock value={days} label="Days" />
                <span className="text-white/40 font-bold text-2xl mb-3">:</span>
                <CountdownBlock value={hours} label="Hours" />
                <span className="text-white/40 font-bold text-2xl mb-3">:</span>
                <CountdownBlock value={minutes} label="Min" />
                <span className="text-white/40 font-bold text-2xl mb-3">:</span>
                <CountdownBlock value={seconds} label="Sec" />
              </div>
              <div className="w-full bg-white/10 rounded-full h-1.5 max-w-[220px]">
                <motion.div
                  className="h-full bg-vault-gradient rounded-full"
                  initial={{ width: '0%' }}
                  animate={{ width: '97%' }}
                  transition={{ duration: 1.5, ease: 'easeOut' }}
                />
              </div>
              <p className="text-xs text-white/50">485 / 500 claimed</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
