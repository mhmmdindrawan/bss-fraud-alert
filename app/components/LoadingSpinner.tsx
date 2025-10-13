'use client';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: 'primary' | 'secondary' | 'white' | 'gray';
  className?: string;
  text?: string;
  fullScreen?: boolean;
}

export default function LoadingSpinner({
  size = 'md',
  color = 'primary',
  className = '',
  text,
  fullScreen = false
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12'
  };

  const colorClasses = {
    primary: 'border-primary-600 border-t-transparent',
    secondary: 'border-secondary-600 border-t-transparent',
    white: 'border-white border-t-transparent',
    gray: 'border-gray-600 border-t-transparent'
  };

  const textSizeClasses = {
    sm: 'text-xs-rem',
    md: 'text-sm-rem',
    lg: 'text-base-rem',
    xl: 'text-lg-rem'
  };

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-sm-em">
      <div
        className={`
          ${sizeClasses[size]}
          ${colorClasses[color]}
          border-2 rounded-full animate-spin
          ${className}
        `}
        role="status"
        aria-label="Loading"
      />
      {text && (
        <span className={`${textSizeClasses[size]} text-gray-600 animate-pulse`}>
          {text}
        </span>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white bg-opacity-80 flex items-center justify-center z-50">
        {spinner}
      </div>
    );
  }

  return spinner;
}

// Skeleton loader component
interface SkeletonProps {
  className?: string;
  width?: string;
  height?: string;
  rounded?: boolean;
  lines?: number;
}

export function Skeleton({
  className = '',
  width = '100%',
  height = '1rem',
  rounded = false,
  lines = 1
}: SkeletonProps) {
  if (lines > 1) {
    return (
      <div className={`space-y-2 ${className}`}>
        {Array.from({ length: lines }).map((_, index) => (
          <div
            key={index}
            className={`
              bg-gray-200 animate-pulse
              ${rounded ? 'rounded-full' : 'rounded'}
              ${index === lines - 1 ? 'w-3/4' : 'w-full'}
            `}
            style={{ height }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={`
        bg-gray-200 animate-pulse
        ${rounded ? 'rounded-full' : 'rounded'}
        ${className}
      `}
      style={{ width, height }}
    />
  );
}

// Card skeleton
export function CardSkeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`p-lg-em border border-gray-200 rounded-lg ${className}`}>
      <div className="space-y-md-em">
        <Skeleton height="1.5rem" width="60%" />
        <Skeleton lines={3} />
        <div className="flex gap-sm-em">
          <Skeleton width="4rem" height="2rem" rounded />
          <Skeleton width="4rem" height="2rem" rounded />
        </div>
      </div>
    </div>
  );
}

// Table skeleton
export function TableSkeleton({ 
  rows = 5, 
  columns = 4, 
  className = '' 
}: { 
  rows?: number; 
  columns?: number; 
  className?: string; 
}) {
  return (
    <div className={`space-y-md-em ${className}`}>
      {/* Header */}
      <div className="grid gap-md-em" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={`header-${index}`} height="1.25rem" width="80%" />
        ))}
      </div>
      
      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div 
          key={`row-${rowIndex}`} 
          className="grid gap-md-em" 
          style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
        >
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton key={`cell-${rowIndex}-${colIndex}`} height="1rem" />
          ))}
        </div>
      ))}
    </div>
  );
}