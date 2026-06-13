import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface SectionHeaderProps {
  number: string;
  title: string;
}

export default function SectionHeader({ number, title }: SectionHeaderProps) {
  const numberRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(numberRef.current, {
        opacity: 0,
        x: -20,
        duration: 1.0,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: numberRef.current,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      });

      gsap.from(titleRef.current, {
        opacity: 0,
        y: 20,
        duration: 0.8,
        delay: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: titleRef.current,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="relative mb-12 md:mb-16">
      <div
        ref={numberRef}
        className="font-sans font-extralight leading-none tracking-[-0.04em] select-none"
        style={{
          fontSize: 'clamp(80px, 10vw, 140px)',
          color: 'rgba(27, 31, 59, 0.15)',
        }}
      >
        {number}
      </div>
      <h2
        ref={titleRef}
        className="font-sans font-light leading-none tracking-[-0.02em] -mt-4 md:-mt-8"
        style={{
          fontSize: 'clamp(36px, 4.5vw, 72px)',
          color: '#1B1F3B',
        }}
      >
        {title}
      </h2>
    </div>
  );
}
