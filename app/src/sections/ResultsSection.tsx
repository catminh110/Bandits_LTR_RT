import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionHeader from '@/components/SectionHeader';
import BentoCard from '@/components/BentoCard';

gsap.registerPlugin(ScrollTrigger);

// Data for line chart
const STATIC_LTR = Array.from({ length: 101 }, (_, i) => {
  const x = i * 100;
  return { x, y: 42 - 0.0002 * x };
});

const EPSILON_GREEDY = Array.from({ length: 101 }, (_, i) => {
  const x = i * 100;
  return { x, y: 42 - 15 * (1 - Math.exp(-0.001 * x)) - 0.0005 * x };
});

const LINUCB = Array.from({ length: 101 }, (_, i) => {
  const x = i * 100;
  return { x, y: 42 - 18 * (1 - Math.exp(-0.0015 * x)) - 0.0003 * x };
});

const METRICS = [
  { metric: 'Bounce Rate', static: '40.2%', greedy: '25.8%', linucb: '21.4%', delta: '-46.8%', deltaType: 'down' },
  { metric: 'Avg CTR', static: '3.12%', greedy: '4.87%', linucb: '5.34%', delta: '+71.2%', deltaType: 'up' },
  { metric: 'Top-3 Precision', static: '0.612', greedy: '0.701', linucb: '0.738', delta: '+20.6%', deltaType: 'up' },
  { metric: 'User Satisfaction', static: '3.4/5', greedy: '4.1/5', linucb: '4.3/5', delta: '+26.5%', deltaType: 'up' },
  { metric: 'Cold-start Handling', static: 'Poor', greedy: 'Moderate', linucb: 'Good', delta: 'N/A', deltaType: 'neutral' },
];

const CTR_DATA = [
  { position: 1, static: 8.4, linucb: 12.1 },
  { position: 2, static: 4.2, linucb: 7.3 },
  { position: 3, static: 2.1, linucb: 4.8 },
  { position: 4, static: 0.9, linucb: 2.9 },
  { position: 5, static: 0.4, linucb: 1.7 },
];

