import React from 'react';

export const Table = ({ children, className, ...props }: any) => (
  <table className={className} {...props}>{children}</table>
);

export const TableHeader = ({ children, className, ...props }: any) => (
  <thead className={className} {...props}>{children}</thead>
);

export const TableBody = ({ children, className, ...props }: any) => (
  <tbody className={className} {...props}>{children}</tbody>
);

export const TableRow = ({ children, className, ...props }: any) => (
  <tr className={className} {...props}>{children}</tr>
);

export const TableHead = ({ children, className, ...props }: any) => (
  <th className={className} {...props}>{children}</th>
);

export const TableCell = ({ children, className, ...props }: any) => (
  <td className={className} {...props}>{children}</td>
);

export const TableCaption = ({ children, className, ...props }: any) => (
  <caption className={className} {...props}>{children}</caption>
);

export const TableFooter = ({ children, className, ...props }: any) => (
  <tfoot className={className} {...props}>{children}</tfoot>
);