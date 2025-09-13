import React from 'react';

export const Textarea = ({ className, placeholder, value, onChange, rows, ...props }: any) => (
  <textarea 
    className={className} 
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    rows={rows}
    {...props}
  />
);