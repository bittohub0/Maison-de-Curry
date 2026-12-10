import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

type ButtonVariant = 'primary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
}

type ButtonProps = BaseProps &
  (
    | { to: string; href?: never; onClick?: () => void; type?: never }
    | { href: string; external?: boolean; to?: never; onClick?: () => void; type?: never }
    | {
        to?: never;
        href?: never;
        onClick?: React.MouseEventHandler<HTMLButtonElement>;
        type?: 'button' | 'submit' | 'reset';
        disabled?: boolean;
      }
  );

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#C4A46A] text-[#17130F] hover:bg-[#D4B883] border border-[#C4A46A] font-semibold',
  outline:
    'bg-transparent text-[#F3EBDD] border border-[#C4A46A]/60 hover:border-[#C4A46A] hover:bg-[#C4A46A]/10',
  ghost:
    'bg-transparent text-[#F3EBDD]/85 hover:text-[#C4A46A] border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-[11px] tracking-[0.16em]',
  md: 'px-6 py-3 text-xs tracking-[0.16em]',
  lg: 'px-8 py-3.5 text-xs tracking-[0.18em]',
};

export const Button: React.FC<ButtonProps> = (props) => {
  const {
    variant = 'primary',
    size = 'md',
    className = '',
    children,
    ...rest
  } = props;

  const classes = `inline-flex items-center justify-center gap-2 uppercase whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;

  if ('to' in props && props.to) {
    return (
      <motion.div whileTap={{ scale: 0.98 }} className="inline-block">
        <Link to={props.to} onClick={props.onClick} className={classes}>
          {children}
        </Link>
      </motion.div>
    );
  }

  if ('href' in props && props.href) {
    const isExternal = props.external !== false && props.href.startsWith('http');
    return (
      <motion.a
        whileTap={{ scale: 0.98 }}
        href={props.href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        onClick={props.onClick}
        className={classes}
      >
        {children}
      </motion.a>
    );
  }

  const buttonRest = rest as React.ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      type={buttonRest.type || 'button'}
      onClick={buttonRest.onClick}
      disabled={buttonRest.disabled}
      className={classes}
    >
      {children}
    </motion.button>
  );
};
