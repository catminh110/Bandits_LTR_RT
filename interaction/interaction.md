# Global Interactions & Behaviors

## Philosophy

Tất cả animations trên trang tuân theo nguyên tắc: **chậm rãi, có ý đồ, không gây phân tâm**. Không có animation looping nào trong content sections — tất cả là scroll-triggered one-shot reveals. Cảm giác tổng thể giống như lật một tạp chí cao cấp: mỗi trang mới hiện ra đầy đủ khi bạn đến.

---

## Animation System

### Reveal Pattern (Universal)

Áp dụng cho tất cả content elements trong các sections từ "Vấn đề Nghiên cứu" đến "Tài liệu Tham khảo".

**Initial state**: `opacity: 0`, `translateY(30px)`
**Trigger**: Element top edge cách viewport bottom 15% ( ScrollTrigger `start: "top 85%"` )
**Animation**:
- `opacity`: 0 → 1
- `translateY`: 30px → 0
- `duration`: 0.8s
- `easing`: `power2.out`

**Stagger giữa siblings**: 0.12s

**Implementation**:
```typescript
gsap.from(elements, {
    opacity: 0,
    y: 30,
    duration: 0.8,
    ease: "power2.out",
    stagger: 0.12,
    scrollTrigger: {
        trigger: containerElement,
        start: "top 85%",
        toggleActions: "play none none none",
    },
});
```

**Lưu ý**: `toggleActions: "play none none none"` đảm bảo animation chỉ chạy một lần, không reverse khi scroll lên.

### Section Number Reveal

Mỗi section có số thứ tự lớn ("01", "02", etc.) xuất hiện từ trái sang.

**Initial state**: `opacity: 0`, `translateX(-20px)`
**Trigger**: Same as universal reveal
**Animation**:
- `opacity`: 0 → 1
- `translateX`: -20px → 0
- `duration`: 1.0s
- `easing`: `power2.out`

### Section Title Reveal

Tiêu đề section xuất hiện từ dưới lên.

**Initial state**: `opacity: 0`, `translateY(20px)`
**Trigger**: Same as universal reveal
**Animation**:
- `opacity`: 0 → 1
- `translateY`: 20px → 0
- `duration`: 0.8s
- `delay`: 0.1s (sau section number)
- `easing`: `power2.out`

---

## Hero Section Interactions

### Three.js Metaball Animation

**Type**: Continuous procedural animation (không phải scroll-driven)

**Behavior**:
- 5 metaballs di chuyển theo Lissajous curves với tốc độ rất chậm (full cycle ~30s)
- Các blob merge và tách nhau tự nhiên qua smooth minimum blending
- Hiệu ứng breathing-like, organic

**Lifecycle**:
1. Khởi tạo khi hero section visible trong viewport (IntersectionObserver)
2. `requestAnimationFrame` loop chạy liên tục khi visible
3. Dừng loop khi hero rởi khỏi viewport (cách 200px)
4. Resume khi scroll back to hero

**Performance**:
- Pause via `cancelAnimationFrame` khi invisible
- Renderer không cần resize liên tục — chỉ xử lý resize event

### Scroll Indicator Pulse

**Type**: CSS animation, infinite loop

**Animation**:
- Vòng tròn indicator: `scale(1.0) → scale(1.3) → scale(1.0)`
- `opacity: 0.4 → 0.8 → 0.4`
- `duration`: 2s
- `easing`: `ease-in-out` (CSS sine)
- `iteration-count`: infinite

**Fade out on scroll**:
- Trigger: scroll position > 100px
- `opacity`: current → 0
- `transition`: 0.3s ease
- Không reverse (chỉ fade out một chiều)

### Navigation Background Transition

**Trigger**: Scroll position crosses hero bottom boundary

**Behavior**:
- Khi trong hero: `background: transparent`, text color `#F2F1ED`
- Khi scroll qua hero: `background: rgba(242, 241, 237, 0.95)`, `backdrop-filter: blur(12px)`, text color `#1B1F3B`
- `transition`: all 0.4s ease

