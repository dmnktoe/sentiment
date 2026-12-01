import React, { RefObject } from 'react';

import clsxm from '@/lib/clsxm';

interface ParagraphProps extends Omit<
  React.HTMLAttributes<HTMLParagraphElement>,
  'color'
> {
  children: React.ReactNode;
  className?: string;
  color?: 'default' | 'light';
  isStrong?: boolean;
  margin?: boolean;
  size?: 'sm' | 'base';
  ref?: RefObject<HTMLParagraphElement>;
}

export const Paragraph = ({
  children,
  className,
  color = 'default',
  isStrong = false,
  margin = true,
  size = 'base',
  ref,
  ...props
}: ParagraphProps) => {
  return (
    <p
      {...props}
      className={clsxm(className, {
        'text-text': color === 'default',
        'text-tertiary': color === 'light',
        'font-semibold': isStrong,
        'mb-4': margin,
        'text-sm': size === 'sm',
        'text-base': size === 'base',
      })}
      ref={ref}
    >
      {children}
    </p>
  );
};
