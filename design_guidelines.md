# AI Video Generator - Updated Design Guidelines

## Design Approach: Premium Creative SaaS

**Reference Inspiration:** Runway ML (cutting-edge AI tools), Canva (vibrant creative platform), Adobe Express (modern creative suite), Pitch (premium presentations)

**Philosophy:** Balance professional functionality with inspiring visual design. This is a premium creative tool that should feel innovative, exciting, and cutting-edge while maintaining usability.

---

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary):**
- Background Base: 240 10% 8% (rich dark)
- Background Elevated: 240 8% 12%
- Surface Glass: 240 8% 16% with 40% opacity + backdrop blur
- Border Subtle: 240 6% 20%
- Border Accent: 240 6% 30%
- Primary Gradient: from 270 91% 65% via 250 95% 63% to 240 100% 68% (purple-to-blue)
- Accent Gradient: from 280 85% 60% to 320 75% 58% (purple-to-pink)
- Success: 142 76% 36%
- Warning: 38 92% 50%
- Text Primary: 0 0% 98%
- Text Secondary: 240 5% 65%
- Text Muted: 240 5% 50%

**Light Mode:**
- Background: 0 0% 100%
- Surface: 240 20% 99%
- Surface Glass: 240 20% 98% with 60% opacity + backdrop blur
- Border: 240 15% 92%
- Primary Gradient: Same as dark (adjust opacity 90%)
- Text Primary: 240 10% 10%
- Text Secondary: 240 6% 40%

### B. Typography

**Fonts:** 
- Primary: Inter (UI, all text)
- Display: Inter (bold, tight tracking for headlines)
- Mono: JetBrains Mono (technical data)

**Scale:**
- Hero Display: text-5xl md:text-6xl font-bold tracking-tight
- Page Title: text-3xl font-bold
- Section Head: text-2xl font-semibold
- Card Title: text-lg font-semibold
- Body: text-base
- Small: text-sm
- Micro: text-xs

### C. Layout System

**Spacing:** Consistent use of 4, 6, 8, 12, 16, 24, 32 units
- Component padding: p-6, p-8
- Card padding: p-6 md:p-8
- Section spacing: space-y-12, space-y-16
- Generous whitespace: py-16 md:py-24 for sections

**Grid:**
- App shell: Sidebar (300px) + Main (flex-1) with 24px gap
- Content grids: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Max widths: max-w-7xl for content, max-w-3xl for forms

### D. Component Library

**Glass Morphism Components:**
- Panels: backdrop-blur-xl with bg-opacity-40, border border-white/10
- Cards: backdrop-blur-lg, subtle shadows (shadow-xl with colored tint)
- Modals: Full backdrop blur with dark overlay

**Buttons:**
- Primary: Gradient background (bg-gradient-to-r from-purple-600 to-blue-600), shadow-lg with purple/blue tint, font-semibold
- Secondary: Glass surface with border, hover glow effect
- Ghost: Transparent, hover shows glass surface
- Icon: Rounded-full with glass effect on hover

**Form Controls:**
- Inputs: Glass surface (bg-white/5), border border-white/10, focus ring with gradient glow, rounded-xl
- Textareas: Same as inputs, min-h-40 for prompts
- Selects: Glass dropdown with subtle shadow, max-h-72 scrollable
- Sliders: Gradient track, glass thumb with shadow

**Navigation:**
- Top bar: Glass effect, backdrop-blur-xl, sticky with subtle shadow on scroll
- Sidebar: Gradient background overlay, glass nav items with hover glow, active item has gradient text + gradient border-l-4

**Video Editor Components:**
- Timeline: Horizontal glass panel, scene cards with gradient borders on hover
- Scene Cards: 180px width, rounded-2xl, gradient border (1px), thumbnail + gradient overlay, duration badge with glass effect
- Preview Panel: Centered canvas with gradient border glow, aspect ratio badges as glass pills
- Control Panels: Collapsible glass sections with gradient accent lines

