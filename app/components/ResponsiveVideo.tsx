'use client';

import { useState, useRef, useEffect } from 'react';

interface ResponsiveVideoProps {
  src?: string;
  poster?: string;
  className?: string;
  aspectRatio?: '16-9' | '4-3' | '1-1' | '21-9';
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  preload?: 'none' | 'metadata' | 'auto';
  onLoad?: () => void;
  onError?: () => void;
  children?: React.ReactNode; // For iframe embeds
}

export default function ResponsiveVideo({
  src,
  poster,
  className = '',
  aspectRatio = '16-9',
  autoPlay = false,
  muted = false,
  loop = false,
  controls = true,
  preload = 'metadata',
  onLoad,
  onError,
  children
}: ResponsiveVideoProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [hasError, setHasError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Intersection Observer for lazy loading
  useEffect(() => {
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
        rootMargin: '100px',
        threshold: 0.1
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setHasError(true);
    onError?.();
  };

  const containerClasses = [
    'responsive-video',
    `video-${aspectRatio}`,
    className
  ].filter(Boolean).join(' ');

  if (hasError) {
    return (
      <div 
        ref={containerRef}
        className={`${containerClasses} bg-gray-200 flex items-center justify-center`}
        role="img"
        aria-label="Video not available"
      >
        <span className="text-gray-500 text-sm">🎥 Video not available</span>
      </div>
    );
  }

  // If children are provided (for iframe embeds)
  if (children) {
    return (
      <div ref={containerRef} className={containerClasses}>
        {isInView ? children : (
          <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
            <span className="text-gray-400 text-sm">Loading video...</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={containerClasses}>
      {!isInView ? (
        <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
          {poster ? (
            <img 
              src={poster} 
              alt="Video thumbnail" 
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-gray-400 text-sm">Loading video...</span>
          )}
        </div>
      ) : (
        <video
          ref={videoRef}
          className="video-responsive"
          poster={poster}
          autoPlay={autoPlay}
          muted={muted}
          loop={loop}
          controls={controls}
          preload={preload}
          onLoadedData={handleLoad}
          onError={handleError}
          playsInline
        >
          {src && <source src={src} type="video/mp4" />}
          Your browser does not support the video tag.
        </video>
      )}
    </div>
  );
}