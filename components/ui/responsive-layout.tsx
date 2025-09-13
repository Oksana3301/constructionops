'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, X } from 'lucide-react';

// Hook untuk detect screen size
export function useScreenSize() {
  const [screenSize, setScreenSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  });

  useEffect(() => {
    function handleResize() {
      setScreenSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return {
    ...screenSize,
    isMobile: screenSize.width < 768,
    isTablet: screenSize.width >= 768 && screenSize.width < 1024,
    isDesktop: screenSize.width >= 1024,
  };
}

// Responsive container component
interface ResponsiveContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function ResponsiveContainer({ children, className = '' }: ResponsiveContainerProps) {
  return (
    <div className={`
      container mx-auto px-4 sm:px-6 lg:px-8
      max-w-7xl
      ${className}
    `}>
      {children}
    </div>
  );
}

// Mobile-first navigation
interface MobileNavigationProps {
  children: React.ReactNode;
  title?: string;
}

export function MobileNavigation({ children, title = 'BoardMate' }: MobileNavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { isMobile } = useScreenSize();

  if (!isMobile) {
    return (
      <div className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0">
        <div className="flex flex-col flex-grow pt-5 bg-white border-r border-gray-200">
          <div className="flex items-center flex-shrink-0 px-4">
            <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
          </div>
          <div className="mt-5 flex-grow flex flex-col">
            {children}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Mobile header */}
      <div className="md:hidden">
        <div className="flex items-center justify-between p-4 bg-white border-b border-gray-200">
          <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between p-4 border-b">
                  <h2 className="text-lg font-semibold">{title}</h2>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setIsOpen(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {children}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </>
  );
}

// Responsive grid component
interface ResponsiveGridProps {
  children: React.ReactNode;
  cols?: {
    default: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  gap?: number;
  className?: string;
}

export function ResponsiveGrid({ 
  children, 
  cols = { default: 1, sm: 2, md: 3, lg: 4 },
  gap = 4,
  className = ''
}: ResponsiveGridProps) {
  const gridCols = [
    `grid-cols-${cols.default}`,
    cols.sm && `sm:grid-cols-${cols.sm}`,
    cols.md && `md:grid-cols-${cols.md}`,
    cols.lg && `lg:grid-cols-${cols.lg}`,
    cols.xl && `xl:grid-cols-${cols.xl}`,
  ].filter(Boolean).join(' ');

  return (
    <div className={`grid ${gridCols} gap-${gap} ${className}`}>
      {children}
    </div>
  );
}

// Responsive table wrapper
interface ResponsiveTableProps {
  children: React.ReactNode;
  className?: string;
}

export function ResponsiveTable({ children, className = '' }: ResponsiveTableProps) {
  const { isMobile } = useScreenSize();

  if (isMobile) {
    return (
      <div className={`space-y-4 ${className}`}>
        {children}
      </div>
    );
  }

  return (
    <div className={`overflow-x-auto ${className}`}>
      <div className="min-w-full">
        {children}
      </div>
    </div>
  );
}

// Mobile card view untuk tables
interface MobileCardProps {
  title: string;
  subtitle?: string;
  status?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

export function MobileCard({ title, subtitle, status, actions, children }: MobileCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <h3 className="font-medium text-gray-900 text-sm">{title}</h3>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        {status && (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {status}
          </span>
        )}
      </div>
      
      {children && (
        <div className="mt-3 space-y-2">
          {children}
        </div>
      )}
      
      {actions && (
        <div className="mt-3 flex justify-end space-x-2">
          {actions}
        </div>
      )}
    </div>
  );
}

// Responsive spacing utility
export function ResponsiveSpacing({ 
  children, 
  spacing = { mobile: 4, desktop: 6 } 
}: { 
  children: React.ReactNode;
  spacing?: { mobile: number; desktop: number };
}) {
  return (
    <div className={`space-y-${spacing.mobile} md:space-y-${spacing.desktop}`}>
      {children}
    </div>
  );
}

// Responsive text sizing
interface ResponsiveTextProps {
  children: React.ReactNode;
  size?: {
    mobile: 'xs' | 'sm' | 'base' | 'lg' | 'xl';
    desktop: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl';
  };
  className?: string;
}

export function ResponsiveText({ 
  children, 
  size = { mobile: 'sm', desktop: 'base' },
  className = ''
}: ResponsiveTextProps) {
  return (
    <div className={`text-${size.mobile} md:text-${size.desktop} ${className}`}>
      {children}
    </div>
  );
}

// Touch-friendly button sizing
interface TouchButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  className?: string;
}

export function TouchButton({ children, onClick, variant = 'default', className = '' }: TouchButtonProps) {
  return (
    <Button
      onClick={onClick}
      variant={variant}
      className={`
        min-h-[44px] min-w-[44px] 
        touch-manipulation
        ${className}
      `}
    >
      {children}
    </Button>
  );
}