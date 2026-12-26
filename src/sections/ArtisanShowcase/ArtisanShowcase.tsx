import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CommercialImage } from '@/components/ui/CommercialImage';
import { LiquidEther } from '@/components/ui/LiquidEther';
import { artisanShowcaseAssets, trustMessages } from '@/data/commercial';
import { shouldPinEditorialPanel } from '@/lib/motion';
import { prefersReducedMotion } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

export function ArtisanShowcase() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();

      media.add(
        {
          desktop: '(min-width: 960px)',
          reducedMotion: '(prefers-reduced-motion: reduce)',
        },
        () => {
          if (
            !shouldPinEditorialPanel({
              width: window.innerWidth,
              reducedMotion: prefersReducedMotion(),
            })
          ) {
            return;
          }

          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: '+=14%',
              pin: '[data-artisan-stage]',
              pinSpacing: true,
              scrub: 0.3,
            },
          });

          timeline
            .fromTo(
              '[data-artisan-product]:first-child',
              { rotateY: -14, y: 16, scale: 0.97 },
              { rotateY: 0, y: 0, scale: 1, ease: 'none' },
              0,
            )
            .fromTo(
              '[data-artisan-product]:last-child',
              { rotateY: 14, y: 16, scale: 0.97 },
              { rotateY: 0, y: 0, scale: 1, ease: 'none' },
              0,
            );

          const proofReveal = gsap.fromTo(
            '[data-artisan-proof]',
            { y: 14, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              stagger: 0.06,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 85%',
                fastScrollEnd: true,
                toggleActions: 'play none none none',
              },
            },
          );

          const scrollTrigger = timeline.scrollTrigger;

          return () => {
            scrollTrigger?.kill();
            timeline.kill();
            proofReveal.scrollTrigger?.kill();
            proofReveal.kill();
          };
        },
      );

      return () => media.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="feito-a-mao"
      className="artisan-showcase editorial-panel editorial-panel--ink relative overflow-hidden"
      aria-labelledby="artisan-title"
    >
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        style={{ zIndex: 0, opacity: 0.78 }}
      >
        <LiquidEther
          mouseForce={18}
          cursorSize={95}
          isViscous={false}
          viscous={30}
          iterationsPoisson={14}
          colors={['#4a1628', '#8f294b', '#d47c96']}
          autoDemo
          autoSpeed={0.08}
          autoIntensity={1.65}
          isBounce={false}
          resolution={0.4}
        />
      </div>

      <div className="artisan-showcase__stage relative z-10" data-artisan-stage>
        <div
          className="artisan-showcase__products"
          aria-label="Exemplos de peças personalizadas"
        >
          {[artisanShowcaseAssets.primary, artisanShowcaseAssets.secondary].map(
            (asset, index) => (
              <div
                className={`artisan-showcase__product artisan-showcase__product--${index + 1}`}
                data-artisan-product
                key={asset.src}
              >
                <CommercialImage asset={asset} sizes="(max-width: 767px) 76vw, 38vw" />
              </div>
            ),
          )}
        </div>
        <div className="artisan-showcase__copy">
          <p className="commercial-eyebrow">Personalizado</p>
          <h2 id="artisan-title" aria-label="Feito à mão. Feito pra durar.">
            <span>Feito à mão.</span>
            <span>Feito pra durar.</span>
          </h2>
          <ul>
            {trustMessages.map((message) => (
              <li data-artisan-proof key={message}>
                {message}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
