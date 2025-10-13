'use client';

import React, { forwardRef, ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface AccessibleButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  loadingText?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  pressed?: boolean;
  ariaLabel?: string;
  ariaDescribedBy?: string;
  tooltip?: string;
}

const AccessibleButton = forwardRef<HTMLButtonElement, AccessibleButtonProps>(
  ({
    children,
    className,
    variant = 'primary',
    size = 'md',
    loading = false,
    loadingText,
    icon,
    iconPosition = 'left',
    pressed,
    ariaLabel,
    ariaDescribedBy,
    tooltip,
    disabled,
    type = 'button',
    ...props
  }, ref) => {
    const baseClasses = [
      'button-accessible',
      'focus-enhanced',
      'touch-target',
      'inline-flex',
      'items-center',
      'justify-center',
      'gap-sm-em',
      'font-medium',
      'transition-all',
      'duration-200',
      'ease-in-out',
      'border-2',
      'rounded-md',
      'disabled:opacity-60',
      'disabled:cursor-not-allowed',
      'disabled:pointer-events-none'
    ];

    const variantClasses = {
      primary: [
        'bg-primary-600',
        'text-white',
        'border-primary-600',
        'hover:bg-primary-700',
        'hover:border-primary-700',
        'active:bg-primary-800',
        'focus-visible:ring-2',
        'focus-visible:ring-primary-500',
        'focus-visible:ring-offset-2'
      ],
      secondary: [
        'bg-gray-100',
        'text-gray-900',
        'border-gray-300',
        'hover:bg-gray-200',
        'hover:border-gray-400',
        'active:bg-gray-300',
        'focus-visible:ring-2',
        'focus-visible:ring-gray-500',
        'focus-visible:ring-offset-2'
      ],
      outline: [
        'bg-transparent',
        'text-primary-600',
        'border-primary-600',
        'hover:bg-primary-50',
        'hover:text-primary-700',
        'active:bg-primary-100',
        'focus-visible:ring-2',
        'focus-visible:ring-primary-500',
        'focus-visible:ring-offset-2'
      ],
      ghost: [
        'bg-transparent',
        'text-gray-700',
        'border-transparent',
        'hover:bg-gray-100',
        'hover:text-gray-900',
        'active:bg-gray-200',
        'focus-visible:ring-2',
        'focus-visible:ring-gray-500',
        'focus-visible:ring-offset-2'
      ],
      destructive: [
        'bg-error-600',
        'text-white',
        'border-error-600',
        'hover:bg-error-700',
        'hover:border-error-700',
        'active:bg-error-800',
        'focus-visible:ring-2',
        'focus-visible:ring-error-500',
        'focus-visible:ring-offset-2'
      ]
    };

    const sizeClasses = {
      sm: ['text-sm-rem', 'px-sm-em', 'py-xs-em', 'min-h-[36px]'],
      md: ['text-base-rem', 'px-md-em', 'py-sm-em', 'min-h-[44px]'],
      lg: ['text-lg-rem', 'px-lg-em', 'py-md-em', 'min-h-[52px]']
    };

    const buttonClasses = cn(
      baseClasses,
      variantClasses[variant],
      sizeClasses[size],
      {
        'cursor-wait': loading,
        'aria-pressed': pressed !== undefined
      },
      className
    );

    const buttonContent = (
      <>
        {loading && (
          <div 
            className="animate-spin rounded-full border-2 border-current border-t-transparent w-4 h-4"
            aria-hidden="true"
          />
        )}
        {!loading && icon && iconPosition === 'left' && (
          <span className="flex-shrink-0" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className={loading ? 'sr-only' : ''}>
          {loading && loadingText ? loadingText : children}
        </span>
        {!loading && icon && iconPosition === 'right' && (
          <span className="flex-shrink-0" aria-hidden="true">
            {icon}
          </span>
        )}
      </>
    );

    const buttonElement = (
      <button
        ref={ref}
        type={type}
        className={buttonClasses}
        disabled={disabled || loading}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-pressed={pressed}
        aria-busy={loading}
        {...props}
      >
        {buttonContent}
        {loading && (
          <span className="sr-only">
            {loadingText || 'Loading...'}
          </span>
        )}
      </button>
    );

    if (tooltip) {
      return (
        <div className="tooltip-container">
          {buttonElement}
          <div className="tooltip" role="tooltip" id={`${props.id}-tooltip`}>
            {tooltip}
          </div>
        </div>
      );
    }

    return buttonElement;
  }
);

AccessibleButton.displayName = 'AccessibleButton';

export default AccessibleButton;