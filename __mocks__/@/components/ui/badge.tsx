import React from 'react';

export const Badge = ({ children, className, variant, ...props }: any) => (
  <span className={className} {...props}>{children}</span>
);