import { RefObject, useEffect, useState } from 'react';

export function useInViewOnce(
  ref: RefObject<Element | null>,
  rootMargin = '250px'
): boolean {
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (seen || !ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, rootMargin, seen]);

  return seen;
}
