'use client';

import { lazy, Suspense, useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';

// Lazy load heavy components untuk performance optimization
export const LazyQCPage = lazy(() => import('@/app/qc/page'));
export const LazyLeaderboardPage = lazy(() => import('@/app/leaderboard/page'));
export const LazySettingsPage = lazy(() => import('@/app/settings/page'));
export const LazyMaterialsPage = lazy(() => import('@/app/materials/page'));
export const LazyProgressPage = lazy(() => import('@/app/progress/page'));
export const LazyRFIPage = lazy(() => import('@/app/rfi/page'));

// Loading skeleton component untuk better UX
export function PageSkeleton() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header skeleton */}
      <div className="space-y-2">
        <div className="h-8 bg-gray-200 rounded-md w-1/3 animate-pulse" />
        <div className="h-4 bg-gray-200 rounded-md w-1/2 animate-pulse" />
      </div>
      
      {/* Action buttons skeleton */}
      <div className="flex gap-2">
        <div className="h-10 bg-gray-200 rounded-md w-32 animate-pulse" />
        <div className="h-10 bg-gray-200 rounded-md w-32 animate-pulse" />
      </div>
      
      {/* Content skeleton */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="h-12 w-12 bg-gray-200 rounded-full animate-pulse" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-gray-200 rounded-md w-3/4 animate-pulse" />
                  <div className="h-3 bg-gray-200 rounded-md w-1/2 animate-pulse" />
                </div>
                <div className="h-8 bg-gray-200 rounded-md w-20 animate-pulse" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Table skeleton untuk data tables
export function TableSkeleton() {
  return (
    <div className="space-y-4">
      {/* Table header skeleton */}
      <div className="grid grid-cols-5 gap-4 p-4 border-b">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-4 bg-gray-200 rounded-md animate-pulse" />
        ))}
      </div>
      
      {/* Table rows skeleton */}
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="grid grid-cols-5 gap-4 p-4 border-b">
          {Array.from({ length: 5 }).map((_, j) => (
            <div key={j} className="h-4 bg-gray-200 rounded-md animate-pulse" />
          ))}
        </div>
      ))}
    </div>
  );
}

// Chart skeleton untuk dashboard charts
export function ChartSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="h-6 bg-gray-200 rounded-md w-1/3 animate-pulse" />
          <div className="h-64 bg-gray-200 rounded-md animate-pulse" />
          <div className="flex justify-center space-x-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-2">
                <div className="h-3 w-3 bg-gray-200 rounded-full animate-pulse" />
                <div className="h-3 bg-gray-200 rounded-md w-16 animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Wrapper component dengan Suspense
interface LazyWrapperProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function LazyWrapper({ children, fallback = <PageSkeleton /> }: LazyWrapperProps) {
  return (
    <Suspense fallback={fallback}>
      {children}
    </Suspense>
  );
}

// Hook untuk lazy loading images
export function useLazyImage(src: string) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      setImageSrc(src);
      setIsLoading(false);
    };
    img.onerror = () => {
      setError('Failed to load image');
      setIsLoading(false);
    };
    img.src = src;
  }, [src]);

  return { imageSrc, isLoading, error };
}

// Optimized image component
interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
}

export function OptimizedImage({ src, alt, className, width, height }: OptimizedImageProps) {
  const { imageSrc, isLoading, error } = useLazyImage(src);

  if (isLoading) {
    return (
      <div 
        className={`bg-gray-200 animate-pulse ${className}`}
        style={{ width, height }}
      />
    );
  }

  if (error) {
    return (
      <div 
        className={`bg-gray-100 flex items-center justify-center text-gray-400 ${className}`}
        style={{ width, height }}
      >
        <span className="text-sm">Image not found</span>
      </div>
    );
  }

  return (
    <img 
      src={imageSrc!} 
      alt={alt} 
      className={className}
      width={width}
      height={height}
      loading="lazy"
    />
  );
}