import React from 'react';

export const Select = ({ children, value, onValueChange, ...props }: any) => (
  <div {...props}>{children}</div>
);

export const SelectContent = ({ children, ...props }: any) => (
  <div {...props}>{children}</div>
);

export const SelectItem = ({ children, value, ...props }: any) => (
  <div {...props}>{children}</div>
);

export const SelectTrigger = ({ children, className, ...props }: any) => (
  <button className={className} {...props}>{children}</button>
);

export const SelectValue = ({ placeholder, ...props }: any) => (
  <span {...props}>{placeholder}</span>
);