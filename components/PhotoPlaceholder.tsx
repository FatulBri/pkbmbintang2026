import Image from 'next/image';

interface PhotoPlaceholderProps {
  src?: string | null;
  alt: string;
  caption?: string | null;
  aspectRatio?: '16/9' | '4/3' | '3/2';
  className?: string;
}

function isSafeImageSrc(value?: string | null): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/api/media/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function PhotoPlaceholder({
  src,
  alt,
  caption,
  aspectRatio = '4/3',
  className = '',
}: PhotoPlaceholderProps) {
  const aspectClass =
    aspectRatio === '16/9'
      ? 'aspect-video'
      : aspectRatio === '3/2'
        ? 'aspect-[3/2]'
        : 'aspect-[4/3]';

  const labelText = caption && caption.trim().length > 0 ? caption : `Foto: ${alt}`;

  if (isSafeImageSrc(src)) {
    return (
      <figure className={`w-full ${className}`}>
        <div className={`relative w-full overflow-hidden border border-garis bg-kertas-gelap rounded-none ${aspectClass}`}>
          <Image
            src={src.trim()}
            alt={alt}
            fill
            referrerPolicy="no-referrer"
            sizes="(max-width: 768px) 100vw, 600px"
            className="object-cover"
          />
        </div>
        <figcaption className="mt-2 text-xs text-tinta-redup">{labelText}</figcaption>
      </figure>
    );
  }

  return (
    <figure className={`w-full ${className}`}>
      <div
        role="img"
        aria-label={alt}
        className={`flex w-full items-center justify-center border border-garis bg-kertas-gelap p-6 text-center rounded-none ${aspectClass}`}
      >
        <div className="max-w-[36ch]">
          <p className="text-sm font-medium text-tinta">{labelText}</p>
          <p className="mt-1 text-xs text-tinta-redup">
            [ISI DATA RESMI: Foto dokumentasi PKBM Bintang]
          </p>
        </div>
      </div>
    </figure>
  );
}
