---
name: Obsidian Infrastructure
colors:
  surface: '#131316'
  surface-dim: '#131316'
  surface-bright: '#3a393b'
  surface-container-lowest: '#0e0e10'
  surface-container-low: '#1c1b1e'
  surface-container: '#201f22'
  surface-container-high: '#2a2a2c'
  surface-container-highest: '#353437'
  on-surface: '#e5e1e5'
  on-surface-variant: '#c3c6d7'
  inverse-surface: '#e5e1e5'
  inverse-on-surface: '#313033'
  outline: '#8d90a0'
  outline-variant: '#434655'
  surface-tint: '#b4c5ff'
  primary: '#b4c5ff'
  on-primary: '#002a78'
  primary-container: '#2563eb'
  on-primary-container: '#eeefff'
  inverse-primary: '#0053db'
  secondary: '#a4c9ff'
  on-secondary: '#00315d'
  secondary-container: '#0267b8'
  on-secondary-container: '#d6e5ff'
  tertiary: '#ffb596'
  on-tertiary: '#581e00'
  tertiary-container: '#bc4800'
  on-tertiary-container: '#ffede6'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#d4e3ff'
  secondary-fixed-dim: '#a4c9ff'
  on-secondary-fixed: '#001c39'
  on-secondary-fixed-variant: '#004883'
  tertiary-fixed: '#ffdbcd'
  tertiary-fixed-dim: '#ffb596'
  on-tertiary-fixed: '#360f00'
  on-tertiary-fixed-variant: '#7d2d00'
  background: '#131316'
  on-background: '#e5e1e5'
  surface-variant: '#353437'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '600'
    lineHeight: '1.1'
    letterSpacing: -0.04em
  h1:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.03em
  h2:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '500'
    lineHeight: '1.3'
    letterSpacing: -0.02em
  body-base:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.6'
    letterSpacing: -0.01em
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: '1.5'
    letterSpacing: -0.01em
  mono-label:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1'
    letterSpacing: 0.02em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 48px
  container-max: 1440px
  gutter: 24px
---

## Brand & Style

The design system is engineered for high-performance AI infrastructure, targeting developers and systems engineers who demand technical precision and visual density. The brand personality is "Technical Elegance"—a fusion of high-end consumer hardware aesthetics and industrial-grade software reliability.

The design style is **Advanced Glassmorphism**. It leverages deep atmospheric blurs and physical layering to create a sense of infinite depth. By combining the hyper-functional utility of Raycast, the structural rigor of Vercel, and the polished finesse of Linear, this design system establishes an environment that feels both futuristic and fundamentally stable. The emotional response is one of absolute control and high-confidence engineering.

## Colors

The palette is strictly anchored in a pure `#020203` black to ensure maximum contrast and "infinite" depth for glass layers. 

- **Primary Blue (#2563EB):** Reserved for high-confidence indicators, active states, and successful deployment metrics. It should often be accompanied by a subtle outer glow to simulate "active" hardware LEDs.
- **Glass Surfaces:** Constructed using semi-transparent white overlays (typically 2% to 6% opacity) to provide a tactile "frosted" look without muddying the background.
- **Borders:** A consistent 1px stroke using 10% white (rgba 255, 255, 255, 0.1) creates the "shimmer" effect at the edge of containers, essential for defining boundaries in a dark environment.

## Typography

This design system utilizes **Inter** exclusively to maintain a utilitarian, "pro-tool" aesthetic. The core typographic character is defined by **tight tracking** (negative letter spacing) to create a compact, high-density look associated with modern developer tools.

Large headlines use a semibold weight with aggressive negative tracking (-0.04em) to feel architectural and solid. Body text is kept at a functional 14px or 13px to allow for high information density on complex dashboards. All labels and metadata should use a slightly wider tracking or uppercase treatment to differentiate them from interactive body content.

## Layout & Spacing

The layout philosophy follows a **fixed-fluid hybrid grid**. Main application shells and sidebars are fixed to specific widths (e.g., 240px sidebars) to emulate desktop-class software like Raycast, while the primary content area uses a fluid 12-column grid.

Spacing follows a strict 4px base unit. To maintain the "high-end" feel, use generous internal padding (24px+) within glass cards to let data breathe, while keeping gutters between cards tighter (16px) to maintain a cohesive "dashboard" structure.

## Elevation & Depth

Elevation in this design system is not achieved through traditional shadows, but through **cumulative translucency and backdrop blurs**.

- **Base Layer:** Pure `#020203` background.
- **Surface Layer (Level 1):** 4% white fill, 24px backdrop blur, 1px white (10%) border.
- **Floating Layer (Level 2/Modals):** 8% white fill, 40px backdrop blur, 1px white (20%) border. This level receives a subtle 0 20px 40px rgba(0,0,0,0.5) shadow to separate it from the Surface Layer.
- **Accents:** Active elements use the Primary Blue as a glow source, utilizing a soft `box-shadow` (e.g., `0 0 15px rgba(37, 99, 235, 0.3)`) to suggest a light-emitting component.

## Shapes

The shape language is disciplined and geometric. A **Soft (0.25rem/4px)** base roundedness is used for buttons and inputs to maintain a technical, "precision-cut" appearance. Larger containers and cards use a **rounded-lg (8px)** corner radius. Avoid pill-shapes except for status indicators (chips) to prevent the UI from looking too consumer-oriented or "bubbly."

## Components

- **Buttons:** Primary buttons use the #2563EB background with white text and a subtle top-inner-border (white 20%) to simulate a beveled edge. Secondary buttons are "Ghost Glass"—no fill, just the 1px 10% white border and a hover state that increases fill opacity to 8%.
- **Cards:** The hallmark of the design system. Must feature `backdrop-filter: blur(24px)` and a subtle linear gradient fill from `rgba(255,255,255,0.05)` at the top to `rgba(255,255,255,0.01)` at the bottom.
- **Input Fields:** Darker than the surface layers (2% white fill) with a 1px border. On focus, the border transitions to #2563EB with a 2px blue outer glow.
- **Status Chips:** Use a "dot" system. A 6px glowing circle of color next to the label. High confidence metrics use the #2563EB blue glow.
- **Command Menu (Palettes):** Deep 40px blur, centered, with a 1px border. Selection states use a 6% white highlight with a sharp 2px blue "active" rail on the left edge.
- **Data Visualizations:** Lines and areas should use gradients of the Primary Blue, transitioning into transparency. Grid lines in charts should be kept at 5% white opacity to remain nearly invisible but functional.