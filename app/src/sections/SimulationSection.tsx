import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionHeader from '@/components/SectionHeader';
import BentoCard from '@/components/BentoCard';

gsap.registerPlugin(ScrollTrigger);

// ─── Types ────────────────────────────────────────────────────────────────────
interface Document {
  id: number;
  title: string;
  snippet: string;
  features: number[];  // d-dimensional context vector
  trueCTR: number;     // ground-truth CTR (unknown to model)
}

type ModelName = 'LinUCB' | 'ε-Greedy' | 'Static LTR';

// ─── LinUCB (Disjoint) ────────────────────────────────────────────────────────
class LinUCBModel {
  nArms: number;
  nFeatures: number;
  alpha: number;
  A: number[][][];  // n_arms × d × d
  b: number[][];    // n_arms × d

  constructor(nArms: number, nFeatures: number, alpha = 1.0) {
    this.nArms = nArms;
    this.nFeatures = nFeatures;
    this.alpha = alpha;
    this.A = Array.from({ length: nArms }, () => identity(nFeatures));
    this.b = Array.from({ length: nArms }, () => zeros(nFeatures));
  }

  ucbScore(armIdx: number, x: number[]): number {
    const Ainv = invertMatrix(this.A[armIdx]);
    const theta = matVec(Ainv, this.b[armIdx]);
    const exploit = dot(x, theta);
    const explore = this.alpha * Math.sqrt(Math.max(0, quadForm(x, Ainv)));
    return exploit + explore;
  }

  explorationBonus(armIdx: number, x: number[]): number {
    const Ainv = invertMatrix(this.A[armIdx]);
    return this.alpha * Math.sqrt(Math.max(0, quadForm(x, Ainv)));
  }

  selectTopK(contexts: number[][], k: number): number[] {
    const scores = contexts.map((x, i) => ({ i, s: this.ucbScore(i, x) }));
    scores.sort((a, b) => b.s - a.s);
    return scores.slice(0, k).map(s => s.i);
  }

  update(armIdx: number, x: number[], reward: number) {
    const d = this.nFeatures;
    for (let r = 0; r < d; r++)
      for (let c = 0; c < d; c++)
        this.A[armIdx][r][c] += x[r] * x[c];
    for (let r = 0; r < d; r++)
      this.b[armIdx][r] += reward * x[r];
  }
}

// ─── ε-Greedy ─────────────────────────────────────────────────────────────────
class EpsilonGreedyModel {
  nArms: number;
  nFeatures: number;
  epsilon0: number;
  gamma: number;
  t: number;
  A: number[][][];
  b: number[][];

  constructor(nArms: number, nFeatures: number, epsilon0 = 0.3, gamma = 0.9995) {
    this.nArms = nArms;
    this.nFeatures = nFeatures;
    this.epsilon0 = epsilon0;
    this.gamma = gamma;
    this.t = 0;
    this.A = Array.from({ length: nArms }, () => identity(nFeatures));
    this.b = Array.from({ length: nArms }, () => zeros(nFeatures));
  }

  get epsilon(): number {
    return Math.max(0.01, this.epsilon0 * Math.pow(this.gamma, this.t));
  }

  exploitScore(armIdx: number, x: number[]): number {
    const Ainv = invertMatrix(this.A[armIdx]);
    return dot(x, matVec(Ainv, this.b[armIdx]));
  }

  selectTopK(contexts: number[][], k: number): number[] {
    const eps = this.epsilon;
    const nExplore = Math.max(1, Math.round(k * eps));
    const nExploit = k - nExplore;
    const scores = contexts.map((x, i) => ({ i, s: this.exploitScore(i, x) }));
    scores.sort((a, b) => b.s - a.s);
    const exploitArms = scores.slice(0, nExploit).map(s => s.i);
    const remaining = scores.slice(nExploit).map(s => s.i);
    const shuffled = remaining.sort(() => Math.random() - 0.5);
    const exploreArms = shuffled.slice(0, nExplore);
    return [...exploitArms, ...exploreArms];
  }

  update(armIdx: number, x: number[], reward: number) {
    const d = this.nFeatures;
    for (let r = 0; r < d; r++)
      for (let c = 0; c < d; c++)
        this.A[armIdx][r][c] += x[r] * x[c];
    for (let r = 0; r < d; r++)
      this.b[armIdx][r] += reward * x[r];
    this.t++;
  }
}

