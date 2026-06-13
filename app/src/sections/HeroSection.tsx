import { useEffect, useState, useRef, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrthographicCamera } from '@react-three/drei';
import * as THREE from 'three';
import Metaballs from '@/components/Metaballs';

export default function HeroSection() {
  const [scrollY, setScrollY] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1, rootMargin: '200px' }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const indicatorOpacity = scrollY > 100 ? 0 : 1;

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden"
      style={{ height: '100dvh', backgroundColor: '#0A1628' }}
    >
      {/* Three.js Canvas */}
      {isVisible && (
        <div className="absolute inset-0 z-0">
          <Canvas
            gl={{
              alpha: false,
              powerPreference: 'high-performance',
              antialias: false,
            }}
            onCreated={({ gl }) => {
              gl.setClearColor(new THREE.Color(0.039, 0.086, 0.157));
            }}
          >
            <Suspense fallback={null}>
              <OrthographicCamera
                makeDefault
                position={[0, 0, 2]}
                zoom={1}
                near={0.1}
                far={10}
              />
              <Metaballs />
            </Suspense>
          </Canvas>
        </div>
      )}

      {/* Content Overlay */}
      <div className="relative z-10 w-full h-full">
        <div
          className="absolute px-6 md:px-10 lg:px-20"
          style={{
            bottom: 'clamp(60px, 8vh, 120px)',
            left: 0,
            maxWidth: '85vw',
          }}
        >
          <h1
            className="font-sans font-extralight leading-[0.95] tracking-[-0.03em]"
            style={{
              fontSize: 'clamp(36px, 6vw, 96px)',
              color: '#F2F1ED',
            }}
          >
            Contextual Bandits
            <br />
            cho Learning to Rank
          </h1>
          <p
            className="font-sans font-light leading-[1.4] tracking-[-0.01em] mt-6"
            style={{
              fontSize: 'clamp(16px, 2vw, 28px)',
              color: 'rgba(242, 241, 237, 0.7)',
              maxWidth: 'min(50vw, 640px)',
            }}
          >
            Cải thiện cá nhân hóa kết quả tìm kiếm thờigian thực thông qua
            Exploration-Exploitation trong hệ thống xếp hạng Online Learning
          </p>
        </div>

        {/* Scroll Indicator */}
        <div
          className="absolute flex flex-col items-center gap-3"
          style={{
            bottom: '40px',
            right: '40px',
            opacity: indicatorOpacity,
            transition: 'opacity 0.3s ease',
          }}
        >
          <div
            className="w-2 h-2 rounded-full animate-pulse-indicator"
            style={{ border: '1px solid rgba(242, 241, 237, 0.4)' }}
          />
          <span
            className="font-sans font-medium uppercase"
            style={{
              fontSize: '11px',
              letterSpacing: '0.08em',
              color: 'rgba(242, 241, 237, 0.4)',
            }}
          >
            Cuộn xuống
          </span>
        </div>
      </div>
    </section>
  );
}
