import Link from 'next/link';

const VARIANTS = {
  primary:
    'bg-ink text-paper hover:bg-signal-600 shadow-card hover:shadow-pop',
  accent:
    'bg-signal-500 text-white hover:bg-signal-600 shadow-card hover:shadow-pop',
  ghost:
    'bg-transparent text-ink border border-paper-line hover:border-ink',
  subtle:
    'bg-paper-raised text-ink border border-paper-line hover:bg-paper',
};

const SIZES = {
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-base',
};

export default function Button({
  children,
  href,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
}) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-200 ease-out active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${VARIANTS[variant]} ${SIZES[size]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={classes} disabled={disabled}>
      {children}
    </button>
  );
}