// ─── Static LTR ───────────────────────────────────────────────────────────────
class StaticLTRModel {
  weights: number[];
  nArms: number;

  constructor(nArms: number, nFeatures: number) {
    this.nArms = nArms;
    // Offline weights — biased, imperfect
    this.weights = Array.from({ length: nFeatures }, () => (Math.random() - 0.5));
  }

  selectTopK(contexts: number[][], k: number): number[] {
    const scores = contexts.map((x, i) => ({ i, s: dot(x, this.weights) }));
    scores.sort((a, b) => b.s - a.s);
    return scores.slice(0, k).map(s => s.i);
  }

  update() { /* static — không update */ }
}

// ─── Math utilities ───────────────────────────────────────────────────────────
function identity(d: number): number[][] {
  return Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => i === j ? 1 : 0));
}
function zeros(d: number): number[] { return new Array(d).fill(0); }
function dot(a: number[], b: number[]): number { return a.reduce((s, v, i) => s + v * b[i], 0); }
function matVec(M: number[][], v: number[]): number[] {
  return M.map(row => dot(row, v));
}
function quadForm(x: number[], M: number[][]): number {
  return dot(x, matVec(M, x));
}
// Simple 2×2 or numeric inversion using Gauss-Jordan (lightweight for small d)
function invertMatrix(M: number[][]): number[][] {
  const d = M.length;
  const aug = M.map((row, i) => [...row, ...Array.from({ length: d }, (_, j) => i === j ? 1 : 0)]);
  for (let col = 0; col < d; col++) {
    const pivot = aug[col][col];
    for (let j = 0; j < 2 * d; j++) aug[col][j] /= pivot;
    for (let row = 0; row < d; row++) {
      if (row === col) continue;
      const factor = aug[row][col];
      for (let j = 0; j < 2 * d; j++) aug[row][j] -= factor * aug[col][j];
    }
  }
  return aug.map(row => row.slice(d));
}

// ─── Synthetic dataset (30 documents) ────────────────────────────────────────
const N_FEATURES = 5;
const N_DOCS = 20;
const TOP_K = 5;

function seededRng(seed: number) {
  let s = seed;
  return () => { s = (s * 16807 + 0) % 2147483647; return (s - 1) / 2147483646; };
}

const DOCUMENTS: Document[] = (() => {
  const rng = seededRng(42);
  const titles = [
    'Apple Inc — Technology Giant', 'Apple Fruit — Nutrition Guide', 'Apple Farm — Growing Tips',
    'Apple Recipe — Homemade Pie', 'Apple Stock — AAPL Analysis', 'Apple Watch — Review 2024',
    'MacBook Pro — M3 Chip', 'iPhone 16 — Specs', 'Apple Cider — DIY Guide',
    'Apple History — From Garage to Trillion', 'Green Apple — Health Benefits',
    'Apple Orchards — Vietnam', 'Fuji Apple — Varieties', 'Apple TV+ Shows',
    'Apple Seed — Planting Guide', 'Apple Extract — Supplements',
    'Apple Education — Student Discount', 'Apple Maps — Navigation',
    'Caramel Apple — Recipe', 'Apple Wood — Crafting Uses',
  ];
  const snippets = [
    'Largest tech company by market cap...', 'Rich in fiber and vitamin C...',
    'Best practices for apple cultivation...', 'Classic American dessert recipe...',
    'AAPL trading at all-time highs...', 'Smartwatch with health features...',
    'The most powerful laptop ever built...', 'New camera system review...',
    'Fermented apple beverage at home...', 'Steve Jobs founded Apple in 1976...',
    'Sour and crisp variety, high antioxidants...', 'Tropical climate apple farming...',
    'Japanese apple hybrid, sweet taste...', 'Original content streaming service...',
    'How to grow apple trees from seed...', 'Polyphenols and health benefits...',
    'Up to 10% off for students...', 'Updated maps with better routing...',
    'Coated in caramel, perfect treat...', 'Dense hardwood for smoking meat...',
  ];
  return Array.from({ length: N_DOCS }, (_, id) => {
    const features = Array.from({ length: N_FEATURES }, () => rng() * 2 - 1);
    const norm = Math.sqrt(features.reduce((s, v) => s + v * v, 0));
    const normalized = features.map(v => v / norm);
    // True CTR based on relevance pattern — some docs genuinely better
    const trueCTR = 0.05 + 0.65 * rng();
    return { id, title: titles[id], snippet: snippets[id], features: normalized, trueCTR };
  });
})();

