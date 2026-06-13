import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionHeader from '@/components/SectionHeader';

gsap.registerPlugin(ScrollTrigger);

const REFERENCES = [
  'C. J. C. Burges, "From RankNet to LambdaRank to LambdaMART: An Overview," Microsoft Research Technical Report MSR-TR-2010-82, 2010.',
  'T. Joachims, "Optimizing Search Engines Using Clickthrough Data," in Proceedings of the Eighth ACM SIGKDD International Conference on Knowledge Discovery and Data Mining, 2002, pp. 133–142.',
  'L. Li, W. Chu, J. Langford, and R. E. Schapire, "A Contextual-Bandit Approach to Personalized News Article Recommendation," in Proceedings of the 19th International Conference on World Wide Web, 2010, pp. 661–670.',
  'O. Chapelle and L. Li, "An Empirical Evaluation of Thompson Sampling," in Advances in Neural Information Processing Systems, vol. 24, 2011, pp. 2249–2257.',
  'O. Chapelle, T. Joachims, F. Radlinski, and Y. Yue, "Large-Scale Validation and Analysis of Interleaved Search Evaluation," ACM Transactions on Information Systems, vol. 30, no. 1, pp. 1–41, 2012.',
  'A. Agarwal et al., "Taming the Monster: A Fast and Simple Algorithm for Contextual Bandits," in Proceedings of the 31st International Conference on Machine Learning, 2014, pp. 1638–1646.',
  'Y. Seldin, A. Slivkins, and P. Bartlett, "Prediction with Limited Advice and Multiarmed Bandits with Paid Observations," in Proceedings of the 31st International Conference on Machine Learning, 2014, pp. 280–287.',
  'B. McFee and G. Lanckriet, "Metric Learning to Rank," in Proceedings of the 27th International Conference on Machine Learning, 2010, pp. 775–782.',
];

export default function ReferencesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Reference stagger
      if (listRef.current) {
        const items = listRef.current.querySelectorAll('.ref-item');
        gsap.from(items, {
          opacity: 0,
          y: 15,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: listRef.current,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        });
      }

      // Footer text
      if (footerRef.current) {
        gsap.from(footerRef.current, {
          opacity: 0,
          duration: 0.8,
          delay: 0.5,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: footerRef.current,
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
      id="tai-lieu"
      className="w-full"
      style={{ backgroundColor: '#F2F1ED', paddingTop: '80px', paddingBottom: '120px' }}
    >
      <div className="max-w-[1200px] mx-auto px-6 md:px-10">
        <SectionHeader number="07" title="Tài liệu Tham khảo" />

        <div ref={listRef} className="max-w-[900px] mx-auto">
          {REFERENCES.map((ref, i) => (
            <div
              key={i}
              className="ref-item py-4"
              style={{ borderBottom: '1px solid rgba(27, 31, 59, 0.05)' }}
            >
              <div className="flex gap-4">
                <span
                  className="font-mono font-medium shrink-0"
                  style={{ fontSize: '14px', color: '#3D5A80', minWidth: '32px' }}
                >
                  [{i + 1}]
                </span>
                <p
                  className="font-sans font-normal leading-[1.7]"
                  style={{ fontSize: '16px', color: '#1B1F3B' }}
                >
                  {ref}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Research Context Footer */}
        <div ref={footerRef} className="mt-20 text-center">
          <p
            className="font-sans font-normal leading-[1.7] italic mx-auto max-w-[700px]"
            style={{ fontSize: '16px', color: '#6B7084' }}
          >
            Đề tài này thuộc lĩnh vực giao thoa giữa Information Retrieval và Reinforcement Learning. Phương pháp Contextual Bandits cho LTR đã được nghiên cứu trong các hệ thống quy mô lớn như Yahoo! Today Module (Li et al., 2010) và Bing Personalized Search (Chapelle et al., 2014), nhưng việc tích hợp exploration-exploitation một cách có hệ thống vào pipeline xếp hạng tìm kiếm vẫn là một hướng nghiên cứu đang phát triển.
          </p>
        </div>
      </div>
    </section>
  );
}
