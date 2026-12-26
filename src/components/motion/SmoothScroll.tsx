import { useEffect, type PropsWithChildren, type ReactNode } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { shouldEnhanceMotion } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);

export function SmoothScroll({ children }: PropsWithChildren): ReactNode {
  useEffect(() => {
    const refreshScrollTriggers = () => ScrollTrigger.refresh();
    window.addEventListener('load', refreshScrollTriggers);
    document.fonts?.ready?.then(refreshScrollTriggers).catch(() => {});

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!shouldEnhanceMotion({ finePointer, reducedMotion })) {
      return () => {
        window.removeEventListener('load', refreshScrollTriggers);
      };
    }

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      syncTouch: false,
    });
    const update = (time: number) => lenis.raf(time * 1000);

    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(500, 33);

    return () => {
      window.removeEventListener('load', refreshScrollTriggers);
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, []);

  return children;
}
