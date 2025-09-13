import React from 'react';

export const Button = ({ children, className, onClick, type, variant, size, ...props }: any) => (
  <button 
    className={className} 
    onClick={onClick} 
    type={type}
    {...props}
  >
    {children}
  </button>
);