**Implementation**: ScrollTrigger với trigger = hero section bottom
```typescript
ScrollTrigger.create({
    trigger: heroSection,
    start: "bottom top",
    onEnter: () => setNavLight(),
    onLeaveBack: () => setNavDark(),
});
```

---

## Vấn đề Section Interactions

### Data Badge Stagger

Các data badges trong right card xuất hiện lần lượt.

**Trigger**: Right card scroll into view
**Animation**:
- Mỗi badge: `opacity: 0 → 1`, `translateY(15px → 0)`
- `duration`: 0.6s
- `stagger`: 0.08s
- `easing`: `power2.out`

### Problem Visualization Strip

**Trigger**: Strip scroll into view
**Animation**: Simple fade in, `duration`: 0.8s, `delay`: 0.5s (sau cards)

---

## Phương pháp Section Interactions

### Math Formula Stagger

Các công thức toán học trong dark card xuất hiện lần lượt.

**Trigger**: Right (dark) card scroll into view
**Animation**:
- Mỗi formula block: `opacity: 0 → 1`
- `duration`: 0.6s
- `stagger`: 0.06s
- `easing`: `power2.out`

### Exploration-Exploitation Slider

**Type**: Interactive user control

**Behavior**:
- Range slider: min=0.0, max=1.0, step=0.05, default=0.15
- Khi user kéo slider, giá trị ε cập nhật real-time
- Chart bars animate height theo công thức:
  - Left bar (CTR) height ∝ `(1 - ε) × 0.75 + ε × 0.25` (normalized to 200px max)
  - Right bar (Exploration) height ∝ `ε` (normalized to 200px max)

**Bar Animation**:
- `duration`: 0.4s
- `easing`: `power2.out`
- Chỉ animate height, không có transitions khác

**Implementation**:
```typescript
const updateChart = (epsilon: number) => {
    const ctrHeight = ((1 - epsilon) * 0.75 + epsilon * 0.25) * 200;
    const exploreHeight = epsilon * 200;
    
    gsap.to(ctrBar, { height: ctrHeight, duration: 0.4, ease: "power2.out" });
    gsap.to(exploreBar, { height: exploreHeight, duration: 0.4, ease: "power2.out" });
};
```

**Chart Initial Animation** (scroll-triggered):
- Cả hai bars grow từ `height: 0` lên giá trị default (ε=0.15)
- `duration`: 0.6s
- `stagger`: 0.1s
- `easing`: `power2.out`

---

## Kiến trúc Section Interactions

### Component Card Stagger

3 component cards xuất hiện lần lượt.

**Trigger**: Section scroll into view
**Animation**:
- Mỗi card: `opacity: 0 → 1`, `translateY(30px → 0)`
- `duration`: 0.8s
- `stagger`: 0.15s
- `easing`: `power2.out`

### ASCII Architecture Typewriter

ASCII diagram trong dark card xuất hiện dần dần từng dòng.

**Trigger**: Architecture card scroll into view
**Animation**:
- Mỗi dòng của `<pre>` tag: `opacity: 0 → 1`
- `duration`: 0.3s mỗi dòng
- `stagger`: 0.03s (30ms per line)
- `easing`: `none` (linear)
- Tổng thờigian: ~3s cho toàn bộ diagram (~80 dòng)

**Implementation**: Split text thành lines, apply staggered opacity animation.

### Data Flow Phase Stagger

3 phase items xuất hiện lần lượt từ trái sang.

**Trigger**: Data flow section scroll into view
**Animation**:
- Mỗi phase: `opacity: 0 → 1`, `translateX(-20px → 0)`
- `duration`: 0.6s
- `stagger`: 0.12s
- `easing`: `power2.out`

---

## Kết quả Section Interactions

### Line Chart Stroke Draw

3 data series lines vẽ từ trái sang phải.

