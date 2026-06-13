import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';
import SectionHeader from '@/components/SectionHeader';
import BentoCard from '@/components/BentoCard';

gsap.registerPlugin(ScrollTrigger);

export default function MethodSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const formulasRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const [epsilon, setEpsilon] = useState(0.15);
  const ctrBarRef = useRef<HTMLDivElement>(null);
  const exploreBarRef = useRef<HTMLDivElement>(null);
  const chartBarsAnimated = useRef(false);

  // Update bars when epsilon changes
  useEffect(() => {
    if (!ctrBarRef.current || !exploreBarRef.current) return;
    const ctrHeight = ((1 - epsilon) * 0.75 + epsilon * 0.25) * 200;
    const exploreHeight = epsilon * 200;
    gsap.to(ctrBarRef.current, { height: ctrHeight, duration: 0.4, ease: 'power2.out' });
    gsap.to(exploreBarRef.current, { height: exploreHeight, duration: 0.4, ease: 'power2.out' });
  }, [epsilon]);

  // Scroll-triggered animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Formula stagger
      if (formulasRef.current) {
        const formulas = formulasRef.current.querySelectorAll('.formula-block');
        gsap.from(formulas, {
          opacity: 0,
          duration: 0.6,
          stagger: 0.06,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: formulasRef.current,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        });
      }

      // Chart initial animation
      if (chartRef.current) {
        ScrollTrigger.create({
          trigger: chartRef.current,
          start: 'top 85%',
          onEnter: () => {
            if (!chartBarsAnimated.current) {
              chartBarsAnimated.current = true;
              const ctrHeight = ((1 - epsilon) * 0.75 + epsilon * 0.25) * 200;
              const exploreHeight = epsilon * 200;
              gsap.fromTo(ctrBarRef.current, { height: 0 }, { height: ctrHeight, duration: 0.6, ease: 'power2.out' });
              gsap.fromTo(exploreBarRef.current, { height: 0 }, { height: exploreHeight, duration: 0.6, delay: 0.1, ease: 'power2.out' });
            }
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSliderChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setEpsilon(parseFloat(e.target.value));
  }, []);

  return (
    <section
      ref={sectionRef}
      id="phuong-phap"
      className="w-full"
      style={{ backgroundColor: '#F2F1ED', paddingTop: '100px', paddingBottom: '100px' }}
    >
      <div className="max-w-[1200px] mx-auto px-6 md:px-10">
        <SectionHeader number="02" title="Phương pháp Đề xuất" />

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Card */}
          <div>
            <BentoCard>
              <span
                className="font-sans font-medium uppercase block"
                style={{ fontSize: '12px', letterSpacing: '0.05em', color: '#6B7084' }}
              >
                PHƯƠNG PHÁP
              </span>
              <h3
                className="font-sans font-semibold leading-[1.2] tracking-[-0.01em] mt-4"
                style={{ fontSize: 'clamp(22px, 2.5vw, 34px)', color: '#1B1F3B' }}
              >
                Chuyển đổi Ranking thành Sequential Decision Making
              </h3>
              <div className="mt-6 space-y-5 font-sans font-normal leading-[1.7]" style={{ fontSize: '16px', color: '#1B1F3B' }}>
                <p>
                  Thay vì coi xếp hạng như một bài toán supervised learning trên dữ liệu tĩnh, chúng tôi đề xuất định khung lại bài toán dưới góc độ Contextual Multi-Armed Bandits (CMAB). Trong cách tiếp cận này, mỗi kết quả tìm kiếm tiềm năng được xem như một &quot;cánh tay&quot; (arm), và ngữ cảnh tìm kiếm (query features, user profile, thờigian, vị trí) tạo thành &quot;context&quot;. Mục tiêu là tối đa hóa tổng phần thưởng (tổng CTR) qua thờigian bằng cách cân bằng giữa khai thác (exploitation) những kết quả đã biết hiệu quả và khám phá (exploration) các kết quả mới tiềm năng.
                </p>
                <p>
                  Exploitation tận dụng mô hình xếp hạng hiện tại để gợi ý top-k kết quả có điểm cao nhất — đảm bảo chất lượng cơ bản cho ngườidùng. Exploration, ngược lại, cố ý đưa vào danh sách kết quả một số items mà mô hình chưa tự tin (uncertain about), thường thông qua cơ chế epsilon-greedy hoặc Upper Confidence Bound (UCB). Khi ngườidùng click hoặc bỏ qua các kết quả này, hệ thống thu thập tín hiệu phản hồi và cập nhật mô hình theo thờigian thực.
                </p>
                <p>
                  Sự đổi mới chính nằm ở việc tích hợp cơ chế exploration một cách có cấu trúc vào pipeline xếp hạng hiện có. Thay vì thay thế hoàn toàn mô hình LTR truyền thống, chúng tôi xem nó như một thành phần trong hệ thống bandits lớn hơn — mô hình LTR cung cấp prior knowledge cho exploitation, trong khi bandit algorithm điều chỉnh xếp hạng dựa trên real-time feedback.
                </p>
              </div>
            </BentoCard>
          </div>

          {/* Right Card — Math Formulas */}
          <div>
            <BentoCard variant="dark">
              <span
                className="font-sans font-medium uppercase block"
                style={{ fontSize: '12px', letterSpacing: '0.05em', color: '#6B7084' }}
              >
                CƠ SỞ TOÁN HỌC
              </span>
              <h3
                className="font-sans font-semibold leading-[1.2] tracking-[-0.01em] mt-4"
                style={{ fontSize: 'clamp(22px, 2.5vw, 34px)', color: '#F2F1ED' }}
              >
                Formulation
              </h3>

              <div ref={formulasRef} className="mt-6 space-y-6">
                {/* Formula 1 */}
                <div className="formula-block">
                  <p className="font-sans font-normal leading-[1.7]" style={{ fontSize: '14px', color: 'rgba(242, 241, 237, 0.85)' }}>
                    <strong style={{ color: '#F2F1ED' }}>1. Contextual Bandit Problem</strong>
                  </p>
                  <p className="mt-2 font-sans leading-[1.7]" style={{ fontSize: '14px', color: 'rgba(242, 241, 237, 0.85)' }}>
                    At each round <InlineMath math="t" />, the learner observes context <InlineMath math="x_t \in \mathcal{X}" />,
                    chooses arm <InlineMath math="a_t \in \mathcal{A} = \{1, \ldots, K\}" />, and receives reward{' '}
                    <InlineMath math="r_t \in [0, 1]" /> drawn from <InlineMath math="D(r \mid x_t, a_t)" />.
                  </p>
                  <div className="my-4 flex justify-center">
                    <BlockMath math="R_T = \mathbb{E}\left[\sum_{t=1}^{T} r_t^* - \sum_{t=1}^{T} r_t\right]" />
                  </div>
                  <p className="font-sans leading-[1.7]" style={{ fontSize: '14px', color: 'rgba(242, 241, 237, 0.7)' }}>
                    where <InlineMath math="r_t^* = \max_{a \in \mathcal{A}} \mathbb{E}[r \mid x_t, a]" /> is the optimal reward.
                  </p>
                </div>

                {/* Formula 2 */}
                <div className="formula-block">
                  <p className="font-sans font-normal leading-[1.7]" style={{ fontSize: '14px', color: 'rgba(242, 241, 237, 0.85)' }}>
                    <strong style={{ color: '#F2F1ED' }}>2. LinUCB Algorithm</strong> (Li et al., 2010)
                  </p>
                  <p className="mt-2 font-sans leading-[1.7]" style={{ fontSize: '14px', color: 'rgba(242, 241, 237, 0.85)' }}>
                    For each arm <InlineMath math="a" />, maintain design matrix <InlineMath math="A_a = I + \sum_{i} x_i x_i^\top" />,
                    response vector <InlineMath math="b_a = \sum_{i} r_i x_i" />, and parameter estimate <InlineMath math="\hat{\theta}_a = A_a^{-1} b_a" />.
                  </p>
                  <div className="my-4 flex justify-center">
                    <BlockMath math="s_{t,a} = x_t^\top \hat{\theta}_a + \alpha \sqrt{x_t^\top A_a^{-1} x_t}" />
                  </div>
                  <p className="font-sans leading-[1.7]" style={{ fontSize: '14px', color: 'rgba(242, 241, 237, 0.7)' }}>
                    The algorithm selects: <InlineMath math="a_t = \arg\max_{a} s_{t,a}" />
                  </p>
                </div>

                {/* Formula 3 */}
                <div className="formula-block">
                  <p className="font-sans font-normal leading-[1.7]" style={{ fontSize: '14px', color: 'rgba(242, 241, 237, 0.85)' }}>
                    <strong style={{ color: '#F2F1ED' }}>3. Epsilon-Greedy for Ranking</strong>
                  </p>
                  <p className="mt-2 font-sans leading-[1.7]" style={{ fontSize: '14px', color: 'rgba(242, 241, 237, 0.85)' }}>
                    With probability <InlineMath math="\varepsilon_t" /> (explore):
                  </p>
                  <div className="my-3 flex justify-center">
                    <BlockMath math="\pi_{\text{explore}}(a \mid x_t) = \frac{1}{|\mathcal{A}|}" />
                  </div>
                  <p className="font-sans leading-[1.7]" style={{ fontSize: '14px', color: 'rgba(242, 241, 237, 0.85)' }}>
                    With probability <InlineMath math="1 - \varepsilon_t" /> (exploit):
                  </p>
                  <div className="my-3 flex justify-center">
                    <BlockMath math="\pi_{\text{exploit}}(a \mid x_t) = \mathbb{1}\left[a \in \text{top-}k(f_{\text{LTR}}(x_t))\right]" />
                  </div>
                  <p className="font-sans leading-[1.7]" style={{ fontSize: '14px', color: 'rgba(242, 241, 237, 0.7)' }}>
                    Where <InlineMath math="\varepsilon_t = \varepsilon_0 \cdot \gamma^t" /> with decay factor <InlineMath math="\gamma \in (0, 1)" />.
                  </p>
                </div>
              </div>
            </BentoCard>
          </div>
        </div>

        {/* Exploration-Exploitation Visualization */}
        <div ref={chartRef} className="mt-10">
          <BentoCard variant="full">
            <h3
              className="font-sans font-semibold leading-[1.2] tracking-[-0.01em] text-center"
              style={{ fontSize: 'clamp(22px, 2.5vw, 34px)', color: '#1B1F3B' }}
            >
              Cân bằng Exploration vs Exploitation
            </h3>

            {/* Slider */}
            <div className="mt-8 max-w-md mx-auto">
              <div className="flex justify-between items-center mb-2">
                <span className="font-sans font-medium" style={{ fontSize: '14px', color: '#6B7084' }}>
                  Tỷ lệ Exploration (ε)
                </span>
                <span className="font-mono font-medium" style={{ fontSize: '18px', color: '#1B1F3B' }}>
                  {epsilon.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={epsilon}
                onChange={handleSliderChange}
                className="w-full h-1 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #B4C8B1 0%, #B4C8B1 ${epsilon * 100}%, rgba(27, 31, 59, 0.15) ${epsilon * 100}%, rgba(27, 31, 59, 0.15) 100%)`,
                }}
              />
            </div>

            {/* Bar Chart */}
            <div className="mt-10 flex justify-center items-end gap-16" style={{ height: '220px' }}>
              <div className="flex flex-col items-center gap-3">
                <div
                  ref={ctrBarRef}
                  className="w-[120px] rounded-t"
                  style={{
                    height: 0,
                    backgroundColor: '#3D5A80',
                    minHeight: '4px',
                    maxHeight: '200px',
                  }}
                />
                <span
                  className="font-sans font-medium uppercase"
                  style={{ fontSize: '12px', letterSpacing: '0.05em', color: '#6B7084' }}
                >
                  CTR Trung bình
                </span>
              </div>
              <div className="flex flex-col items-center gap-3">
                <div
                  ref={exploreBarRef}
                  className="w-[120px] rounded-t"
                  style={{
                    height: 0,
                    backgroundColor: '#98C1D9',
                    minHeight: '4px',
                    maxHeight: '200px',
                  }}
                />
                <span
                  className="font-sans font-medium uppercase"
                  style={{ fontSize: '12px', letterSpacing: '0.05em', color: '#6B7084' }}
                >
                  Tỷ lệ Exploration
                </span>
              </div>
            </div>

            {/* Description */}
            <p
              className="mt-8 font-sans font-normal leading-[1.7] text-center mx-auto max-w-[700px]"
              style={{ fontSize: '16px', color: '#6B7084' }}
            >
              Kéo slider để điều chỉnh tỷ lệ exploration. Giá trị cao → nhiều khám phá hơn, CTR tức thờì có thể giảm nhưng thông tin thu thập được giúp cải thiện CTR dài hạn. Giá trị thấp → tận dụng triệt để mô hình hiện tại nhưng có nguy cơ bỏ lỡ kết quả tốt hơn.
            </p>
          </BentoCard>
        </div>
      </div>
    </section>
  );
}
