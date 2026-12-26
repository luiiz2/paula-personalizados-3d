import { useRef, useState, useEffect, type PointerEvent as ReactPointerEvent } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { CommercialImage } from '@/components/ui/CommercialImage';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { heroAssets } from '@/data/commercial';
import { hasLink, links } from '@/data/links';
import { usePointerParallax } from '@/hooks/usePointerParallax';
import { shouldEnhanceMotion } from '@/lib/motion';
import { prefersReducedMotion } from '@/lib/utils';
import { MessageCircle, ShoppingBag, Store, Mail, Share2, ChevronDown } from 'lucide-react';
import { InstagramIcon } from '@/components/ui/CustomIcons';
import { ShareModal } from '@/components/ui/ShareModal';

import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface CommercialHeroProps {
  introComplete?: boolean;
  introLanding?: boolean;
}

export function CommercialHero({
  introComplete = true,
  introLanding = true,
}: CommercialHeroProps = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const heroViewportRef = useRef<HTMLDivElement>(null);
  const logoDiscRef = useRef<HTMLButtonElement>(null);
  const visualRef = usePointerParallax<HTMLDivElement>();
  const [isSpinning, setIsSpinning] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const hadIntroRef = useRef(!introComplete);
  const hasCascadedRef = useRef(false);

  // Encerra a rotação 3D após 1.3s quando acionada pelo clique
  useEffect(() => {
    if (!isSpinning) return;
    const timer = setTimeout(() => setIsSpinning(false), 1300);
    return () => clearTimeout(timer);
  }, [isSpinning]);

  // Ao clicar na logo, limpa tilt do ponteiro e dispara o giro 3D suave (uma rotação)
  const handleLogoClick = () => {
    if (logoDiscRef.current) {
      gsap.killTweensOf(logoDiscRef.current);
      gsap.set(logoDiscRef.current, { clearProps: 'transform' });
    }
    setIsSpinning(false);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsSpinning(true);
      });
    });
  };

  // Inclinação 3D escultural acompanhando o mouse no Hero
  const handleHeroPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!introComplete || isSpinning || prefersReducedMotion()) return;
    if (event.pointerType !== 'mouse') return;
    const viewport = heroViewportRef.current;
    const disc = logoDiscRef.current;
    if (!viewport || !disc) return;

    const rect = viewport.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    const clampedX = Math.max(-1, Math.min(1, nx));
    const clampedY = Math.max(-1, Math.min(1, ny));

    gsap.to(disc, {
      rotateY: clampedX * 14,
      rotateX: -clampedY * 10,
      y: clampedY * -5,
      duration: 0.45,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handleHeroPointerLeave = () => {
    const disc = logoDiscRef.current;
    if (!disc || isSpinning || prefersReducedMotion()) return;

    gsap.to(disc, {
      rotateY: 0,
      rotateX: 0,
      y: 0,
      duration: 0.85,
      ease: 'elastic.out(1, 0.7)',
      overwrite: 'auto',
    });
  };

  // Cascata coreografada dos controles do Hero no instante em que a cortina abre
  useEffect(() => {
    if (!hadIntroRef.current || !introLanding || hasCascadedRef.current) return;
    if (prefersReducedMotion() || !heroViewportRef.current) return;
    hasCascadedRef.current = true;

    const ctx = gsap.context(() => {
      const cascadeTl = gsap.timeline({
        defaults: { ease: 'power3.out', clearProps: 'transform,opacity' },
      });

      cascadeTl
        .fromTo(
          '.hero-nav-link, .hero-nav-divider',
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.48, stagger: 0.03 },
          0,
        )
        .fromTo(
          '.channel-pill',
          { y: 18, scale: 0.94, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.52,
            stagger: { each: 0.05, from: 'center' },
          },
          0.12,
        )
        .fromTo(
          '.hero-scroll-indicator, .hero-share-corner',
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.08 },
          0.26,
        );
    }, heroViewportRef);

    return () => ctx.revert();
  }, [introLanding]);

  // Respiração 3D orgânica contínua no mobile
  useEffect(() => {
    if (!introComplete || prefersReducedMotion()) return;

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!logoDiscRef.current || shouldEnhanceMotion({ finePointer, reducedMotion: false })) return;

    const floatTween = gsap.to(logoDiscRef.current, {
      y: -6,
      rotateY: 4,
      duration: 3.4,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    });

    return () => {
      floatTween.kill();
    };
  }, [introComplete]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      // Storytelling Showcase entrance sequence on entering viewport
      const storyTl = gsap.timeline({
        defaults: { ease: 'power3.out', clearProps: 'transform,opacity' },
        scrollTrigger: {
          trigger: '#storytelling',
          start: 'top 95%',
          fastScrollEnd: true,
          toggleActions: 'play none none none',
        },
      });

      storyTl
        .fromTo(
          '[data-story-eyebrow]',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.45 },
          0,
        )
        .fromTo(
          '[data-hero-line]',
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.52, stagger: 0.06 },
          0.04,
        )
        .fromTo(
          '[data-story-copy]',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.42 },
          0.16,
        )
        .fromTo(
          '[data-story-actions]',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.42 },
          0.22,
        )
        .fromTo(
          '[data-hero-char]',
          { x: -24, y: 10, scale: 0.98, opacity: 0 },
          { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.6 },
          0.08,
        )
        .fromTo(
          '[data-hero-luna]',
          { y: -12, opacity: 0, rotation: 6 },
          { y: 0, opacity: 1, rotation: 3, duration: 0.55 },
          0.14,
        )
        .fromTo(
          '[data-hero-heart]',
          { x: 22, scale: 0.98, opacity: 0, rotation: -4 },
          { x: 0, scale: 1, opacity: 1, rotation: -2, duration: 0.55 },
          0.2,
        );

      return () => {
        storyTl.scrollTrigger?.kill();
        storyTl.kill();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="commercial-hero commercial-hero--topographic relative overflow-hidden"
      aria-labelledby="commercial-hero-title"
    >
      {/* Hero Header Stage */}
      <div
        ref={heroViewportRef}
        className="commercial-hero__viewport"
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={handleHeroPointerLeave}
      >
        {/* Top-Right Round Share Button */}
        <div
          className={
            introLanding
              ? 'hero-share-corner hero-reveal-ready'
              : 'hero-share-corner hero-reveal-waiting'
          }
        >
          <button
            type="button"
            onClick={() => setIsShareOpen(true)}
            className="hero-share-btn"
            aria-label="Compartilhar o site"
            title="Compartilhar site"
          >
            <Share2 className="hero-share-btn__icon" aria-hidden="true" />
          </button>
        </div>

        {/* 3D Glowing Logo Showcase (PNG oficial) — Fills available vertical space */}
        <div
          className={introComplete ? 'logo-3d-stage' : 'logo-3d-stage logo-3d-stage--intro-hidden'}
          data-hero-logo
        >
          <button
            ref={logoDiscRef}
            type="button"
            onClick={handleLogoClick}
            className={`logo-3d-disc ${isSpinning ? 'logo-3d-disc--spin' : ''}`}
            aria-label="Logo Paula Personalizados 3D — Clique para ver efeito 3D"
          >
            <img
              src="/assets/logo-paula-personalizados-3d.webp"
              alt=""
              role="presentation"
              aria-hidden="true"
              data-hero-logo-img
              className="w-full h-full object-contain"
            />
          </button>
        </div>

        {/* Bottom cluster: Navigation Bar + Channel Pill Buttons */}
        <div
          className={
            introLanding
              ? 'commercial-hero__controls hero-reveal-ready w-full'
              : 'commercial-hero__controls hero-reveal-waiting w-full'
          }
        >
          {/* Nav Links Bar under logo */}
          <nav
            className="hero-nav-bar"
            aria-label="Navegação do topo"
            data-hero-support
          >
            <a href="#hero" className="hero-nav-link">
              Início
            </a>
            <span className="hero-nav-divider" aria-hidden="true">|</span>
            <a href="#feito-a-mao" className="hero-nav-link">
              Sobre
            </a>
            <span className="hero-nav-divider" aria-hidden="true">|</span>
            <a href="#categorias" className="hero-nav-link">
              Produtos
            </a>
            <span className="hero-nav-divider" aria-hidden="true">|</span>
            <a href="#como-funciona" className="hero-nav-link">
              Como Funciona
            </a>
            <span className="hero-nav-divider" aria-hidden="true">|</span>
            <a href="#canais" className="hero-nav-link">
              Contato
            </a>
          </nav>

          {/* Commercial Channel Pill Buttons */}
          <div className="channel-pill-row w-full" data-hero-support>
            {hasLink('shopee') && (
              <ExternalLink href={links.shopee} showIcon={false} className="channel-pill">
                <ShoppingBag className="channel-pill__icon" />
                <span>Shopee</span>
              </ExternalLink>
            )}

            {hasLink('mercadoLivre') && (
              <ExternalLink href={links.mercadoLivre} showIcon={false} className="channel-pill">
                <Store className="channel-pill__icon" />
                <span>Mercado Livre</span>
              </ExternalLink>
            )}

            {hasLink('instagram') && (
              <ExternalLink href={links.instagram} showIcon={false} className="channel-pill">
                <InstagramIcon className="channel-pill__icon" />
                <span>Instagram</span>
              </ExternalLink>
            )}

            {hasLink('whatsapp') && (
              <ExternalLink href={links.whatsapp} showIcon={false} className="channel-pill">
                <MessageCircle className="channel-pill__icon" />
                <span>WhatsApp</span>
              </ExternalLink>
            )}

            <a href="#canais" className="channel-pill">
              <Mail className="channel-pill__icon" />
              <span>Contato</span>
            </a>
          </div>

          {/* Animated Scroll Indicator Link */}
          <a
            href="#storytelling"
            className="hero-scroll-indicator"
            data-hero-support
            aria-label="Descer para conhecer nossas criações"
          >
            <span className="hero-scroll-indicator__icon-wrap" aria-hidden="true">
              <ChevronDown className="hero-scroll-indicator__arrow" />
            </span>
          </a>
        </div>

        <ShareModal isOpen={isShareOpen} onClose={() => setIsShareOpen(false)} />
      </div>

      {/* Visual Storytelling & Editorial Brand Showcase Stage */}
      <div
        id="storytelling"
        ref={visualRef}
        className="commercial-storytelling w-full relative"
        aria-label="Apresentação visual da arte personalizada 3D"
      >
        <div className="commercial-storytelling__composition">
          {/* Left Side: Large Dominant Main Character */}
          <div className="commercial-storytelling__side commercial-storytelling__side--left">
            <div
              className="commercial-storytelling__char-wrapper"
              data-hero-media
              data-hero-char
            >
              <CommercialImage
                asset={heroAssets[0]}
                priority
                sizes="(max-width: 767px) 85vw, (max-width: 1024px) 40vw, 32vw"
                className="commercial-hero__media commercial-storytelling__char-media"
                imageClassName="commercial-storytelling__char-photo"
              />
            </div>
          </div>

          {/* Center: Editorial High-Contrast Typography & Actions */}
          <div className="commercial-storytelling__center">
            <p className="commercial-storytelling__eyebrow" data-hero-support data-story-eyebrow>
              FEITO A PARTIR DA SUA HISTÓRIA
            </p>
            <h1
              id="commercial-hero-title"
              className="commercial-storytelling__title"
              aria-label="Memórias que ganham forma."
            >
              <span className="commercial-storytelling__line commercial-storytelling__line--1" data-hero-line>
                Memórias
              </span>
              <span className="commercial-storytelling__line commercial-storytelling__line--2" data-hero-line>
                que ganham
              </span>
              <span className="commercial-storytelling__line commercial-storytelling__line--3" data-hero-line>
                forma.
              </span>
            </h1>
            <p className="commercial-storytelling__support mt-4" data-hero-support data-story-copy>
              <span>Fotos, desenhos e ideias viram peças únicas.</span>
              <span>Feitas à mão para guardar histórias.</span>
            </p>
            <div
              className="commercial-storytelling__actions mt-7 flex justify-center gap-4"
              data-hero-support
              data-story-actions
            >
              {hasLink('whatsapp') && (
                <ExternalLink
                  href={links.whatsapp}
                  showIcon={false}
                  aria-label="Quero criar meu personalizado"
                  className="commercial-storytelling__btn-primary"
                >
                  <span>Criar meu personalizado</span>
                  <span className="btn-arrow" aria-hidden="true">→</span>
                </ExternalLink>
              )}
              <a
                href="#categorias"
                aria-label="Ver categorias e explorar criações"
                className="commercial-storytelling__btn-secondary"
              >
                <span>Explorar criações</span>
                <span className="btn-arrow" aria-hidden="true">↘</span>
              </a>
            </div>
          </div>

          {/* Right Side: Natural Secondary Products (Luna Keychain & Heart Plaque) */}
          <div className="commercial-storytelling__side commercial-storytelling__side--right">
            <div
              className="commercial-storytelling__product commercial-storytelling__product--luna"
              data-hero-media
              data-hero-luna
            >
              <CommercialImage
                asset={heroAssets[1]}
                sizes="(max-width: 767px) 45vw, (max-width: 1024px) 20vw, 15vw"
                className="commercial-hero__media commercial-storytelling__product-media"
                imageClassName="commercial-storytelling__product-photo"
              />
            </div>
            <div
              className="commercial-storytelling__product commercial-storytelling__product--heart"
              data-hero-media
              data-hero-heart
            >
              <CommercialImage
                asset={heroAssets[2]}
                sizes="(max-width: 767px) 60vw, (max-width: 1024px) 28vw, 21vw"
                className="commercial-hero__media commercial-storytelling__product-media"
                imageClassName="commercial-storytelling__product-photo commercial-storytelling__product-photo--heart"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
