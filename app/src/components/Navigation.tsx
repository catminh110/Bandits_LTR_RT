import { useEffect, useState, useCallback } from 'react';

const NAV_ITEMS = [
  { label: 'Vấn đề', href: '#van-de' },
  { label: 'Phương pháp', href: '#phuong-phap' },
  { label: 'Kiến trúc', href: '#kien-truc' },
  { label: 'Thử nghiệm', href: '#thu-nghiem' },
  { label: 'Kết quả', href: '#ket-qua' },
  { label: 'Tài liệu', href: '#tai-lieu' },
];

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > window.innerHeight * 0.85);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <>
      <nav
        className="fixed top-0 left-0 w-full z-50 transition-all duration-400"
        style={{
          backgroundColor: isScrolled ? 'rgba(242, 241, 237, 0.95)' : 'transparent',
          backdropFilter: isScrolled ? 'blur(12px)' : 'none',
          height: '64px',
        }}
      >
        <div className="max-w-[1200px] mx-auto px-6 md:px-10 h-full flex items-center justify-between">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-sans text-base font-semibold uppercase tracking-[0.05em] transition-colors duration-300"
            style={{ color: isScrolled ? '#1B1F3B' : '#F2F1ED' }}
          >
            ContextualBandits-LTR
          </a>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="font-sans text-sm font-normal transition-opacity duration-200 hover:opacity-100"
                style={{
                  color: isScrolled ? '#1B1F3B' : '#F2F1ED',
                  opacity: 0.6,
                }}
                onMouseEnter={(e) => { (e.target as HTMLElement).style.opacity = '1'; }}
                onMouseLeave={(e) => { (e.target as HTMLElement).style.opacity = '0.6'; }}
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden flex flex-col gap-1.5 p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
          >
            <span
              className="block w-5 h-px transition-all duration-300"
              style={{
                backgroundColor: isScrolled ? '#1B1F3B' : '#F2F1ED',
                transform: mobileOpen ? 'rotate(45deg) translate(2px, 2px)' : 'none',
              }}
            />
            <span
              className="block w-5 h-px transition-all duration-300"
              style={{
                backgroundColor: isScrolled ? '#1B1F3B' : '#F2F1ED',
                opacity: mobileOpen ? 0 : 1,
              }}
            />
            <span
              className="block w-5 h-px transition-all duration-300"
              style={{
                backgroundColor: isScrolled ? '#1B1F3B' : '#F2F1ED',
                transform: mobileOpen ? 'rotate(-45deg) translate(2px, -2px)' : 'none',
              }}
            />
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div
        className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-8 transition-transform duration-400 md:hidden"
        style={{
          backgroundColor: '#0A1628',
          transform: mobileOpen ? 'translateY(0)' : 'translateY(-100%)',
        }}
      >
        {NAV_ITEMS.map((item, i) => (
          <a
            key={item.href}
            href={item.href}
            onClick={(e) => handleNavClick(e, item.href)}
            className="font-sans text-2xl font-light"
            style={{
              color: '#F2F1ED',
              opacity: mobileOpen ? 1 : 0,
              transform: mobileOpen ? 'translateY(0)' : 'translateY(20px)',
              transition: `opacity 0.4s ease ${i * 0.08}s, transform 0.4s ease ${i * 0.08}s`,
            }}
          >
            {item.label}
          </a>
        ))}
      </div>
    </>
  );
}
