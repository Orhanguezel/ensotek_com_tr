import Image from 'next/image';
import logo from '../../../public/logo.png';

export function SiteLogo({ priority = false }: { priority?: boolean }) {
  return (
    <Image
      src={logo}
      alt="Ensotek"
      className="site-logo h-auto w-full"
      unoptimized
      priority={priority}
    />
  );
}
