import { cn } from '@/lib/utils';
import { type ButtonHTMLAttributes, type ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  icon?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none',
        size === 'sm' && 'px-3 py-1.5 text-sm',
        size === 'md' && 'px-4 py-2.5 text-sm',
        size === 'lg' && 'px-5 py-3 text-base',
        variant === 'primary' &&
          'bg-[var(--neon)] text-white shadow-app hover:brightness-110',
        variant === 'secondary' &&
          'bg-app border border-strong text-app hover:bg-card',
        variant === 'ghost' && 'text-muted hover:text-app hover:bg-card',
        variant === 'danger' &&
          'bg-error-500/10 text-error-500 border border-error-500/20 hover:bg-error-500/20',
        variant === 'success' &&
          'bg-success-500/10 text-success-500 border border-success-500/20 hover:bg-success-500/20',
        className
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  children: ReactNode;
}

export function IconButton({ label, children, className, ...props }: IconButtonProps) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cn(
        'w-9 h-9 grid place-items-center rounded-xl border border-app bg-app text-muted hover:text-app hover:border-strong transition-all active:scale-95',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