// Position bias: P(click | pos) = 1/log2(pos+2)
function positionBias(pos: number): number {
  return 1 / Math.log2(pos + 2);
}

function simulateClick(docIdx: number, pos: number): boolean {
  const p = DOCUMENTS[docIdx].trueCTR * positionBias(pos);
  return Math.random() < Math.min(p, 1.0);
}

// ─── Component ────────────────────────────────────────────────────────────────
const HISTORY_SIZE = 50;

export default function SimulationSection() {
  const sectionRef = useRef<HTMLElement>(null);

  const [modelName, setModelName] = useState<ModelName>('LinUCB');
  const [query, setQuery] = useState('apple');
  const [rankedDocs, setRankedDocs] = useState<number[]>([]);
  const [exploreSet, setExploreSet] = useState<Set<number>>(new Set());
  const [totalQueries, setTotalQueries] = useState(0);
  const [clickedPos, setClickedPos] = useState<number | null>(null);
  const [bounceHistory, setBounceHistory] = useState<number[]>([]);
  const [ctrHistory, setCtrHistory] = useState<number[]>([]);
  const [isBounced, setIsBounced] = useState<boolean | null>(null);
  const [lastClickDoc, setLastClickDoc] = useState<number | null>(null);

  // Model refs (persist across renders without causing re-renders)
  const linucbRef = useRef(new LinUCBModel(N_DOCS, N_FEATURES, 1.0));
  const greedyRef = useRef(new EpsilonGreedyModel(N_DOCS, N_FEATURES, 0.3, 0.999));
  const staticRef = useRef(new StaticLTRModel(N_DOCS, N_FEATURES));
  const currentRankedRef = useRef<number[]>([]);

  const getModel = useCallback(() => {
    if (modelName === 'LinUCB') return linucbRef.current;
    if (modelName === 'ε-Greedy') return greedyRef.current;
    return staticRef.current;
  }, [modelName]);

  const doSearch = useCallback(() => {
    const model = getModel();
    const contexts = DOCUMENTS.map(d => d.features);
    const ranked = model.selectTopK(contexts, TOP_K);
    currentRankedRef.current = ranked;

    // Detect explore positions for ε-Greedy
    if (modelName === 'ε-Greedy') {
      const greedy = greedyRef.current;
      const nExploit = TOP_K - Math.max(1, Math.round(TOP_K * greedy.epsilon));
      const explorePositions = new Set(ranked.slice(nExploit).map(d => d));
      setExploreSet(explorePositions);
    } else if (modelName === 'LinUCB') {
      // Mark items where explore bonus > 0.3 as "explore"
      const linucb = linucbRef.current;
      const exploreSet = new Set(ranked.filter(idx => {
        const bonus = linucb.explorationBonus(idx, DOCUMENTS[idx].features);
        return bonus > 0.25;
      }));
      setExploreSet(exploreSet);
    } else {
      setExploreSet(new Set());
    }

    setRankedDocs(ranked);
    setClickedPos(null);
    setIsBounced(null);
    setLastClickDoc(null);
    setTotalQueries(q => q + 1);
  }, [getModel, modelName]);

  // Initial search on mount
  useEffect(() => {
    doSearch();
  }, []);

  const handleClick = useCallback((docIdx: number, pos: number) => {
    if (clickedPos !== null) return; // already clicked this SERP

    setClickedPos(pos);
    setLastClickDoc(docIdx);
    setIsBounced(false);

    const model = getModel();
    // Update all shown docs: clicked = reward 1, others = reward 0
    currentRankedRef.current.forEach((dIdx, p) => {
      const reward = dIdx === docIdx ? 1 : 0;
      model.update(dIdx, DOCUMENTS[dIdx].features, reward);
    });

    const ctr = 1 / TOP_K;
    setCtrHistory(h => [...h.slice(-HISTORY_SIZE + 1), ctr]);
    setBounceHistory(h => [...h.slice(-HISTORY_SIZE + 1), 0]);
  }, [clickedPos, getModel]);

  const handleBounce = useCallback(() => {
    if (clickedPos !== null || isBounced !== null) return;
    setIsBounced(true);
    setClickedPos(-1);

    const model = getModel();
    currentRankedRef.current.forEach((dIdx) => {
      model.update(dIdx, DOCUMENTS[dIdx].features, 0);
    });

    setCtrHistory(h => [...h.slice(-HISTORY_SIZE + 1), 0]);
    setBounceHistory(h => [...h.slice(-HISTORY_SIZE + 1), 1]);
  }, [clickedPos, getModel, isBounced]);

  const handleNextQuery = useCallback(() => {
    if (isBounced === null && clickedPos === null) handleBounce();
    doSearch();
  }, [doSearch, handleBounce, isBounced, clickedPos]);

  const handleReset = useCallback(() => {
    linucbRef.current = new LinUCBModel(N_DOCS, N_FEATURES, 1.0);
    greedyRef.current = new EpsilonGreedyModel(N_DOCS, N_FEATURES, 0.3, 0.999);
    staticRef.current = new StaticLTRModel(N_DOCS, N_FEATURES);
    setTotalQueries(0);
    setBounceHistory([]);
    setCtrHistory([]);
    setClickedPos(null);
    setIsBounced(null);
    setLastClickDoc(null);
    doSearch();
  }, [doSearch]);

  // Scroll reveal
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(sectionRef.current, {
        opacity: 0, y: 30, duration: 0.8, ease: 'power2.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 85%', toggleActions: 'play none none none' },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  // Bounce rate rolling avg (last 20 queries)
  const recentBounces = bounceHistory.slice(-20);
  const rollingBounceRate = recentBounces.length > 0
    ? recentBounces.reduce((s, v) => s + v, 0) / recentBounces.length
    : null;

  const avgCtr = ctrHistory.length > 0
    ? ctrHistory.reduce((s, v) => s + v, 0) / ctrHistory.length
    : 0;

  // Epsilon value for ε-Greedy display
  const currentEpsilon = greedyRef.current.epsilon;

  // Bounce rate chart
  const chartPoints = bounceHistory.length >= 5
    ? (() => {
        const data: number[] = [];
        for (let i = 4; i < bounceHistory.length; i++) {
          const window = bounceHistory.slice(Math.max(0, i - 4), i + 1);
          data.push(window.reduce((s, v) => s + v, 0) / window.length);
        }
        return data;
      })()
    : [];

  const chartW = 300, chartH = 80;

  return (
    <section
      ref={sectionRef}
      id="thu-nghiem"
      className="w-full"
      style={{ backgroundColor: '#F2F1ED', paddingTop: '100px', paddingBottom: '100px' }}
    >
      <div className="max-w-[1200px] mx-auto px-6 md:px-10">
        <SectionHeader number="05" title="Thử nghiệm Tương tác" />

        {/* Intro */}
        <p className="font-sans font-normal leading-[1.7] mb-8 max-w-[800px]"
           style={{ fontSize: '16px', color: '#6B7084' }}>
          Mô phỏng hệ thống xếp hạng Online Learning ngay trong trình duyệt.
          Gõ query → click vào kết quả bạn thấy liên quan → model cập nhật trọng số.
          Quan sát <strong style={{ color: '#1B1F3B' }}>Bounce Rate giảm dần</strong> khi
          hệ thống học từ hành vi của bạn.
        </p>

        {/* Model selector + Query */}
        <BentoCard>
          <div className="flex flex-wrap gap-6 items-end">
            {/* Model selector */}
            <div>
              <span className="font-sans font-medium uppercase block mb-2"
                    style={{ fontSize: '11px', letterSpacing: '0.08em', color: '#6B7084' }}>
                Thuật toán
              </span>
              <div className="flex gap-2">
                {(['LinUCB', 'ε-Greedy', 'Static LTR'] as ModelName[]).map(name => (
                  <button
                    key={name}
                    onClick={() => { setModelName(name); setTimeout(doSearch, 50); }}
                    className="px-4 py-2 rounded font-sans font-medium transition-all duration-200"
                    style={{
                      fontSize: '13px',
                      backgroundColor: modelName === name ? '#1B1F3B' : 'transparent',
                      color: modelName === name ? '#F2F1ED' : '#6B7084',
                      border: `1px solid ${modelName === name ? '#1B1F3B' : 'rgba(27,31,59,0.2)'}`,
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>

            {/* Query input */}
            <div className="flex-1 min-w-[200px]">
              <span className="font-sans font-medium uppercase block mb-2"
                    style={{ fontSize: '11px', letterSpacing: '0.08em', color: '#6B7084' }}>
                Query
              </span>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleNextQuery()}
                  className="flex-1 px-3 py-2 rounded font-sans outline-none"
                  style={{
                    fontSize: '15px',
                    color: '#1B1F3B',
                    border: '1px solid rgba(27,31,59,0.2)',
                    backgroundColor: 'white',
                  }}
                  placeholder="Nhập từ khóa tìm kiếm..."
                />
                <button
                  onClick={handleNextQuery}
                  className="px-5 py-2 rounded font-sans font-semibold transition-all duration-200"
                  style={{
                    fontSize: '14px',
                    backgroundColor: '#1B1F3B',
                    color: '#F2F1ED',
                  }}
                >
                  Tìm kiếm →
                </button>
              </div>
            </div>

            {/* Reset */}
            <button
              onClick={handleReset}
              className="px-4 py-2 rounded font-sans font-medium transition-all duration-200"
              style={{
                fontSize: '13px',
                color: 'rgba(196,69,54,0.8)',
                border: '1px solid rgba(196,69,54,0.3)',
                backgroundColor: 'transparent',
              }}
            >
              Reset Model
            </button>
          </div>
        </BentoCard>

        {/* Main simulation area */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mt-6">
          {/* Search Results (left) */}
          <div className="md:col-span-3">
            <BentoCard>
              <div className="flex justify-between items-center mb-4">
                <span className="font-sans font-medium uppercase"
                      style={{ fontSize: '11px', letterSpacing: '0.08em', color: '#6B7084' }}>
                  KẾT QUẢ TÌM KIẾM — Query #{totalQueries}: "{query}"
                </span>
                {modelName === 'ε-Greedy' && (
                  <span className="font-mono" style={{ fontSize: '11px', color: '#3D5A80' }}>
                    ε = {currentEpsilon.toFixed(3)}
                  </span>
                )}
              </div>

              {/* Feedback banner */}
              {isBounced === true && (
                <div className="mb-3 px-4 py-2 rounded text-center font-sans"
                     style={{ backgroundColor: 'rgba(196,69,54,0.08)', border: '1px solid rgba(196,69,54,0.2)' }}>
                  <span style={{ color: 'rgba(196,69,54,0.8)', fontSize: '13px' }}>
                    ↩ Bounce! Model nhận tín hiệu reward = 0 cho tất cả documents.
                  </span>
                </div>
              )}
              {isBounced === false && lastClickDoc !== null && (
                <div className="mb-3 px-4 py-2 rounded text-center font-sans"
                     style={{ backgroundColor: 'rgba(74,124,89,0.08)', border: '1px solid rgba(74,124,89,0.2)' }}>
                  <span style={{ color: '#4A7C59', fontSize: '13px' }}>
                    ✓ Click! Model cập nhật: reward = 1 cho "{DOCUMENTS[lastClickDoc].title}"
                  </span>
                </div>
              )}

              {/* Document list */}
              <div className="space-y-2">
                {rankedDocs.map((docIdx, pos) => {
                  const doc = DOCUMENTS[docIdx];
                  const isExplore = exploreSet.has(docIdx);
                  const isClicked = clickedPos === pos;
                  const isNotClicked = clickedPos !== null && clickedPos !== pos && clickedPos !== -1;

                  return (
                    <button
                      key={docIdx}
                      onClick={() => handleClick(docIdx, pos)}
                      disabled={clickedPos !== null}
                      className="w-full text-left p-4 rounded-lg transition-all duration-200"
                      style={{
                        backgroundColor: isClicked
                          ? 'rgba(74,124,89,0.12)'
                          : isExplore
                            ? 'rgba(74,124,89,0.04)'
                            : 'white',
                        border: isClicked
                          ? '1px solid rgba(74,124,89,0.4)'
                          : isExplore
                            ? '1px dashed rgba(74,124,89,0.3)'
                            : '1px solid rgba(27,31,59,0.08)',
                        opacity: isNotClicked ? 0.45 : 1,
                        cursor: clickedPos !== null ? 'default' : 'pointer',
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <span className="font-mono font-bold shrink-0 mt-0.5"
                              style={{ fontSize: '12px', color: '#3D5A80' }}>
                          #{pos + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-sans font-semibold"
                                  style={{ fontSize: '15px', color: '#1B1F3B' }}>
                              {doc.title}
                            </span>
                            {isExplore && (
                              <span className="px-2 py-0.5 rounded-full font-sans font-semibold"
                                    style={{ fontSize: '10px', letterSpacing: '0.06em',
                                             backgroundColor: 'rgba(74,124,89,0.12)',
                                             color: '#4A7C59', border: '1px solid rgba(74,124,89,0.3)' }}>
                                EXPLORE
                              </span>
                            )}
                            {!isExplore && modelName !== 'Static LTR' && (
                              <span className="px-2 py-0.5 rounded-full font-sans font-semibold"
                                    style={{ fontSize: '10px', letterSpacing: '0.06em',
                                             backgroundColor: 'rgba(61,90,128,0.08)',
                                             color: '#3D5A80', border: '1px solid rgba(61,90,128,0.2)' }}>
                                EXPLOIT
                              </span>
                            )}
                            {isClicked && (
                              <span style={{ fontSize: '13px' }}>✓</span>
                            )}
                          </div>
                          <p className="font-sans mt-1"
                             style={{ fontSize: '13px', color: '#6B7084', lineHeight: 1.5 }}>
                            {doc.snippet}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 mt-4">
                {clickedPos === null && (
                  <button
                    onClick={handleBounce}
                    className="px-4 py-2 rounded font-sans font-medium transition-all duration-200"
                    style={{
                      fontSize: '13px',
                      color: 'rgba(196,69,54,0.8)',
                      border: '1px solid rgba(196,69,54,0.3)',
                    }}
                  >
                    ↩ Bounce (không tìm thấy gì phù hợp)
                  </button>
                )}
                {(clickedPos !== null || isBounced !== null) && (
                  <button
                    onClick={handleNextQuery}
                    className="px-5 py-2 rounded font-sans font-semibold transition-all duration-200"
                    style={{
                      fontSize: '14px',
                      backgroundColor: '#1B1F3B',
                      color: '#F2F1ED',
                    }}
                  >
                    Query tiếp theo →
                  </button>
                )}
              </div>
            </BentoCard>
          </div>

          {/* Stats panel (right) */}
          <div className="md:col-span-2 flex flex-col gap-4">
            {/* Bandit state */}
            <BentoCard variant="dark">
              <span className="font-sans font-medium uppercase block mb-4"
                    style={{ fontSize: '11px', letterSpacing: '0.08em', color: '#6B7084' }}>
                TRẠNG THÁI MODEL — {modelName}
              </span>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="font-mono font-bold" style={{ fontSize: '28px', color: '#F2F1ED' }}>
                    {totalQueries}
                  </div>
                  <div className="font-sans" style={{ fontSize: '12px', color: '#6B7084', marginTop: '2px' }}>
                    Queries
                  </div>
                </div>
                <div>
                  <div className="font-mono font-bold"
                       style={{ fontSize: '28px', color: rollingBounceRate !== null && rollingBounceRate < 0.4 ? '#4A7C59' : '#F2F1ED' }}>
                    {rollingBounceRate !== null ? `${(rollingBounceRate * 100).toFixed(0)}%` : '--'}
                  </div>
                  <div className="font-sans" style={{ fontSize: '12px', color: '#6B7084', marginTop: '2px' }}>
                    Bounce Rate (20q avg)
                  </div>
                </div>
                <div>
                  <div className="font-mono font-bold" style={{ fontSize: '28px', color: '#98C1D9' }}>
                    {ctrHistory.length > 0 ? `${(avgCtr * 100).toFixed(1)}%` : '--'}
                  </div>
                  <div className="font-sans" style={{ fontSize: '12px', color: '#6B7084', marginTop: '2px' }}>
                    Avg CTR
                  </div>
                </div>
                <div>
                  <div className="font-mono font-bold" style={{ fontSize: '28px', color: '#B4C8B1' }}>
                    {modelName === 'ε-Greedy' ? `${(currentEpsilon * 100).toFixed(1)}%` : modelName === 'LinUCB' ? 'UCB' : '—'}
                  </div>
                  <div className="font-sans" style={{ fontSize: '12px', color: '#6B7084', marginTop: '2px' }}>
                    {modelName === 'ε-Greedy' ? 'Epsilon (decay)' : modelName === 'LinUCB' ? 'Strategy' : 'No update'}
                  </div>
                </div>
              </div>

              {/* Bounce rate mini chart */}
              {chartPoints.length >= 3 && (
                <div className="mt-5">
                  <span className="font-sans" style={{ fontSize: '11px', color: '#6B7084' }}>
                    Bounce Rate (rolling) →
                  </span>
                  <svg width="100%" viewBox={`0 0 ${chartW} ${chartH + 10}`} className="mt-2">
                    {/* Grid */}
                    {[0, 0.5, 1].map(v => (
                      <line key={v}
                            x1={0} y1={(1 - v) * chartH}
                            x2={chartW} y2={(1 - v) * chartH}
                            stroke="rgba(242,241,237,0.08)" strokeDasharray="3 3" />
                    ))}
                    {/* Line */}
                    <polyline
                      fill="none"
                      stroke="#4A7C59"
                      strokeWidth="2"
                      points={chartPoints.map((v, i) =>
                        `${(i / (chartPoints.length - 1)) * chartW},${(1 - v) * chartH}`
                      ).join(' ')}
                    />
                    {/* Area fill */}
                    <polygon
                      fill="rgba(74,124,89,0.15)"
                      points={[
                        ...chartPoints.map((v, i) =>
                          `${(i / (chartPoints.length - 1)) * chartW},${(1 - v) * chartH}`),
                        `${chartW},${chartH}`, `0,${chartH}`
                      ].join(' ')}
                    />
                    {/* Labels */}
                    <text x={2} y={chartH - 2} style={{ fontSize: '9px', fill: 'rgba(242,241,237,0.4)', fontFamily: 'monospace' }}>
                      0%
                    </text>
                    <text x={2} y={10} style={{ fontSize: '9px', fill: 'rgba(242,241,237,0.4)', fontFamily: 'monospace' }}>
                      100%
                    </text>
                  </svg>
                </div>
              )}
            </BentoCard>

            {/* Instruction card */}
            <BentoCard variant="compact">
              <span className="font-sans font-medium uppercase block mb-3"
                    style={{ fontSize: '11px', letterSpacing: '0.08em', color: '#6B7084' }}>
                HƯỚNG DẪN
              </span>
              <ol className="space-y-2 font-sans" style={{ fontSize: '13px', color: '#1B1F3B', lineHeight: 1.6 }}>
                <li><strong>1.</strong> Chọn thuật toán (LinUCB, ε-Greedy, Static)</li>
                <li><strong>2.</strong> Click vào kết quả phù hợp, hoặc "Bounce"</li>
                <li><strong>3.</strong> Nhấn <em>"Query tiếp theo"</em> → xem ranking thay đổi</li>
                <li><strong>4.</strong> Sau ~20 queries, LinUCB sẽ xếp tốt hơn Static LTR</li>
              </ol>
              <div className="mt-4 flex gap-4">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(74,124,89,0.3)', border: '1px dashed #4A7C59' }} />
                  <span className="font-sans" style={{ fontSize: '11px', color: '#4A7C59' }}>Explore</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(61,90,128,0.12)', border: '1px solid rgba(61,90,128,0.3)' }} />
                  <span className="font-sans" style={{ fontSize: '11px', color: '#3D5A80' }}>Exploit</span>
                </div>
              </div>
            </BentoCard>
          </div>
        </div>
      </div>
    </section>
  );
}
