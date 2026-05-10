type BadgeVariant = 'default' | 'success' | 'error' | 'warning' | 'primary' | 'muted';

const variants: Record<BadgeVariant, string> = {
  default:  'bg-secondary text-secondary-foreground',
  primary:  'bg-foreground text-background',
  success:  'bg-secondary text-foreground',
  error:    'bg-secondary text-foreground',
  warning:  'bg-secondary text-foreground',
  muted:    'bg-secondary text-muted-foreground border border-border',
};

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export default function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold',
        variants[variant],
        className,
      ].join(' ')}
    >
      {children}
    </span>
  );
}
