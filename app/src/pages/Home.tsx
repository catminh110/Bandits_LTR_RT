import { useEffect } from 'react';
import '@fontsource-variable/noto-sans';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/600.css';

import Navigation from '@/components/Navigation';
import HeroSection from '@/sections/HeroSection';
import ProblemSection from '@/sections/ProblemSection';
import MethodSection from '@/sections/MethodSection';
import ArchitectureSection from '@/sections/ArchitectureSection';
import SimulationSection from '@/sections/SimulationSection';
import ResultsSection from '@/sections/ResultsSection';
import ReferencesSection from '@/sections/ReferencesSection';
import FooterSection from '@/sections/FooterSection';

export default function Home() {
  useEffect(() => {
    // Refresh ScrollTrigger after all sections mount
    const timer = setTimeout(() => {
      import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
        ScrollTrigger.refresh();
      });
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen">
      <Navigation />
      <main>
        <HeroSection />
        <ProblemSection />
        <MethodSection />
        <ArchitectureSection />
        <SimulationSection />
        <ResultsSection />
        <ReferencesSection />
      </main>
      <FooterSection />
    </div>
  );
}
