import { useCallback, useState } from 'react';
import { IntroPreloader } from '@/components/motion/IntroPreloader';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { prefersReducedMotion } from '@/lib/utils';
import { CommercialHero } from '@/sections/CommercialHero/CommercialHero';
import { TrustMarquee } from '@/sections/CommercialHero/TrustMarquee';
import { ArtisanShowcase } from '@/sections/ArtisanShowcase/ArtisanShowcase';
import { TransformationStory } from '@/sections/TransformationStory/TransformationStory';
import { CategoryCoverflow } from '@/sections/CategoryCoverflow/CategoryCoverflow';
import { ChannelGrid } from '@/sections/ChannelGrid/ChannelGrid';
import { MemoryClosing } from '@/sections/MemoryClosing/MemoryClosing';
import { Footer } from '@/sections/Footer/Footer';

function shouldRunIntro(): boolean {
  if (typeof window === 'undefined') return false;
  if (import.meta.env.MODE === 'test') return false;
  if (prefersReducedMotion()) return false;
  const hash = window.location.hash;
  if (hash && hash !== '#hero' && hash !== '#main-content') return false;
  return true;
}

function App() {
  const [introActive, setIntroActive] = useState<boolean>(shouldRunIntro);
  const [introLanding, setIntroLanding] = useState<boolean>(() => !shouldRunIntro());

  const handleLandingStart = useCallback(() => {
    setIntroLanding(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroLanding(true);
    setIntroActive(false);
  }, []);

  return (
    <SmoothScroll>
      <div className="commercial-site">
        <IntroPreloader
          active={introActive}
          onLandingStart={handleLandingStart}
          onComplete={handleIntroComplete}
        />
        <a href="#main-content" className="skip-link">
          Ir para o conteúdo principal
        </a>
        <main id="main-content" tabIndex={-1}>
          <CommercialHero introComplete={!introActive} introLanding={introLanding} />
          <TrustMarquee />
          <ArtisanShowcase />
          <TransformationStory />
          <CategoryCoverflow />
          <div className="commercial-closing-chapter">
            <MemoryClosing />
            <ChannelGrid />
          </div>
        </main>
        <Footer />
      </div>
    </SmoothScroll>
  );
}

export default App;
