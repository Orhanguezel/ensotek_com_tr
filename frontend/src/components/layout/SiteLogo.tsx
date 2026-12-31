import Image from 'next/image';
import { cn } from '@/lib/utils';

const LOGO_SIZE = { width: 352, height: 134 } as const;

/** Lacivert logo koyu zeminde okunmaz; temaya göre iki sürümden yalnız biri görünür (globals.css). */
export function SiteLogo({ className, sizes, priority = false }: { className?: string; sizes: string; priority?: boolean }) {
  return (
    <>
      <Image
        src="/logo-dark-bg.png"
        alt="Ensotek"
        {...LOGO_SIZE}
        className={cn('logo-on-dark h-auto w-full object-contain object-left', className)}
        sizes={sizes}
        priority={priority}
      />
      <Image
        src="/logo-transparent.png"
        alt="Ensotek"
        {...LOGO_SIZE}
        className={cn('logo-on-light h-auto w-full object-contain object-left', className)}
        sizes={sizes}
      />
    </>
  );
}
