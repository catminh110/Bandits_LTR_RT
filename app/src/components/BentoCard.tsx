import { cn } from '@/lib/utils';

interface BentoCardProps {
  variant?: 'standard' | 'compact' | 'wide' | 'full' | 'dark' | 'accent';
  children: React.ReactNode;
  className?: string;
}

export default function BentoCard({ variant = 'standard', children, className }: BentoCardProps) {
  const variantClasses = {
    standard: 'bg-white p-8 md:p-12',
    compact: 'bg-white p-6 md:p-8',
    wide: 'bg-white p-8 md:p-12',
    full: 'bg-white p-12 md:p-16',
    dark: 'bg-bg-dark p-8 md:p-12 text-text-primary-dark',
    accent: 'p-8 md:p-12',
  };

  const accentStyle = variant === 'accent' ? { backgroundColor: 'rgba(180, 200, 177, 0.15)' } : undefined;

  return (
    <div
      className={cn('rounded-lg', variantClasses[variant], className)}
      style={accentStyle}
    >
      {children}
    </div>
  );
}
