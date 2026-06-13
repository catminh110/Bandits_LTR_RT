# Contextual-Bandits-LTR

**Tích hợp Contextual Bandits vào Learning to Rank (LTR) nhằm Cải thiện Cá nhân hóa Kết quả Tìm kiếm Thời gian Thực**

> Đề tài 7 — Nghiên cứu giao thoa giữa Information Retrieval và Reinforcement Learning

![LinUCB vs Static LTR — Bounce Rate](notebook/results/A1_bounce_rate_synthetic.png)

---

## 📋 Tóm tắt

| Vấn đề | Phương pháp | Kết quả |
|--------|------------|---------|
| Mô hình xếp hạng tĩnh (LambdaMART, SVM-Rank) học trên offline logs → phản ứng chậm với intent thay đổi của người dùng | Chuyển bài toán xếp hạng → **Contextual Bandits** (Exploration vs Exploitation). LinUCB + ε-Greedy | LinUCB giảm **Bounce Rate 12%** so với Static LTR, đồng thời tăng CTR trung bình |

---

## 🏗️ Cấu trúc Project

```
contextual-bandits-ltr/
├── app/                          # Web App (React + TypeScript + Vite)
│   ├── src/
│   │   ├── sections/             # 8 sections của trang
│   │   │   ├── HeroSection.tsx         # Three.js metaball fluid animation
│   │   │   ├── ProblemSection.tsx       # Vấn đề nghiên cứu
│   │   │   ├── MethodSection.tsx        # Phương pháp + KaTeX formulas + ε slider
│   │   │   ├── ArchitectureSection.tsx  # Kiến trúc hệ thống + ASCII diagram
│   │   │   ├── SimulationSection.tsx    # 🎮 Interactive Bandit Demo (chạy trong browser)
│   │   │   ├── ResultsSection.tsx       # Kết quả mô phỏng + charts
│   │   │   ├── ReferencesSection.tsx    # Tài liệu tham khảo
│   │   │   └── FooterSection.tsx
│   │   ├── components/
│   │   │   ├── Metaballs.tsx      # WebGL shader (GLSL) — hero animation
│   │   │   ├── Navigation.tsx     # Fixed nav, transparent → frosted glass
│   │   │   ├── BentoCard.tsx      # 6 variants: standard/compact/wide/full/dark/accent
│   │   │   ├── SectionHeader.tsx  # "01 / Tiêu đề" pattern
│   │   │   └── DataBadge.tsx      # Stat number + label
│   │   └── pages/Home.tsx         # Root page — assembles all sections
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
│
├── notebook/                     # Jupyter Notebook (Python)
│   ├── linucb_ltr_demo.ipynb     # Full experiment: LinUCB, ε-Greedy, Static LTR
│   ├── requirements.txt          # numpy, matplotlib, pandas
│   └── results/                  # Output plots + metrics CSV
│       ├── A1_bounce_rate_synthetic.png
│       ├── A2_A3_regret_ctr.png
│       ├── B1_B2_bounce_comparison.png
│       └── metrics_summary.csv
│
├── interaction/                  # Interaction & animation spec (Vietnamese)
│   └── interaction.md
├── tech-spec.md                  # Technical specification
└── README.md
```

---

## 🚀 Quick Start

### Web App

```bash
cd app
npm install
npm run dev
# → http://localhost:3000
```

**Yêu cầu:** Node.js ≥ 18

### Jupyter Notebook

```bash
cd notebook
pip install -r requirements.txt
jupyter notebook linucb_ltr_demo.ipynb
# hoặc mở trực tiếp trong VS Code
```

**Yêu cầu:** Python ≥ 3.10

---

## 🔬 Nội dung Nghiên cứu

### Vấn đề

Đa số hệ thống tìm kiếm sử dụng mô hình xếp hạng tĩnh (batch-trained). Kết quả:
- 73% hệ thống dùng mô hình offline
- Bounce rate tăng 38% khi kết quả không phản ánh intent ngữ cảnh
- Độ trễ cập nhật model: ~2.4 giây trong production pipeline

### Phương pháp

