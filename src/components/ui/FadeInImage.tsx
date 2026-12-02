'use client';

import Image, { type ImageProps } from 'next/image';
import { useCallback, useState } from 'react';

import clsxm from '@/lib/clsxm';

interface FadeInImageProps extends ImageProps {
  wrapperClassName?: string;
}

export function FadeInImage({
  wrapperClassName,
  className,
  alt,
  onLoad,
  ...props
}: FadeInImageProps) {
  const [loaded, setLoaded] = useState(false);

  const trackComplete = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth > 0) setLoaded(true);
  }, []);

  return (
    <div
      className={clsxm(
        'overflow-hidden bg-primary/10',
        !loaded && 'motion-safe:animate-pulse',
        wrapperClassName,
      )}
    >
      <Image
        {...props}
        alt={alt}
        ref={trackComplete}
        onLoad={(event) => {
          setLoaded(true);
          onLoad?.(event);
        }}
        data-fade-in
        className={clsxm(
          'opacity-0 motion-safe:transition-opacity motion-safe:duration-500',
          loaded && 'opacity-100',
          className,
        )}
      />
      <noscript>
        <style>{'[data-fade-in]{opacity:1}'}</style>
      </noscript>
    </div>
  );
}
