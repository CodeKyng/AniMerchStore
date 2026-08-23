import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground hover:bg-primary/80',
        secondary: 'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
        destructive: 'border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80',
        outline: 'text-foreground',
        new: 'border-transparent bg-cyan-500/20 text-cyan-400 border border-cyan-500/30',
        limited: 'border-transparent bg-pink-500/20 text-pink-400 border border-pink-500/30',
        bestseller: 'border-transparent bg-amber-500/20 text-amber-400 border border-amber-500/30',
        exclusive: 'border-transparent bg-vault-gradient text-white',
        discount: 'border-transparent bg-green-500/20 text-green-400 border border-green-500/30',
        'low-stock': 'border-transparent bg-orange-500/20 text-orange-400 border border-orange-500/30',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
