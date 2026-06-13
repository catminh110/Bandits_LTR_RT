import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionHeader from '@/components/SectionHeader';
import BentoCard from '@/components/BentoCard';

gsap.registerPlugin(ScrollTrigger);

const ASCII_DIAGRAM = `┌─────────────────────────────────────────────────────────────────────┐
│                         NGƯỜI DÙNG                                  │
│                    (Query + Context)                                  │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    REQUEST PROCESSOR                                │
│         (Parse query → Extract features → Build context vector)     │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
              ▼               ▼               ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│   BASE RANKER   │ │ BANDIT CONTROLLER│ │   USER PROFILE  │
│  (LambdaMART/   │ │   (LinUCB /      │ │   (Historical   │
│  Neural Ranker) │ │  Thompson Sam-   │ │    behavior,    │
│                 │ │    pling)        │ │    preferences) │
│  Score: s(d,q)  │ │  Exploration     │ │                 │
│                 │ │  bonus: b(d,x)   │ │  Context: x_t   │
└────────┬────────┘ └────────┬────────┘ └─────────────────┘
         │                   │
         └─────────┬─────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────────────┐
│              RANKING MERGER                                         │
│                                                                     │
│   Final Score(d) = α · s(d,q) + (1-α) · b(d,x) + ε · Random()     │
│                                                                     │
│   → Top-k documents selected → Ranked List                          │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│              KẾT QUẢ TÌM KIẾM (Rendered to User)                    │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
         ┌────────────────────┼────────────────────┐
         │                    │                    │
         ▼                    ▼                    ▼
   ┌──────────┐        ┌──────────┐         ┌──────────┐
   │  CLICK   │        │  DWELL   │         │  BOUNCE  │
   │  (r=1)   │        │  TIME    │         │  (r=0)   │
   └────┬─────┘        └────┬─────┘         └────┬─────┘
        │                   │                    │
        └───────────────────┼────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────────┐
│              REAL-TIME MODEL UPDATER                                │
│                                                                     │
│   • Update A_a = A_a + x_t · x_tᵀ                                 │
│   • Update b_a = b_a + r_t · x_t                                  │
│   • Recompute θ̂_a = A_a⁻¹ · b_a                                   │
│                                                                     │
│   → Updated model serves next query                                 │
└─────────────────────────────────────────────────────────────────────┘`;

const PHASES = [
  {
    number: '01',
    color: '#3D5A80',
    title: 'Ranking Inference',
    description: 'Query đi vào → Base Ranker tính điểm cho N documents → Bandit Controller tính exploration bonus → Merger kết hợp → Trả về top-k. Latency: <50ms.',
  },
  {
    number: '02',
    color: 'rgba(196, 69, 54, 0.7)',
    title: 'Feedback Collection',
    description: 'Theo dõi click events, dwell time (thờigian ở lại trang), scroll depth, bounce signals. Dữ liệu được aggregate theo từng impression trong cửa sổ thờigian 5-phút rolling window.',
  },
  {
    number: '03',
    color: '#4A7C59',
    title: 'Real-time Model Update',
    description: 'Bandit parameters (A_a, b_a) updated incrementally cho mỗi arm nhận được feedback. Sherman-Morrison formula cho phép cập nhật A_a⁻¹ trong O(d²) thay vì O(d³) matrix inversion. Mô hình mới sẵn sàng phục vụ query tiếp theo ngay lập tức.',
  },
];

