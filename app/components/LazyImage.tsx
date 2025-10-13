'use client';

import { useState, useRef, useEffect } from 'react';

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  aspectRatio?: '16-9' | '4-3' | '1-1' | '3-2' | '21-9';
  objectFit?: 'cover' | 'contain' | 'fill' | 'scale-down';
  objectPosition?: 'center' | 'top' | 'bottom' | 'left' | 'right';
  placeholder?: string;
  onLoad?: () => void;
  onError?: () => void;
  priority?: boolean;
}

export default function LazyImage({
  src,
  alt,
  className = '',
  width,
  height,
  aspectRatio,
  objectFit = 'cover',
  objectPosition = 'center',
  placeholder,
  onLoad,
  onError,
  priority = false
}: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(priority);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (priority) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: '50px',
        threshold: 0.1
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [priority]);

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setHasError(true);
    onError?.();
  };

  const containerClasses = [
    'responsive-img-container',
    aspectRatio && `aspect-${aspectRatio}`,
    className
  ].filter(Boolean).join(' ');

  const imageClasses = [
    'responsive-img',
    'lazy-img',
    isLoaded && 'loaded',
    `img-${objectFit}`,
    `img-${objectPosition}`,
    !isLoaded && 'img-loading'
  ].filter(Boolean).join(' ');

  if (hasError) {
    return (
      <div 
        ref={containerRef}
        className={`${containerClasses} img-error`}
        style={{ width, height }}
        role="img"
        aria-label={alt}
      />
    );
  }

  return (
    <div 
      ref={containerRef}
      className={containerClasses}
      style={{ width, height }}
    >
      {placeholder && !isInView && (
        <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
          <span className="text-gray-400 text-sm">Loading...</span>
        </div>
      )}
      
      {isInView && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          className={imageClasses}
          onLoad={handleLoad}
          onError={handleError}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          width={width}
          height={height}
        />
      )}
    </div>
  );
}