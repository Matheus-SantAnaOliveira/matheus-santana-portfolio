"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface SmartImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  /** Renderizado no lugar da imagem se o arquivo ainda não existir em /public. */
  fallback: ReactNode;
  priority?: boolean;
}

/**
 * <img> com fallback elegante. O espaço é reservado por width/height (sem layout shift)
 * e, se o arquivo não existir, o fallback ocupa o mesmo lugar.
 * Também detecta erros que aconteceram antes da hidratação do React.
 */
export function SmartImage({ src, alt, width, height, className, fallback, priority = false }: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setFailed(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [src]);

  if (failed) return <>{fallback}</>;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- export estático com images.unoptimized
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