**Special Components:**
- Avatar Grid: 3-column grid, glass cards with gradient borders, hover scale (1.05) + glow
- Aspect Ratio Selector: Icon buttons in glass container, selected has gradient background
- Tone/Style Chips: Glass pills with gradient borders, selected shows gradient fill
- Progress Bars: h-2, gradient fill, glass container, rounded-full
- Status Badges: Glass pill with status-color gradient border

### E. Visual Effects

**Gradients:**
- Hero backgrounds: Radial gradients (purple/blue) with noise texture overlay
- Card accents: Subtle gradient borders (1px solid with gradient)
- Button hovers: Gradient overlay brightens on hover
- Section dividers: Gradient lines (h-px with gradient)

**Glassmorphism:**
- All panels use backdrop-blur (md/lg/xl based on hierarchy)
- Layered glass: Foreground elements more opaque than background
- Borders: rgba(255, 255, 255, 0.1) for subtle definition

**Shadows:**
- Cards: shadow-xl with subtle purple/blue tint
- Buttons: shadow-lg with matching gradient color
- Dropdowns/Modals: shadow-2xl with colored glow
- Hover states: Increase shadow intensity + add glow

**Animations (Tasteful):**
- Page transitions: Fade + slight y-translation (300ms)
- Card hovers: Scale 1.02 + glow increase (200ms)
- Button clicks: Scale 0.98 (100ms)
- Progress: Smooth gradient animation
- Scene drag: Opacity 0.7 + scale 1.05

### F. Page Layouts

**Dashboard/Home:**
- Hero section: Gradient background with noise, centered content, primary CTA with gradient button
- Recent Projects: 3-column grid of glass cards with gradient borders
- Quick Actions: Glass panel with gradient icon buttons

**Create Page:**
- Sticky header: Glass bar with page title + Generate CTA (gradient button)
- Tabs: Glass tab bar, active tab has gradient underline (h-1)
- Prompt section: Large glass textarea with character count, gradient focus ring
- Controls grid: 2-column on desktop, glass cards for each control group
- Preview: Collapsible glass panel, gradient border, shows scene thumbnails in grid

**Editor:**
- Top toolbar: Glass, playback controls (glass buttons), aspect ratio toggle, gradient export button
- Three-panel: Scene list (left glass panel) | Preview (center with gradient border glow) | Properties (right glass panel)
- Timeline: Bottom glass panel, scenes as cards with gradient accents, playhead with gradient

**Gallery/Library:**
- Masonry grid: Videos/templates as cards, glass overlay on hover with gradient play button
- Filters: Glass sidebar with gradient accent on selected filters

### G. Imagery Strategy

**Hero Image:** Yes - Create page features a vibrant gradient hero banner (not photo) showing abstract flowing shapes suggesting video/creativity. Gradient mesh background with floating UI elements preview.

**Images:**
1. **Hero Banner (Create Page):** Full-width gradient background (purple-blue radial gradient) with animated mesh/blob shapes, overlay glass UI preview mockup showing video generation in progress
2. **Avatar Selector:** Custom illustrated avatar icons with gradient accents (not photos) - diverse, modern style icons
3. **Empty States:** Minimalist gradient illustrations showing upload cloud, magic wand, video icon - all with gradient color schemes
4. **Template Previews:** Video thumbnails with gradient overlays showing play button on hover
5. **Feature Callouts:** Gradient icon backgrounds (circles/rounded squares) with white icon glyphs

---

## Accessibility

- Maintain WCAG AA contrast despite gradients (test gradient endpoints)
- Glass elements have sufficient opacity for text readability
- Focus indicators: Gradient ring (2px) around interactive elements
- Keyboard nav: Visual gradient highlight on focus
- Motion: Respect prefers-reduced-motion (disable scale/transitions)
- Screen reader labels for all icon buttons and decorative gradients