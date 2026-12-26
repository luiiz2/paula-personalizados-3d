import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { brandAsset } from '@/data/commercial';
import { prefersReducedMotion } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

export interface IntroPreloaderProps {
  active: boolean;
  onLandingStart: () => void;
  onComplete: () => void;
  targetSelector?: string;
}

export function IntroPreloader({
  active,
  onLandingStart,
  onComplete,
  targetSelector = '[data-hero-logo-img]',
}: IntroPreloaderProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const logoImgRef = useRef<HTMLImageElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const barFillRef = useRef<HTMLSpanElement>(null);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    if (!active) return;

    const preventScroll = (event: Event) => {
      event.preventDefault();
    };

    const releaseScroll = () => {
      window.removeEventListener('wheel', preventScroll);
      window.removeEventListener('touchmove', preventScroll);
    };

    const finish = () => {
      if (hasCompletedRef.current) return;
      hasCompletedRef.current = true;
      releaseScroll();
      onLandingStart();
      onComplete();
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    if (prefersReducedMotion()) {
      finish();
      return;
    }

    // Bloqueia rolagem sem esconder a scrollbar (evita qualquer shift horizontal no encaixe)
    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });

    let cancelled = false;
    let flightTl: gsap.core.Timeline | null = null;

    // ATO 1: Nascimento escultural em 3D sobre cortina escura de ateliê + brilho especular
    const introTl = gsap.timeline();

    if (logoWrapRef.current) {
      introTl.fromTo(
        logoWrapRef.current,
        { scale: 0.86, rotateY: -20, rotateX: 10, opacity: 0 },
        {
          scale: 1.04,
          rotateY: 0,
          rotateX: 0,
          opacity: 1,
          duration: 0.68,
          ease: 'power3.out',
        },
        0,
      );
    }

    if (captionRef.current) {
      introTl.fromTo(
        captionRef.current,
        { opacity: 0, y: 10, letterSpacing: '0.32em' },
        {
          opacity: 1,
          y: 0,
          letterSpacing: '0.22em',
          duration: 0.55,
          ease: 'power2.out',
        },
        0.12,
      );
    }

    if (barFillRef.current) {
      introTl.fromTo(
        barFillRef.current,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.68, ease: 'power2.inOut' },
        0.08,
      );
    }

    const waitMinBeat = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 780);
    });

    const waitAssets = new Promise<void>((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve();
      };

      const safetyTimer = window.setTimeout(done, 1150);

      const preloadImg = new window.Image();
      preloadImg.src = brandAsset.src;

      const imgReady = preloadImg.complete
        ? Promise.resolve()
        : new Promise<void>((imgResolve) => {
            preloadImg.onload = () => imgResolve();
            preloadImg.onerror = () => imgResolve();
          });

      const fontsReady = document.fonts?.ready
        ? document.fonts.ready.then(() => undefined).catch(() => undefined)
        : Promise.resolve();

      Promise.all([imgReady, fontsReady]).then(() => {
        window.clearTimeout(safetyTimer);
        done();
      });
    });

    Promise.all([waitMinBeat, waitAssets]).then(() => {
      if (cancelled) return;
      introTl.kill();

      const logoEl = logoWrapRef.current;
      const backdropEl = backdropRef.current;
      const targetEl = document.querySelector<HTMLElement>(targetSelector);

      if (!logoEl || !backdropEl || !targetEl || window.scrollY > 40) {
        flightTl = gsap.timeline({ onComplete: finish });
        if (overlayRef.current) {
          flightTl.to(overlayRef.current, { opacity: 0, duration: 0.4, ease: 'power2.out' });
        } else {
          finish();
        }
        return;
      }

      // Garante rotação zerada antes de medir exatamente o retângulo base
      gsap.set(logoEl, { rotateX: 0, rotateY: 0 });
      const currentScale = Number(gsap.getProperty(logoEl, 'scale')) || 1;
      const logoRect = logoEl.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();

      if (logoRect.width <= 0 || targetRect.width <= 0) {
        finish();
        return;
      }

      const baseWidth = logoRect.width / currentScale;
      const targetScale = targetRect.width / baseWidth;

      const logoCenterX = logoRect.left + logoRect.width / 2;
      const logoCenterY = logoRect.top + logoRect.height / 2;
      const targetCenterX = targetRect.left + targetRect.width / 2;
      const targetCenterY = targetRect.top + targetRect.height / 2;

      const deltaX = targetCenterX - logoCenterX;
      const deltaY = targetCenterY - logoCenterY;

      // ATO 2: Abertura da cortina escura + voo escultural FLIP da logo para o Hero
      flightTl = gsap.timeline({ onComplete: finish });

      if (captionRef.current) {
        flightTl.to(
          captionRef.current,
          { opacity: 0, y: -8, duration: 0.24, ease: 'power2.in' },
          0,
        );
      }

      // Cortina de ateliê sobe suavemente revelando a luz quente do Hero
      flightTl.fromTo(
        backdropEl,
        { clipPath: 'inset(0% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.88,
          ease: 'expo.inOut',
        },
        0.1,
      );

      // Logo reduz e desliza em 3D até o pixel exato do Hero
      flightTl.to(
        logoEl,
        {
          x: deltaX,
          y: deltaY,
          scale: targetScale,
          duration: 0.96,
          ease: 'expo.inOut',
        },
        0.04,
      );

      // Leve inclinação tridimensional durante o voo, pousando perfeitamente plana (0deg)
      flightTl.to(
        logoEl,
        {
          keyframes: [
            { rotateY: 14, rotateX: -7, duration: 0.44, ease: 'sine.out' },
            { rotateY: 0, rotateX: 0, duration: 0.52, ease: 'power3.inOut' },
          ],
        },
        0.04,
      );

      // Transição suave da sombra do palco escuro para o palco claro do Hero
      if (logoImgRef.current) {
        flightTl.to(
          logoImgRef.current,
          {
            filter: 'drop-shadow(0 16px 32px rgba(166, 49, 86, 0.26))',
            duration: 0.65,
            ease: 'power2.inOut',
          },
          0.25,
        );
      }

      // Dispara a cascata dos elementos do Hero quando a cortina abre
      flightTl.call(
        () => {
          if (!cancelled) onLandingStart();
        },
        undefined,
        0.54,
      );
    });

    return () => {
      cancelled = true;
      introTl.kill();
      flightTl?.kill();
      releaseScroll();
    };
  }, [active, onComplete, onLandingStart, targetSelector]);

  if (!active) return null;

  return (
    <div
      ref={overlayRef}
      className="intro-preloader"
      role="status"
      aria-live="polite"
      aria-label="Carregando Paula Personalizados 3D"
    >
      <div ref={backdropRef} className="intro-preloader__backdrop" aria-hidden="true" />
      <div className="intro-preloader__stage" aria-hidden="true">
        <div ref={logoWrapRef} className="intro-preloader__logo-wrap">
          <img
            ref={logoImgRef}
            src={brandAsset.src}
            alt=""
            className="intro-preloader__logo-img"
            decoding="sync"
            fetchPriority="high"
          />
        </div>

        <div ref={captionRef} className="intro-preloader__footer">
          <span className="intro-preloader__tagline">Sua história em 3D</span>
          <div className="intro-preloader__progress-track">
            <span ref={barFillRef} className="intro-preloader__progress-fill" />
          </div>
        </div>
      </div>
    </div>
  );
}
