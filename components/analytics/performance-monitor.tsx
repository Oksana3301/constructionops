'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

// Simple Progress component
function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <div className={`w-full bg-gray-200 rounded-full h-2 ${className}`}>
      <div 
        className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
        style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
      />
    </div>
  );
}

// Extend Window interface for gtag
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

// Performance metrics interface
interface PerformanceMetrics {
  // Core Web Vitals
  lcp: number; // Largest Contentful Paint
  fid: number; // First Input Delay
  cls: number; // Cumulative Layout Shift
  fcp: number; // First Contentful Paint
  ttfb: number; // Time to First Byte
  
  // Custom metrics
  renderTime: number;
  bundleSize: number;
  memoryUsage: number;
  networkRequests: number;
  errorCount: number;
}

// Performance thresholds
const THRESHOLDS = {
  lcp: { good: 2500, poor: 4000 },
  fid: { good: 100, poor: 300 },
  cls: { good: 0.1, poor: 0.25 },
  fcp: { good: 1800, poor: 3000 },
  ttfb: { good: 800, poor: 1800 },
};

// Performance monitoring hook
export function usePerformanceMonitoring() {
  const [metrics, setMetrics] = useState<Partial<PerformanceMetrics>>({});
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    // Check if Performance API is supported
    if (typeof window !== 'undefined' && 'performance' in window) {
      setIsSupported(true);
      collectMetrics();
    }
  }, []);

  const collectMetrics = useCallback(() => {
    if (typeof window === 'undefined') return;

    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const paint = performance.getEntriesByType('paint');
    
    const newMetrics: Partial<PerformanceMetrics> = {
      ttfb: navigation?.responseStart - navigation?.requestStart || 0,
      renderTime: performance.now(),
      memoryUsage: (performance as any).memory?.usedJSHeapSize || 0,
      networkRequests: performance.getEntriesByType('resource').length,
    };

    // Get paint metrics
    paint.forEach((entry) => {
      if (entry.name === 'first-contentful-paint') {
        newMetrics.fcp = entry.startTime;
      }
    });

    setMetrics(newMetrics);

    // Collect Core Web Vitals using PerformanceObserver
    if ('PerformanceObserver' in window) {
      // Largest Contentful Paint
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        setMetrics(prev => ({ ...prev, lcp: lastEntry.startTime }));
      });
      
      try {
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      } catch (e) {
        console.warn('LCP observer not supported');
      }

      // First Input Delay
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          setMetrics(prev => ({ ...prev, fid: entry.processingStart - entry.startTime }));
        });
      });
      
      try {
        fidObserver.observe({ entryTypes: ['first-input'] });
      } catch (e) {
        console.warn('FID observer not supported');
      }

      // Cumulative Layout Shift
      const clsObserver = new PerformanceObserver((list) => {
        let clsValue = 0;
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        });
        setMetrics(prev => ({ ...prev, cls: clsValue }));
      });
      
      try {
        clsObserver.observe({ entryTypes: ['layout-shift'] });
      } catch (e) {
        console.warn('CLS observer not supported');
      }
    }
  }, []);

  const getMetricStatus = (metric: keyof typeof THRESHOLDS, value: number) => {
    const threshold = THRESHOLDS[metric];
    if (value <= threshold.good) return 'good';
    if (value <= threshold.poor) return 'needs-improvement';
    return 'poor';
  };

  const sendMetricsToAnalytics = useCallback(() => {
    // Send metrics to your analytics service
    if (typeof window !== 'undefined' && window.gtag) {
      Object.entries(metrics).forEach(([key, value]) => {
        if (typeof value === 'number') {
          window.gtag?.('event', 'performance_metric', {
            metric_name: key,
            metric_value: Math.round(value),
            custom_parameter: getMetricStatus(key as keyof typeof THRESHOLDS, value)
          });
        }
      });
    }
  }, [metrics]);

  return {
    metrics,
    isSupported,
    getMetricStatus,
    sendMetricsToAnalytics,
    refreshMetrics: collectMetrics
  };
}

