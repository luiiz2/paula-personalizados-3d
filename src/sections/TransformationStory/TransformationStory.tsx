import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CommercialImage } from '@/components/ui/CommercialImage';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { transformationStory } from '@/data/commercial';
import { hasLink, links } from '@/data/links';
import { prefersReducedMotion } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

export function TransformationStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const leftCopyRef = useRef<HTMLDivElement>(null);
  const visualTrackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !sectionRef.current) return;

      const copyTl = gsap.timeline({
        defaults: { clearProps: 'transform,opacity' },
        scrollTrigger: {
          trigger: leftCopyRef.current ?? sectionRef.current,
          start: 'top 96%',
          fastScrollEnd: true,
          toggleActions: 'play none none none',
        },
      });

      copyTl
        .fromTo(
          '[data-transform-eyebrow]',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.38, ease: 'power2.out' },
        )
        .fromTo(
          '[data-text-mask-line]',
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.42,
            stagger: 0.04,
            ease: 'power3.out',
          },
          0.04,
        )
        .fromTo(
          '[data-transform-rule]',
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, duration: 0.38, ease: 'power2.out' },
          0.1,
        )
        .fromTo(
          '[data-transform-cta]',
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.38, ease: 'power2.out' },
          0.16,
        );

      const stageTweens: gsap.core.Tween[] = [];
      const stages = gsap.utils.toArray<HTMLElement>('[data-transform-stage]', sectionRef.current);
      stages.forEach((stage, index) => {
        const tween = gsap.fromTo(
          stage,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            delay: window.innerWidth >= 992 ? index * 0.08 : 0,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: stage,
              start: 'top 96%',
              fastScrollEnd: true,
              toggleActions: 'play none none none',
            },
          },
        );
        stageTweens.push(tween);
      });

      return () => {
        copyTl.scrollTrigger?.kill();
        copyTl.kill();
        stageTweens.forEach((tween) => {
          tween.scrollTrigger?.kill();
          tween.kill();
        });
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="como-funciona"
      className="transformation-story"
      aria-labelledby="transformation-title"
    >
      <div className="transformation-story__container">
        <div className="transformation-story__panel" data-transform-showcase>
          {/* LEFT SIDE — Copy / CTA */}
          <div ref={leftCopyRef} className="transformation-story__copy">
            <p className="commercial-eyebrow" data-transform-eyebrow>
              Da ideia à peça
            </p>

            <h2
              id="transformation-title"
              aria-label="DA SUA FOTO para o 3D."
              data-transform-title
            >
              <span className="text-mask-wrapper">
                <span className="text-mask-inner" data-text-mask-line>
                  DA SUA FOTO
                </span>
              </span>{' '}
              <span className="text-mask-wrapper">
                <em className="transformation-story__title-italic text-mask-inner" data-text-mask-line>
                  para o 3D.
                </em>
              </span>
            </h2>

            <div className="transformation-story__rule" data-transform-rule aria-hidden="true" />

            <p className="transformation-story__description" data-transform-desc>
              <span className="text-mask-wrapper">
                <span className="text-mask-inner" data-text-mask-line>
                  Você envia a referência. Nós transformamos
                </span>
              </span>
              <span className="text-mask-wrapper">
                <span className="text-mask-inner" data-text-mask-line>
                  os detalhes em uma lembrança criada
                </span>
              </span>
              <span className="text-mask-wrapper">
                <span className="text-mask-inner" data-text-mask-line>
                  <strong className="font-semibold text-[#8f2748]">especialmente para você.</strong>
                </span>
              </span>
            </p>

            <p className="transformation-story__handwritten" data-transform-handwritten>
              <span className="text-mask-wrapper">
                <span className="text-mask-inner" data-text-mask-line>
                  Sua história, eternizada.
                </span>
              </span>
            </p>

            {hasLink('whatsapp') && (
              <div className="transformation-story__cta" data-transform-cta>
                <ExternalLink
                  href={links.whatsapp}
                  showIcon={false}
                  className="transformation-cta-btn"
                >
                  <span>Criar meu personalizado</span>
                  <span className="cta-arrow" aria-hidden="true">→</span>
                </ExternalLink>
              </div>
            )}
          </div>

          {/* RIGHT SIDE — Three-Step Atelier Transformation Flow */}
          <div ref={visualTrackRef} className="transformation-story__flow" data-transform-stage-track>
            {/* STEP 1: SUA FOTO */}
            <div
              className="transformation-step transformation-step--photo"
              data-transform-stage="1"
              data-transform-stage-root
            >
              <div className="transformation-step__media-stage">
                <div className="transformation-step__frame transformation-step__frame--photo">
                  <CommercialImage
                    asset={transformationStory.source}
                    sizes="(max-width: 767px) 78vw, 22vw"
                    className="transformation-step__photo-img"
                  />
                </div>
              </div>

              <div className="transformation-step__info">
                <span className="transformation-step__index" aria-hidden="true">01</span>
                <h3 className="transformation-step__label">SUA FOTO</h3>
                <p className="transformation-step__desc">
                  Você nos envia a foto de referência.
                </p>
              </div>
            </div>

            {/* CONNECTING ARROW 1 -> 2 */}
            <div className="transformation-flow-arrow" data-transform-arrow="1" aria-hidden="true">
              <svg viewBox="0 0 36 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="flow-arrow-svg">
                <path
                  d="M2 8H33M27 2.5L33.5 8L27 13.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* STEP 2: TRANSFORMAÇÃO */}
            <div
              className="transformation-step transformation-step--process"
              data-transform-stage="2"
              data-transform-stage-root
            >
              <div className="transformation-step__media-stage">
                <div className="transformation-step__frame transformation-step__frame--process">
                  <CommercialImage
                    asset={transformationStory.process}
                    decorative
                    sizes="(max-width: 767px) 78vw, 22vw"
                    className="transformation-step__process-img"
                  />
                </div>
              </div>

              <div className="transformation-step__info">
                <span className="transformation-step__index" aria-hidden="true">02</span>
                <h3 className="transformation-step__label">TRANSFORMAÇÃO</h3>
                <p className="transformation-step__desc">
                  Nossos artistas capturam cada detalhe e transformam em um modelo 3D único.
                </p>
              </div>
            </div>

            {/* CONNECTING ARROW 2 -> 3 */}
            <div className="transformation-flow-arrow" data-transform-arrow="2" aria-hidden="true">
              <svg viewBox="0 0 36 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="flow-arrow-svg">
                <path
                  d="M2 8H33M27 2.5L33.5 8L27 13.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* STEP 3: SUA PEÇA 3D */}
            <div
              className="transformation-step transformation-step--result"
              data-transform-stage="3"
              data-transform-stage-root
            >
              <div className="transformation-step__media-stage">
                <div className="transformation-step__frame transformation-step__frame--result">
                  <CommercialImage
                    asset={transformationStory.result}
                    sizes="(max-width: 767px) 78vw, 22vw"
                    className="transformation-step__result-img"
                  />
                </div>
              </div>

              <div className="transformation-step__info">
                <span className="transformation-step__index" aria-hidden="true">03</span>
                <h3 className="transformation-step__label">SUA PEÇA 3D</h3>
                <p className="transformation-step__desc">
                  Uma lembrança exclusiva, feita com carinho para durar para sempre.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
