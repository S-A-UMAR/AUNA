# AUNA Digital Agency Developer Guide

A premium, futuristic, developer-focused agency website built using modern HTML5, CSS3, and JavaScript.

## Codebase Structure
- `index.html` — Application layout shell, navigation, views, modal drawer, and persistent terminal widget.
- `assets/css/style.css` — Core style design tokens, layout, scroll-driven reveals, and interactive glows.
- `assets/js/canvas3d.js` — Interactive 3D wireframe canvas logo and constellation particle simulation.
- `assets/js/app.js` — Single Page App router, budget estimator, portfolio viewer, and CLI terminal controller.

## Development & Running
To run the project locally, start a static file server in the project root:

```bash
# Python 3
python3 -m http-server 8000

# Node.js (http-server)
npx http-server -p 8000
```

Open your browser at `http://localhost:8000`.

## Architecture & Conventions

### Styling Rules
- **Color Scheme**: Dark mode by default (`color-scheme: dark`). High contrast accents use `#B7F36B` (Neon Green).
- **Typography**: Space Grotesk for headings, Inter for body, and Space Mono for code/terminal components.
- **Cascading & Specificity**: Leverages CSS cascade layers (`@layer`) to declare reset, base, layout, components, views, terminal, and utility priority. Avoid BEM conventions; use native nesting and scoping where possible.
- **Layouts**: Mobile-first grid systems. Use logical properties (`margin-inline-start`, etc.) where orientation-flipping might be necessary.
- **Interactivity**: Touch targets must be at least 24x24px, preferably 44px for navigation. Use `:focus-visible` for keyboard focus rings.
- **Animations**: Prioritize compositor-thread operations (`opacity`, `transform`, `translate`). Include `@media (prefers-reduced-motion: reduce)` fallbacks.

### Router & State Management
- Route changes are hash-based (`#home`, `#services`, etc.).
- The router in `app.js` intercepts hash modifications, updates the active viewport section via HTML `hidden` properties, and adjusts the active state of navigation links.
- The 3D canvas animation loop in `canvas3d.js` is automatically paused/destroyed when navigating away from the Home view to conserve client resources.

### Interactive Components
- **CLI Terminal**: Interactive input console widget at the bottom of the screen. Supports command parsing (`help`, `clear`, `about`, `services`, `portfolio`, `contact`, `neofetch`, `matrix`).
- **Cost Estimator**: Form widget calculating pricing on checkbox selections and input range sliders. Pre-fills the contact project brief message.
