# Tech Spec — ContextualBandits-LTR

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| react | ^18.3.1 | UI framework |
| react-dom | ^18.3.1 | DOM renderer |
| three | ^0.160.0 | Hero fluid dynamics WebGL effect |
| @react-three/fiber | ^8.15.0 | React renderer for Three.js |
| @react-three/drei | ^9.92.0 | Helpers (OrthographicCamera) |
| gsap | ^3.12.5 | Animation engine + ScrollTrigger plugin |
| katex | ^0.16.9 | Math formula rendering |
| react-katex | ^3.0.1 | React component wrapper for KaTeX |
| @fontsource-variable/noto-sans | ^5.0.0 | Primary Vietnamese font |
| @fontsource/jetbrains-mono | ^5.0.0 | Monospace accent font |
| tailwindcss | ^3.4.1 | Utility-first CSS |
| postcss | ^8.4.0 | CSS processing |
| autoprefixer | ^10.4.0 | CSS vendor prefixes |
| typescript | ^5.3.0 | Type safety |
| @types/react | ^18.2.0 | React type definitions |
| @types/react-dom | ^18.2.0 | ReactDOM type definitions |
| @types/three | ^0.160.0 | Three.js type definitions |
| vite | ^5.0.0 | Build tool |
| @vitejs/plugin-react | ^4.2.0 | Vite React plugin |

No shadcn/ui components needed — this is a fully custom design with no standard UI patterns (forms, dialogs, tables). All components are bespoke.

---

## Component Inventory

### Layout

| Component | Source | Reuse | Notes |
|-----------|--------|-------|-------|
| Navigation | Custom | Once | Fixed nav, transparent → frosted glass on scroll. Mobile hamburger overlay. |
| MobileMenu | Custom | Once | Full-screen overlay, slide-down animation. |

### Sections

| Component | Source | Notes |
|-----------|--------|-------|
| HeroSection | Custom | Full-viewport, Three.js canvas + text overlay. |
| ProblemSection | Custom | 2-col bento: problem description + data badges + problem strip. |
| MethodSection | Custom | 2-col bento: method explanation + math formulas + E-E slider/chart. |
| ArchitectureSection | Custom | 3-col bento: component cards + ASCII diagram + data flow phases. |
| ResultsSection | Custom | 2-col bento: line chart + metrics table + CTR bar chart. |
| ReferencesSection | Custom | Numbered reference list + context footer. |
| FooterSection | Custom | Simple brand/tagline/links bar. |

### Shared Components

| Component | Source | Reuse | Notes |
|-----------|--------|-------|-------|
| BentoCard | Custom | 20+ instances | Reusable card with 6 variants (Standard, Compact, Wide, Full, Dark, Accent). Variant via prop. |
| SectionHeader | Custom | 5 times | Section number (large) + title. Shared pattern across all content sections. |
| DataBadge | Custom | 4+ times | Number + label vertical stack. Used in problem section and potentially elsewhere. |
| CodeBlock | Custom | Once | Dark-themed code display with syntax highlighting. Used for architecture diagram container. |
| MathFormula | Custom | 4+ times | Wrapper around react-katex for consistent display math rendering. |

### Reusable Animation Components

| Component | Source | Reuse | Notes |
|-----------|--------|-------|-------|
| ScrollReveal | Custom | 20+ instances | Wraps children with GSAP ScrollTrigger reveal (opacity + translateY). Props: delay, stagger, direction. |

---

## Animation Implementation

