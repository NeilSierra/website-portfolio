'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  getLastOrigin,
  hasReturnState,
  markRestorePending,
  type ReturnOrigin,
} from '@/lib/scroll-return';

interface BackNavigationButtonProps {
  fallbackHref: string;
  preferOrigin?: ReturnOrigin;
  className?: string;
  children: ReactNode;
}

export function BackNavigationButton({
  fallbackHref,
  preferOrigin,
  className,
  children,
}: BackNavigationButtonProps) {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = preferOrigin ?? getLastOrigin();
    if (!target || !hasReturnState(target)) {
      return;
    }

    e.preventDefault();
    markRestorePending(target);
    router.push(target, { scroll: false });
  };

  return (
    <Link href={fallbackHref} onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}