**Trigger**: Chart card scroll into view
**Animation**:
- Sử dụng `stroke-dasharray` / `stroke-dashoffset` technique
- Mỗi line: `stroke-dashoffset` từ full length → 0
- `duration`: 2.0s
- `easing`: `power2.out`
- `stagger`: 0.3s giữa các lines (Static first, ε-Greedy second, LinUCB third)

**Implementation**:
```typescript
lines.forEach((line, i) => {
    const length = line.getTotalLength();
    line.style.strokeDasharray = `${length}`;
    line.style.strokeDashoffset = `${length}`;
    
    gsap.to(line, {
        strokeDashoffset: 0,
        duration: 2.0,
        delay: i * 0.3,
        ease: "power2.out",
        scrollTrigger: {
            trigger: chartContainer,
            start: "top 85%",
            toggleActions: "play none none none",
        },
    });
});
```

### Table Row Stagger

Các hàng trong metrics table xuất hiện lần lượt.

**Trigger**: Table scroll into view
**Animation**:
- Mỗi row: `opacity: 0 → 1`
- `duration`: 0.5s
- `stagger`: 0.08s
- `easing`: `power2.out`

### CTR Bar Chart Grow

5 grouped bar pairs xuất hiện từ dưới lên.

**Trigger**: Bar chart card scroll into view
**Animation**:
- Mỗi bar: `height: 0 → targetHeight`
- `duration`: 0.6s
- `stagger`: 0.1s (theo thứ tự vị trí 1→5, mỗi vị trí Static trước LinUCB sau)
- `easing`: `power2.out`
- `transform-origin`: bottom (grow từ baseline)

---

## Tài liệu Section Interactions

### Reference Stagger

8 references xuất hiện lần lượt.

**Trigger**: References list scroll into view
**Animation**:
- Mỗi reference: `opacity: 0 → 1`, `translateY(15px → 0)`
- `duration`: 0.6s
- `stagger`: 0.1s
- `easing`: `power2.out`

---

## Hover States

### Navigation Links

**Default**: `opacity: 0.6` (inactive), `opacity: 1.0` (active with underline)
**Hover**: `opacity: 0.6 → 1.0`, `transition: 0.2s ease`
**Active indicator**: 1px underline solid, color matching text

### Bento Cards

**Hover**: `translateY(0) → translateY(-4px)`, `transition: 0.3s ease`
**Note**: Không có box-shadow hay border change — chỉ có subtle lift

### Text Links

**Hover**: `opacity: 0.6 → 1.0`, `transition: 0.2s ease`

---

## Mobile Interactions

### Hamburger Menu

**Trigger**: Tap hamburger icon (3 lines)
**Animation**:
- Overlay menu slide down từ top: `translateY(-100%) → translateY(0)`
- `duration`: 0.4s
- `easing`: `power2.out`
- Background: `#0A1628` full viewport

**Close**: Tap close icon hoặc tap menu item
- `translateY(0) → translateY(-100%)`
- `duration`: 0.3s
- `easing`: `power2.in`

**Menu Items**:
- Font: 24px, weight 300
- Stagger: 0.08s khi mở
- Each item: `opacity: 0 → 1`, `translateY(20px → 0)`

### Touch Scroll

Native scroll behavior. Không có custom scroll hijacking hay momentum scrolling modifications.

---

## Cleanup Requirements

Mỗi GSAP ScrollTrigger phải được cleanup khi component unmount:

```typescript
useEffect(() => {
    const triggers: ScrollTrigger[] = [];
    
    // Create animations...
    triggers.push(ScrollTrigger.create({ ... }));
    
    return () => {
        triggers.forEach(t => t.kill());
    };
}, []);
```

Three.js renderer phải được dispose khi hero unmount:
```typescript
useEffect(() => {
    // Setup renderer...
    return () => {
        renderer.dispose();
        geometry.dispose();
        materials.forEach(m => m.dispose());
    };
}, []);
```