Chuyển đổi bài toán xếp hạng thành **Contextual Multi-Armed Bandits (CMAB)**:

- **Exploitation**: Dùng mô hình LTR hiện tại (LambdaMART) để gợi ý top-k kết quả
- **Exploration**: Thỉnh thoảng trộn kết quả mới (UCB hoặc ε-Greedy) để thu thập click feedback

Thuật toán chính — **LinUCB** (Li et al., 2010):

```
UCB Score: s_{t,a} = x_t^T · θ̂_a + α · √(x_t^T · A_a^{-1} · x_t)
                     |-- exploit --|   |------- explore bonus ------|

Update:  A_a ← A_a + x_t · x_t^T
         b_a ← b_a + r_t · x_t
         θ̂_a ← A_a^{-1} · b_a
```

### Kiến trúc hệ thống

```
User Query → Request Processor → [Base Ranker + Bandit Controller + User Profile]
           → Ranking Merger → Top-k Results → User Interaction
           → Click/Bounce Feedback → Real-time Model Updater → Loop
```

### Kết quả

| Dataset | Model | Bounce Rate | Δ vs Static | Avg CTR |
|---------|-------|-------------|-------------|---------|
| Synthetic | Static LTR | 16.4% | — | 0.2948 |
| Synthetic | ε-Greedy | 23.2% | +41.5% | 0.2524 |
| **Synthetic** | **LinUCB** | **14.4%** | **-12.2%** | **0.3064** |
| MSLR-style | Static LTR | 5.2% | — | 0.3596 |
| MSLR-style | ε-Greedy | 5.8% | +11.5% | 0.4100 |
| **MSLR-style** | **LinUCB** | **4.6%** | **-11.5%** | **0.4428** |

---

## 🎮 Interactive Demo (Web App)

Section **"05 — Thử nghiệm Tương tác"** cho phép:

1. **Chọn thuật toán**: LinUCB / ε-Greedy / Static LTR
2. **Click vào kết quả** phù hợp → model cập nhật `A_a`, `b_a` real-time
3. **Hoặc "Bounce"** → reward = 0 cho tất cả documents
4. **Xem chart cập nhật live** — Bounce Rate giảm dần khi model học

Kết quả được tag `EXPLORE` (xanh lá) hoặc `EXPLOIT` (xanh dương) để minh họa cơ chế exploration-exploitation.

---

## 📚 Tech Stack

### Web App
| Library | Version | Purpose |
|---------|---------|---------|
| React | 19.x | UI framework |
| TypeScript | 5.9 | Type safety |
| Vite | 7.x | Build tool |
| Three.js + @react-three/fiber | 0.184 | Hero metaball WebGL animation |
| GSAP + ScrollTrigger | 3.15 | Scroll-driven animations |
| KaTeX + react-katex | 0.17 | Math formula rendering |
| Tailwind CSS | 3.4 | Utility-first CSS |
| Noto Sans Variable | — | Vietnamese font |
| JetBrains Mono | — | Monospace accent font |

### Notebook
| Library | Purpose |
|---------|---------|
| NumPy | Linear algebra, matrix operations |
| Matplotlib | Plotting (bounce rate, regret, CTR charts) |
| Pandas | Metrics summary table + CSV export |

---

## 📄 Tài liệu Tham khảo

1. C. J. C. Burges, "From RankNet to LambdaRank to LambdaMART: An Overview," Microsoft Research, 2010.
2. T. Joachims, "Optimizing Search Engines Using Clickthrough Data," ACM SIGKDD, 2002.
3. **L. Li et al., "A Contextual-Bandit Approach to Personalized News Article Recommendation," WWW, 2010.** ← LinUCB
4. O. Chapelle and L. Li, "An Empirical Evaluation of Thompson Sampling," NeurIPS, 2011.
5. O. Chapelle et al., "Large-Scale Validation and Analysis of Interleaved Search Evaluation," ACM TOIS, 2012.
6. A. Agarwal et al., "Taming the Monster: A Fast and Simple Algorithm for Contextual Bandits," ICML, 2014.

---

## 📝 License

Academic research project. For educational purposes only.
