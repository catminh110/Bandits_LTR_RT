import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionHeader from '@/components/SectionHeader';
import BentoCard from '@/components/BentoCard';
import DataBadge from '@/components/DataBadge';

gsap.registerPlugin(ScrollTrigger);

export default function ProblemSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const badgesRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Badges stagger
      if (badgesRef.current) {
        const badges = badgesRef.current.children;
        gsap.from(badges, {
          opacity: 0,
          y: 15,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: badgesRef.current,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        });
      }

      // Strip fade in
      if (stripRef.current) {
        gsap.from(stripRef.current, {
          opacity: 0,
          duration: 0.8,
          delay: 0.5,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: stripRef.current,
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
      id="van-de"
      className="w-full"
      style={{ backgroundColor: '#F2F1ED', paddingTop: '120px', paddingBottom: '80px' }}
    >
      <div className="max-w-[1200px] mx-auto px-6 md:px-10">
        <SectionHeader number="01" title="Vấn đề Nghiên cứu" />

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {/* Left Card */}
          <div className="md:col-span-3">
            <BentoCard>
              <span
                className="font-sans font-medium uppercase block"
                style={{ fontSize: '12px', letterSpacing: '0.05em', color: '#6B7084' }}
              >
                VẤN ĐỀ CỐT LÕI
              </span>
              <h3
                className="font-sans font-semibold leading-[1.2] tracking-[-0.01em] mt-4"
                style={{ fontSize: 'clamp(22px, 2.5vw, 34px)', color: '#1B1F3B' }}
              >
                Mô hình xếp hạng tĩnh không theo kịp Intent động của ngườidùng
              </h3>
              <div className="mt-6 space-y-5 font-sans font-normal leading-[1.7]" style={{ fontSize: '16px', color: '#1B1F3B' }}>
                <p>
                  Đa số các hệ thống tìm kiếm hiện nạy sử dụng các mô hình xếp hạng học máy như LambdaMART, SVM-Rank, hoặc các biến thể của Neural Ranker. Các mô hình này được huấn luyện trên dữ liệu tĩnh (offline click logs) và triển khai dưới dạng batch inference. Kết quả là hệ thống xếp hạng phản ứng chậm với sự thay đổi liên tục của ý định ngườidùng — từ thay đổi sở thích cá nhân đến các xu hướng tìm kiếm theo mùa.
                </p>
                <p>
                  Hãy xét một tình huống điển hình: ngườidùng tìm kiếm từ khóa &quot;apple&quot;. Một mô hình tĩnh đã huấn luyện trên dữ liệu lịch sử có thể xếp hạng cao các trang về Apple Inc. (công ty công nghệ). Tuy nhiên, ngườidùng đang ở trong ngữ cảnh nông nghiệp, có thể họ đang tìm thông tin về giống táo mới. Mô hình tĩnh không có cơ chế để khám phá (explore) ngữ cảnh này và điều chỉnh xếp hạng theo thờigian thực.
                </p>
                <p>
                  Bounce rate tăng cao trong các kịch bản này không phải vì kết quả kém chất lượng tuyệt đối, mà vì kết quả không phù hợp với intent ngữ cảnh cụ thể tại thờidiểm truy vấn. Dữ liệu click-through rate (CTR) thờigian thực — nếu được tận dụng hiệu quả — có thể cung cấp tín hiệu mạnh mẽ để điều chỉnh xếp hạng nhanh chóng.
                </p>
              </div>
            </BentoCard>
          </div>

          {/* Right Card */}
          <div className="md:col-span-2">
            <BentoCard>
              <span
                className="font-sans font-medium uppercase block"
                style={{ fontSize: '12px', letterSpacing: '0.05em', color: '#6B7084' }}
              >
                TÁC ĐỘNG
              </span>
              <div ref={badgesRef} className="grid grid-cols-2 gap-8 mt-8">
                <DataBadge value="73%" label="Hệ thống tìm kiếm sử dụng mô hình xếp hạng tĩnh (batch-trained)" />
                <DataBadge value="~2.4s" label="Độ trễ trung bình để cập nhật mô hình trong production pipeline" />
                <DataBadge value="38%" label="Bounce rate tăng khi kết quả không phản ánh intent ngữ cảnh" />
                <DataBadge value="<5%" label="Hệ thống tích hợp online learning trong xếp hạng thực tế" />
              </div>
            </BentoCard>
          </div>
        </div>

        {/* Problem Visualization Strip */}
        <div ref={stripRef} className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          <BentoCard variant="compact">
            <span
              className="font-sans font-semibold uppercase block"
              style={{ fontSize: '11px', letterSpacing: '0.08em', color: 'rgba(196, 69, 54, 0.7)' }}
            >
              MÔ HÌNH TĨNH
            </span>
            <div className="mt-4">
              <div className="h-10 rounded overflow-hidden" style={{ backgroundColor: '#F2F1ED' }}>
                <div className="h-full w-full" style={{ backgroundColor: 'rgba(107, 112, 132, 0.3)' }} />
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span style={{ color: '#6B7084', fontSize: '14px' }}>→</span>
                <span className="font-sans" style={{ fontSize: '14px', color: '#6B7084' }}>
                  Batch Training → Inference
                </span>
              </div>
              <p className="mt-3 font-sans" style={{ fontSize: '12px', color: '#6B7084', letterSpacing: '0.05em', fontWeight: 500 }}>
                Huấn luyện một lần, suy luận lặp lại
              </p>
            </div>
          </BentoCard>

          <BentoCard variant="compact">
            <span
              className="font-sans font-semibold uppercase block"
              style={{ fontSize: '11px', letterSpacing: '0.08em', color: '#4A7C59' }}
            >
              MÔ HÌNH ĐỘNG
            </span>
            <div className="mt-4">
              <div className="h-10 rounded overflow-hidden relative" style={{ backgroundColor: '#F2F1ED' }}>
                <div className="absolute inset-0 flex">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="flex-1 border-r border-white"
                      style={{
                        backgroundColor: `rgba(74, 124, 89, ${0.2 + i * 0.15})`,
                      }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-1 mt-2">
                <span style={{ color: '#4A7C59', fontSize: '14px' }}>↻</span>
                <span className="font-sans" style={{ fontSize: '14px', color: '#6B7084' }}>
                  Continuous Learning Loop
                </span>
              </div>
              <p className="mt-3 font-sans" style={{ fontSize: '12px', color: '#6B7084', letterSpacing: '0.05em', fontWeight: 500 }}>
                Học và cập nhật liên tục từ phản hồi ngườidùng
              </p>
            </div>
          </BentoCard>
        </div>
      </div>
    </section>
  );
}
