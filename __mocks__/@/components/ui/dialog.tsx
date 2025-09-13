import React from 'react';

export const Dialog = ({ children, open, onOpenChange, ...props }: any) => (
  <div {...props}>{children}</div>
);

export const DialogContent = ({ children, className, ...props }: any) => (
  <div className={className} {...props}>{children}</div>
);

export const DialogHeader = ({ children, className, ...props }: any) => (
  <div className={className} {...props}>{children}</div>
);

export const DialogTitle = ({ children, className, ...props }: any) => (
  <h2 className={className} {...props}>{children}</h2>
);

export const DialogDescription = ({ children, className, ...props }: any) => (
  <p className={className} {...props}>{children}</p>
);

export const DialogFooter = ({ children, className, ...props }: any) => (
  <div className={className} {...props}>{children}</div>
);

export const DialogTrigger = ({ children, asChild, ...props }: any) => (
  <div {...props}>{children}</div>
);