export default function ArchitectureSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const diagramRef = useRef<HTMLPreElement>(null);
  const phasesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Component cards stagger
      if (cardsRef.current) {
        const cards = cardsRef.current.children;
        gsap.from(cards, {
          opacity: 0,
          y: 30,
          duration: 0.8,
          stagger: 0.15,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: cardsRef.current,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        });
      }

      // ASCII typewriter effect
      if (diagramRef.current) {
        const lines = diagramRef.current.querySelectorAll('.diagram-line');
        gsap.from(lines, {
          opacity: 0,
          duration: 0.3,
          stagger: 0.03,
          ease: 'none',
          scrollTrigger: {
            trigger: diagramRef.current,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        });
      }

      // Data flow phases stagger
      if (phasesRef.current) {
        const phases = phasesRef.current.children;
        gsap.from(phases, {
          opacity: 0,
          x: -20,
          duration: 0.6,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: phasesRef.current,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Split ASCII into colored lines
  const renderDiagram = () => {
    return ASCII_DIAGRAM.split('\n').map((line, i) => {
      let color = 'rgba(242, 241, 237, 0.85)';
      const upperLine = line.toUpperCase();
      if (upperLine.includes('BASE RANKER') || upperLine.includes('SCORE:')) {
        color = '#98C1D9';
      } else if (upperLine.includes('BANDIT CONTROLLER') || upperLine.includes('EXPLORATION') || upperLine.includes('SAMPLING') || upperLine.includes('REAL-TIME MODEL UPDATER') || upperLine.includes('RECOMPUTE') || upperLine.includes('UPDATE')) {
        color = '#B4C8B1';
      } else if (upperLine.includes('USER PROFILE') || upperLine.includes('PREFERENCES')) {
        color = '#6B7084';
      } else if (upperLine.includes('RANKING MERGER') || upperLine.includes('KẾT QUẢ') || upperLine.includes('RANKED LIST') || upperLine.includes('FINAL SCORE')) {
        color = '#F2F1ED';
      } else if (upperLine.includes('CLICK') || upperLine.includes('DWELL') || upperLine.includes('BOUNCE') || upperLine.includes('r=1') || upperLine.includes('r=0')) {
        color = 'rgba(196, 69, 54, 0.8)';
      } else if (upperLine.includes('NGƯỜI DÙNG') || upperLine.includes('QUERY') || upperLine.includes('REQUEST PROCESSOR')) {
        color = '#F2F1ED';
      }

      return (
        <div key={i} className="diagram-line" style={{ color, whiteSpace: 'pre' }}>
          {line}
        </div>
      );
    });
  };

  return (
    <section
      ref={sectionRef}
      id="kien-truc"
      className="w-full"
      style={{ backgroundColor: '#F2F1ED', paddingTop: '100px', paddingBottom: '100px' }}
    >
      <div className="max-w-[1200px] mx-auto px-6 md:px-10">
        <SectionHeader number="03" title="Kiến trúc Hệ thống" />

        {/* 3 Component Cards */}
        <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 — Base Ranker */}
          <BentoCard>
            <div
              className="w-12 h-12 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: 'rgba(61, 90, 128, 0.15)' }}
            >
              <span className="font-mono text-2xl font-semibold" style={{ color: '#3D5A80' }}>R</span>
            </div>
            <h3
              className="font-sans font-semibold leading-[1.2] tracking-[-0.01em] mt-5"
              style={{ fontSize: 'clamp(22px, 2.5vw, 34px)', color: '#1B1F3B' }}
            >
              Base Ranker
            </h3>
            <p className="mt-4 font-sans font-normal leading-[1.7]" style={{ fontSize: '16px', color: '#1B1F3B' }}>
              Mô hình LTR truyền thống (LambdaMART/Neural Ranker) cung cấp điểm xếp hạng ban đầu cho tất cả documents. Đây là prior knowledge — thành phần exploitation. Mô hình được huấn luyện offline trên historical click data và không thay đổi trong quá trình online serving.
            </p>
            <span
              className="inline-block mt-6 font-sans font-semibold uppercase"
              style={{ fontSize: '11px', letterSpacing: '0.08em', color: '#6B7084' }}
            >
              OFFLINE · PRE-TRAINED
            </span>
          </BentoCard>

          {/* Card 2 — Bandit Controller */}
          <BentoCard>
            <div
              className="w-12 h-12 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: 'rgba(180, 200, 177, 0.25)' }}
            >
              <span className="font-mono text-2xl font-semibold" style={{ color: '#4A7C59' }}>B</span>
            </div>
            <h3
              className="font-sans font-semibold leading-[1.2] tracking-[-0.01em] mt-5"
              style={{ fontSize: 'clamp(22px, 2.5vw, 34px)', color: '#1B1F3B' }}
            >
              Bandit Controller
            </h3>
            <p className="mt-4 font-sans font-normal leading-[1.7]" style={{ fontSize: '16px', color: '#1B1F3B' }}>
              Thành phần trung tâm điều phối exploration-exploitation trade-off. Sử dụng LinUCB hoặc Thompson Sampling để tính toán exploration bonus cho mỗi document dựa trên context features. Controller quyết định tỷ lệ kết quả explore/exploit trong top-k ranking cuối cùng.
            </p>
            <span
              className="inline-block mt-6 font-sans font-semibold uppercase"
              style={{ fontSize: '11px', letterSpacing: '0.08em', color: '#4A7C59' }}
            >
              ONLINE · REAL-TIME
            </span>
          </BentoCard>

          {/* Card 3 — Feedback Loop */}
          <BentoCard>
            <div
              className="w-12 h-12 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: 'rgba(196, 69, 54, 0.15)' }}
            >
              <span className="font-mono text-2xl font-semibold" style={{ color: 'rgba(196, 69, 54, 0.7)' }}>F</span>
            </div>
            <h3
              className="font-sans font-semibold leading-[1.2] tracking-[-0.01em] mt-5"
              style={{ fontSize: 'clamp(22px, 2.5vw, 34px)', color: '#1B1F3B' }}
            >
              Real-time Feedback Loop
            </h3>
            <p className="mt-4 font-sans font-normal leading-[1.7]" style={{ fontSize: '16px', color: '#1B1F3B' }}>
              Theo dõi hành vi ngườidùng (click, dwell time, bounce) ngay sau khi hiển thị kết quả. CTR signals được chuẩn hóa và đưa vào cập nhật mô hình bandit theo từng session. Trọng số xếp hạng được điều chỉnh liên tục, không cần retrain toàn bộ mô hình.
            </p>
            <span
              className="inline-block mt-6 font-sans font-semibold uppercase"
              style={{ fontSize: '11px', letterSpacing: '0.08em', color: 'rgba(196, 69, 54, 0.7)' }}
            >
              STREAMING · LOW-LATENCY
            </span>
          </BentoCard>
        </div>

        {/* ASCII Architecture Diagram */}
        <div className="mt-10">
          <BentoCard variant="dark" className="overflow-x-auto">
            <span
              className="font-sans font-medium uppercase block text-center mb-8"
              style={{ fontSize: '12px', letterSpacing: '0.05em', color: '#6B7084' }}
            >
              KIẾN TRÚC TỔNG THỂ
            </span>
            <pre
              ref={diagramRef}
              className="font-mono leading-[1.5] overflow-x-auto"
              style={{ fontSize: 'clamp(9px, 1.1vw, 13px)' }}
            >
              {renderDiagram()}
            </pre>
          </BentoCard>
        </div>

        {/* Data Flow Description */}
        <div className="mt-6">
          <BentoCard>
            <span
              className="font-sans font-medium uppercase block"
              style={{ fontSize: '12px', letterSpacing: '0.05em', color: '#6B7084' }}
            >
              LUỒNG DỮ LIỆU
            </span>
            <div ref={phasesRef} className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
              {PHASES.map((phase) => (
                <div key={phase.number}>
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center mb-4"
                    style={{ backgroundColor: phase.color }}
                  >
                    <span className="font-mono text-sm font-bold" style={{ color: '#F2F1ED' }}>
                      {phase.number}
                    </span>
                  </div>
                  <h4
                    className="font-sans font-semibold leading-[1.2] tracking-[-0.01em]"
                    style={{ fontSize: 'clamp(18px, 2vw, 26px)', color: '#1B1F3B' }}
                  >
                    {phase.title}
                  </h4>
                  <p className="mt-3 font-sans font-normal leading-[1.7]" style={{ fontSize: '16px', color: '#6B7084' }}>
                    {phase.description}
                  </p>
                </div>
              ))}
            </div>
          </BentoCard>
        </div>
      </div>
    </section>
  );
}
