import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function FooterSection() {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!footerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(footerRef.current, {
        opacity: 0,
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: footerRef.current,
          start: 'top 95%',
          toggleActions: 'play none none none',
        },
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={footerRef}
      className="w-full"
      style={{ backgroundColor: '#1B1F3B', padding: '48px 40px' }}
    >
      <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <span
          className="font-sans text-base font-semibold uppercase tracking-[0.05em]"
          style={{ color: '#F2F1ED' }}
        >
          ContextualBandits-LTR
        </span>

        <span
          className="font-sans text-sm font-light"
          style={{ color: '#6B7084' }}
        >
          Nghiên cứu học thuật · 2024
        </span>

        <div className="flex items-center gap-2">
          {['Liên hệ', 'GitHub'].map((link, i) => (
            <span key={link} className="flex items-center gap-2">
              {i > 0 && <span style={{ color: 'rgba(242, 241, 237, 0.3)' }}>·</span>}
              <a
                href="#"
                className="font-sans text-sm font-normal transition-colors duration-200"
                style={{ color: 'rgba(242, 241, 237, 0.6)' }}
                onMouseEnter={(e) => { (e.target as HTMLElement).style.color = 'rgba(242, 241, 237, 1)'; }}
                onMouseLeave={(e) => { (e.target as HTMLElement).style.color = 'rgba(242, 241, 237, 0.6)'; }}
              >
                {link}
              </a>
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
