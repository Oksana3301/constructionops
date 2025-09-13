import React from 'react';

export const Tabs = ({ children, defaultValue, value, onValueChange, className, ...props }: any) => (
  <div className={className} {...props}>{children}</div>
);

export const TabsList = ({ children, className, ...props }: any) => (
  <div className={className} {...props}>{children}</div>
);

export const TabsTrigger = ({ children, value, className, ...props }: any) => (
  <button className={className} {...props}>{children}</button>
);

export const TabsContent = ({ children, value, className, ...props }: any) => (
  <div className={className} {...props}>{children}</div>
);