| Animation | Library | Implementation Approach | Complexity |
|-----------|---------|------------------------|------------|
| Three.js metaball fluid dynamics | Three.js + @react-three/fiber | Raw Three.js scene with custom ShaderMaterial (vertex + fragment shaders). 5 SphereGeometry meshes with Lissajous curve animation in rAF loop. Lifecycle managed via IntersectionObserver. | **High** 🔒 |
| Universal scroll reveal | GSAP ScrollTrigger | Reusable ScrollReveal component. `gsap.from()` with ScrollTrigger `start: "top 85%"`. Applies to all content sections. | Medium |
| Section number reveal | GSAP ScrollTrigger | Variant of ScrollReveal with translateX(-20px). | Low |
| Section title reveal | GSAP ScrollTrigger | Variant of ScrollReveal with shorter translateY(20px) and 0.1s delay. | Low |
| Data badge stagger | GSAP ScrollTrigger | `gsap.from()` with stagger 0.08s on badge children. | Low |
| Math formula stagger | GSAP ScrollTrigger | Staggered opacity fade on formula blocks. | Low |
| E-E slider chart bars | GSAP | `gsap.to()` on bar heights triggered by slider onChange. Duration 0.4s. Independent of ScrollTrigger. | Low |
| E-E chart initial grow | GSAP ScrollTrigger | Bars grow from height 0 on scroll into view. Stagger 0.1s. | Low |
| ASCII typewriter reveal | GSAP ScrollTrigger | Split diagram text into lines, staggered opacity fade (0.03s per line). ~80 lines total. | Medium |
| Data flow phase stagger | GSAP ScrollTrigger | Staggered translateX(-20px → 0) with 0.12s delay between phases. | Low |
| Line chart stroke draw | GSAP ScrollTrigger | SVG `stroke-dasharray`/`stroke-dashoffset` technique. 3 lines staggered 0.3s. 2s duration each. | **High** 🔒 |
| Table row stagger | GSAP ScrollTrigger | Staggered opacity fade, 0.08s between rows. | Low |
| CTR bar chart grow | GSAP ScrollTrigger | Bars animate height from 0, staggered 0.1s. Transform-origin bottom. | Low |
| Reference stagger | GSAP ScrollTrigger | Staggered opacity + translateY(15px), 0.1s between items. | Low |
| Navigation background transition | GSAP ScrollTrigger | `onEnter`/`onLeaveBack` callbacks toggle CSS classes. No tweening needed. | Low |
| Scroll indicator pulse | CSS @keyframes | Pure CSS infinite animation. No JS library needed. | Low |
| Scroll indicator fade out | CSS transition | `opacity` transition on scroll > 100px. Scroll listener with rAF throttle. | Low |
| Mobile menu slide | GSAP | `gsap.to()` translateY on overlay. Menu items staggered fade-in. | Low |
| Bento card hover lift | CSS transition | `translateY(-4px)` on hover. Pure CSS `:hover`. | Low |

---

## State & Logic

### Three.js ↔ React Bridge (Hero)

The Three.js scene must be fully decoupled from React's render cycle to avoid re-renders disrupting the WebGL context.

**Architecture**: Use `@react-three/fiber`'s `<Canvas>` with imperative animation inside a `useFrame` hook. All blob positions computed via refs (not state) to avoid React re-renders. Lissajous parameters stored in a static config array. IntersectionObserver mounted at the Canvas level controls `useFrame` execution via a boolean ref.

**Shader uniforms**: Updated imperatively each frame via `material.uniforms.uBlob{1-5}Center.value.set(x, y, z)`. No React state involved in the animation loop.

**Lifecycle**: IntersectionObserver (threshold 0.1) mounted on the canvas container. When not intersecting, `useFrame` returns early (skips all computation and rendering). When intersecting again, animation resumes seamlessly from current time position.

### Scroll-Triggered Animation Registration

Each section registers its own GSAP ScrollTrigger instances within a `useEffect`. Critical pattern: store trigger references and `kill()` all on unmount to prevent memory leaks. The ScrollReveal component encapsulates this pattern for reuse.

**No global animation manager** — each section is self-contained. This avoids coupling between sections and simplifies cleanup.

### Slider ↔ Chart Synchronization (Method Section)

Local React state `epsilon` (number, 0.0–1.0) drives the chart bar heights. On slider change, `gsap.to()` animates DOM refs directly (not React state) for 60fps performance. The slider value is the single source of truth; chart heights are derived imperatively.

**No shared state between sections** — epsilon is local to MethodSection.
