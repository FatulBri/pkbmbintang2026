import Image from 'next/image';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BrandLogo({ size = 'md', className = '' }: BrandLogoProps) {
  const dimensions =
    size === 'sm'
      ? { width: 28, height: 34, imgClass: 'h-8 w-auto' }
      : size === 'lg'
        ? { width: 56, height: 68, imgClass: 'h-16 w-auto' }
        : { width: 36, height: 44, imgClass: 'h-10 w-auto' };

  return (
    <Image
      src="/assets/aistudio/LOGO_PKBM_BINTANG_57459fc1.png"
      alt="Logo resmi PKBM Bintang Kabupaten Tangerang"
      width={dimensions.width}
      height={dimensions.height}
      className={`shrink-0 object-contain ${dimensions.imgClass} ${className}`}
      priority
    />
  );
}

export function BrandStar({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <polygon points="12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6" />
    </svg>
  );
}