function LineChart() {
  const svgRef = useRef<SVGSVGElement>(null);
  const linesAnimated = useRef(false);

  const width = 600;
  const height = 320;
  const padding = { top: 30, right: 40, bottom: 50, left: 60 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const xScale = (x: number) => padding.left + (x / 10000) * chartWidth;
  const yScale = (y: number) => padding.top + ((60 - y) / 60) * chartHeight;

  const linePath = (data: { x: number; y: number }[]) => {
    return data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(d.x)} ${yScale(d.y)}`).join(' ');
  };

  useEffect(() => {
    if (!svgRef.current || linesAnimated.current) return;

    const lines = svgRef.current.querySelectorAll('.chart-line');

    ScrollTrigger.create({
      trigger: svgRef.current,
      start: 'top 85%',
      onEnter: () => {
        if (linesAnimated.current) return;
        linesAnimated.current = true;

        lines.forEach((line, i) => {
          const length = (line as SVGPathElement).getTotalLength?.() || 1000;
          (line as SVGPathElement).style.strokeDasharray = `${length}`;
          (line as SVGPathElement).style.strokeDashoffset = `${length}`;

          gsap.to(line, {
            strokeDashoffset: 0,
            duration: 2.0,
            delay: i * 0.3,
            ease: 'power2.out',
          });
        });
      },
    });
  }, []);

  return (
    <svg ref={svgRef} viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxHeight: '400px' }}>
      {/* Grid lines */}
      {[0, 10, 20, 30, 40, 50, 60].map((tick) => (
        <line
          key={tick}
          x1={padding.left}
          y1={yScale(tick)}
          x2={width - padding.right}
          y2={yScale(tick)}
          stroke="rgba(27, 31, 59, 0.05)"
          strokeDasharray="4 4"
        />
      ))}

      {/* Y-axis labels */}
      {[0, 20, 40, 60].map((tick) => (
        <text
          key={tick}
          x={padding.left - 10}
          y={yScale(tick) + 4}
          textAnchor="end"
          style={{ fontSize: '11px', fontFamily: 'JetBrains Mono, monospace', fill: '#6B7084' }}
        >
          {tick}%
        </text>
      ))}

      {/* X-axis labels */}
      {[0, 2500, 5000, 7500, 10000].map((tick) => (
        <text
          key={tick}
          x={xScale(tick)}
          y={height - padding.bottom + 20}
          textAnchor="middle"
          style={{ fontSize: '11px', fontFamily: 'JetBrains Mono, monospace', fill: '#6B7084' }}
        >
          {tick >= 1000 ? `${tick / 1000}k` : tick}
        </text>
      ))}

      {/* Axis titles */}
      <text
        x={width - padding.right}
        y={height - 10}
        textAnchor="end"
        style={{ fontSize: '11px', fontFamily: 'Noto Sans, sans-serif', fill: '#6B7084', fontWeight: 500 }}
      >
        Số Query
      </text>
      <text
        x={15}
        y={padding.top - 10}
        textAnchor="start"
        style={{ fontSize: '11px', fontFamily: 'Noto Sans, sans-serif', fill: '#6B7084', fontWeight: 500 }}
      >
        Bounce Rate (%)
      </text>

      {/* Warm-up line */}
      <line
        x1={xScale(2000)}
        y1={padding.top}
        x2={xScale(2000)}
        y2={height - padding.bottom}
        stroke="rgba(27, 31, 59, 0.1)"
        strokeDasharray="6 3"
      />
      <text
        x={xScale(2000) + 5}
        y={padding.top + 12}
        style={{ fontSize: '10px', fontFamily: 'Noto Sans, sans-serif', fill: '#6B7084' }}
      >
        Warm-up Phase
      </text>

      {/* Data lines */}
      <path className="chart-line" d={linePath(STATIC_LTR)} fill="none" stroke="#6B7084" strokeWidth="2" />
      <path className="chart-line" d={linePath(EPSILON_GREEDY)} fill="none" stroke="#3D5A80" strokeWidth="2.5" />
      <path className="chart-line" d={linePath(LINUCB)} fill="none" stroke="#4A7C59" strokeWidth="2.5" />

      {/* Annotation */}
      <text
        x={xScale(8000) - 10}
        y={yScale(22) - 8}
        textAnchor="end"
        style={{ fontSize: '11px', fontFamily: 'JetBrains Mono, monospace', fill: '#4A7C59', fontWeight: 500 }}
      >
        ~48% reduction
      </text>
    </svg>
  );
}

function CTRBarChart() {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    const bars = chartRef.current.querySelectorAll('.ctr-bar');

    gsap.from(bars, {
      scaleY: 0,
      duration: 0.6,
      stagger: 0.1,
      ease: 'power2.out',
      transformOrigin: 'bottom',
      scrollTrigger: {
        trigger: chartRef.current,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
    });
  }, []);

  return (
    <div ref={chartRef} className="flex justify-center items-end gap-6 md:gap-12" style={{ height: '220px' }}>
      {CTR_DATA.map((d) => (
        <div key={d.position} className="flex flex-col items-center gap-2">
          <div className="flex items-end gap-1" style={{ height: '180px', alignItems: 'flex-end' }}>
            <div
              className="ctr-bar w-5 md:w-6 rounded-t"
              style={{
                height: `${(d.static / 14) * 180}px`,
                backgroundColor: '#6B7084',
              }}
            />
            <div
              className="ctr-bar w-5 md:w-6 rounded-t"
              style={{
                height: `${(d.linucb / 14) * 180}px`,
                backgroundColor: '#4A7C59',
              }}
            />
          </div>
          <span
            className="font-mono text-xs"
            style={{ color: '#6B7084' }}
          >
            #{d.position}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function ResultsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Table row stagger
      if (tableRef.current) {
        const rows = tableRef.current.querySelectorAll('tbody tr');
        gsap.from(rows, {
          opacity: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: tableRef.current,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="ket-qua"
      className="w-full"
      style={{ backgroundColor: '#F2F1ED', paddingTop: '100px', paddingBottom: '100px' }}
    >
      <div className="max-w-[1200px] mx-auto px-6 md:px-10">
        <SectionHeader number="06" title="Kết quả Mong muốn" />

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {/* Left Card — Chart */}
          <div className="md:col-span-3">
            <BentoCard>
              <span
                className="font-sans font-medium uppercase block"
                style={{ fontSize: '12px', letterSpacing: '0.05em', color: '#6B7084' }}
              >
                MÔ PHỎNG KẾT QUẢ
              </span>
              <h3
                className="font-sans font-semibold leading-[1.2] tracking-[-0.01em] mt-4"
                style={{ fontSize: 'clamp(22px, 2.5vw, 34px)', color: '#1B1F3B' }}
              >
                Bounce Rate theo thờigian
              </h3>
              <div className="mt-6">
                <LineChart />
              </div>
              {/* Legend */}
              <div className="flex flex-wrap gap-6 mt-4">
                {[
                  { color: '#6B7084', label: 'Static LTR' },
                  { color: '#3D5A80', label: 'ε-Greedy Bandit' },
                  { color: '#4A7C59', label: 'LinUCB Bandit' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: item.color }} />
                    <span
                      className="font-sans font-medium uppercase"
                      style={{ fontSize: '12px', letterSpacing: '0.05em', color: '#6B7084' }}
                    >
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </BentoCard>
          </div>

          {/* Right Card — Metrics Table */}
          <div className="md:col-span-2">
            <BentoCard>
              <span
                className="font-sans font-medium uppercase block"
                style={{ fontSize: '12px', letterSpacing: '0.05em', color: '#6B7084' }}
              >
                SO SÁNH METRICS
              </span>
              <h3
                className="font-sans font-semibold leading-[1.2] tracking-[-0.01em] mt-4"
                style={{ fontSize: 'clamp(22px, 2.5vw, 34px)', color: '#1B1F3B' }}
              >
                Sau 10,000 Queries
              </h3>

              <div className="mt-6 overflow-x-auto">
                <table ref={tableRef} className="w-full">
                  <thead>
                    <tr>
                      {['Metric', 'Static', 'ε-Greedy', 'LinUCB', 'Δ LinUCB'].map((h) => (
                        <th
                          key={h}
                          className="text-left font-sans font-semibold uppercase pb-3"
                          style={{
                            fontSize: '11px',
                            letterSpacing: '0.08em',
                            color: '#6B7084',
                            borderBottom: '1px solid rgba(27, 31, 59, 0.05)',
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {METRICS.map((row) => (
                      <tr
                        key={row.metric}
                        style={{ borderBottom: '1px solid rgba(27, 31, 59, 0.05)' }}
                      >
                        <td className="py-4 font-sans" style={{ fontSize: '14px', color: '#1B1F3B' }}>
                          {row.metric}
                        </td>
                        <td className="py-4 font-sans" style={{ fontSize: '14px', color: '#1B1F3B' }}>
                          {row.static}
                        </td>
                        <td className="py-4 font-sans" style={{ fontSize: '14px', color: '#1B1F3B' }}>
                          {row.greedy}
                        </td>
                        <td className="py-4 font-sans" style={{ fontSize: '14px', color: '#1B1F3B' }}>
                          {row.linucb}
                        </td>
                        <td
                          className="py-4 font-mono font-medium"
                          style={{
                            fontSize: '14px',
                            color: row.deltaType === 'up' ? '#4A7C59' : row.deltaType === 'down' ? 'rgba(196, 69, 54, 0.7)' : '#6B7084',
                          }}
                        >
                          {row.delta}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-4 font-sans italic" style={{ fontSize: '12px', color: '#6B7084', lineHeight: 1.6 }}>
                Các số liệu là projections dựa trên công thức lý thuyết và nghiên cứu tương tự (Li et al., 2010; Chapelle et al., 2014).
              </p>
            </BentoCard>
          </div>
        </div>

        {/* CTR Distribution Visualization */}
        <div className="mt-10">
          <BentoCard variant="accent">
            <h3
              className="font-sans font-semibold leading-[1.2] tracking-[-0.01em]"
              style={{ fontSize: 'clamp(22px, 2.5vw, 34px)', color: '#1B1F3B' }}
            >
              Phân phối CTR theo vị trí xếp hạng
            </h3>

            <CTRBarChart />

            {/* Legend for grouped bars */}
            <div className="flex justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#6B7084' }} />
                <span className="font-sans" style={{ fontSize: '12px', color: '#6B7084' }}>Static LTR</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#4A7C59' }} />
                <span className="font-sans" style={{ fontSize: '12px', color: '#6B7084' }}>LinUCB</span>
              </div>
            </div>

            <p
              className="mt-6 font-sans font-normal leading-[1.7] max-w-[600px]"
              style={{ fontSize: '16px', color: '#1B1F3B' }}
            >
              Với LinUCB, CTR ở mọi vị trí xếp hạng đều cải thiện đáng kể. Đặc biệt, vị trí #3-#5 (thường là kết quả explore) có mức tăng cao nhất, chứng tỏ cơ chế exploration đang hoạt động hiệu quả.
            </p>
          </BentoCard>
        </div>
      </div>
    </section>
  );
}