// Performance dashboard component
export function PerformanceDashboard() {
  const { metrics, isSupported, getMetricStatus, sendMetricsToAnalytics, refreshMetrics } = usePerformanceMonitoring();
  const [showDetails, setShowDetails] = useState(false);

  if (!isSupported) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-gray-500">
            Performance monitoring tidak didukung di browser ini
          </p>
        </CardContent>
      </Card>
    );
  }

  const formatMetric = (value: number | undefined, unit: string = 'ms') => {
    if (value === undefined) return 'N/A';
    if (unit === 'bytes') {
      return `${(value / 1024 / 1024).toFixed(2)} MB`;
    }
    return `${Math.round(value)}${unit}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'bg-green-100 text-green-800';
      case 'needs-improvement': return 'bg-yellow-100 text-yellow-800';
      case 'poor': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Performance Monitor</CardTitle>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowDetails(!showDetails)}
            >
              {showDetails ? 'Sembunyikan' : 'Detail'}
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={refreshMetrics}
            >
              Refresh
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={sendMetricsToAnalytics}
            >
              Kirim Analytics
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Core Web Vitals */}
        <div className="space-y-4">
          <h3 className="font-semibold text-sm text-gray-700">Core Web Vitals</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* LCP */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">LCP</span>
                <Badge className={getStatusColor(getMetricStatus('lcp', metrics.lcp || 0))}>
                  {formatMetric(metrics.lcp)}
                </Badge>
              </div>
              <Progress 
                value={Math.min((metrics.lcp || 0) / THRESHOLDS.lcp.poor * 100, 100)} 
                className="h-2"
              />
              <p className="text-xs text-gray-500">Largest Contentful Paint</p>
            </div>

            {/* FID */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">FID</span>
                <Badge className={getStatusColor(getMetricStatus('fid', metrics.fid || 0))}>
                  {formatMetric(metrics.fid)}
                </Badge>
              </div>
              <Progress 
                value={Math.min((metrics.fid || 0) / THRESHOLDS.fid.poor * 100, 100)} 
                className="h-2"
              />
              <p className="text-xs text-gray-500">First Input Delay</p>
            </div>

            {/* CLS */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">CLS</span>
                <Badge className={getStatusColor(getMetricStatus('cls', metrics.cls || 0))}>
                  {formatMetric(metrics.cls, '')}
                </Badge>
              </div>
              <Progress 
                value={Math.min((metrics.cls || 0) / THRESHOLDS.cls.poor * 100, 100)} 
                className="h-2"
              />
              <p className="text-xs text-gray-500">Cumulative Layout Shift</p>
            </div>
          </div>

          {showDetails && (
            <>
              <h3 className="font-semibold text-sm text-gray-700 mt-6">Additional Metrics</h3>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-lg font-semibold">{formatMetric(metrics.fcp)}</div>
                  <div className="text-xs text-gray-500">First Contentful Paint</div>
                </div>
                
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-lg font-semibold">{formatMetric(metrics.ttfb)}</div>
                  <div className="text-xs text-gray-500">Time to First Byte</div>
                </div>
                
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-lg font-semibold">{formatMetric(metrics.memoryUsage, 'bytes')}</div>
                  <div className="text-xs text-gray-500">Memory Usage</div>
                </div>
                
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-lg font-semibold">{metrics.networkRequests || 0}</div>
                  <div className="text-xs text-gray-500">Network Requests</div>
                </div>
              </div>

              {/* Performance Tips */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-sm text-blue-900 mb-2">Tips Optimasi:</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Gunakan lazy loading untuk gambar dan komponen</li>
                  <li>• Minimalkan bundle size dengan code splitting</li>
                  <li>• Implementasikan caching strategy yang efektif</li>
                  <li>• Optimasi Critical Rendering Path</li>
                  <li>• Gunakan CDN untuk static assets</li>
                </ul>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Error boundary untuk performance monitoring
export class PerformanceErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log error to analytics
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag?.('event', 'exception', {
        description: error.message,
        fatal: false,
        custom_parameter: errorInfo.componentStack
      });
    }
    
    console.error('Performance monitoring error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-red-600">
              <h3 className="font-semibold mb-2">Performance Monitor Error</h3>
              <p className="text-sm">{this.state.error?.message}</p>
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-4"
                onClick={() => this.setState({ hasError: false, error: undefined })}
              >
                Coba Lagi
              </Button>
            </div>
          </CardContent>
        </Card>
      );
    }

    return this.props.children;
  }
}

// HOC untuk monitoring component performance
export function withPerformanceMonitoring<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  componentName: string
) {
  return function PerformanceMonitoredComponent(props: P) {
    useEffect(() => {
      const startTime = performance.now();
      
      return () => {
        const endTime = performance.now();
        const renderTime = endTime - startTime;
        
        // Log slow renders
        if (renderTime > 100) {
          console.warn(`Slow render in ${componentName}: ${renderTime.toFixed(2)}ms`);
          
          if (typeof window !== 'undefined' && window.gtag) {
            window.gtag?.('event', 'slow_render', {
              component_name: componentName,
              render_time: Math.round(renderTime)
            });
          }
        }
      };
    });

    return <WrappedComponent {...props} />;
  };
}