# AI Video Generator - Design Guidelines

## Design Approach: Modern SaaS Application

**Reference Inspiration:** Linear (clean professional UI), Vercel (modern minimalism), Figma (intuitive complex tools)

**Philosophy:** Prioritize workflow efficiency and clarity over visual spectacle. This is a professional creative tool requiring precision, not a marketing-heavy platform.

---

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary):**
- Background: 220 13% 9% (deep navy-gray)
- Surface: 220 13% 13% (elevated panels)
- Border: 220 9% 24% (subtle division)
- Primary: 262 83% 58% (vibrant purple for CTAs)
- Primary Hover: 262 83% 64%
- Text Primary: 0 0% 98%
- Text Secondary: 220 9% 65%
- Success: 142 71% 45%
- Warning: 38 92% 50%

**Light Mode:**
- Background: 0 0% 100%
- Surface: 0 0% 98%
- Border: 220 13% 91%
- Primary: 262 83% 58%
- Text Primary: 220 13% 9%
- Text Secondary: 220 9% 46%

### B. Typography

**Font Families:**
- Primary: Inter (UI, controls, body)
- Monospace: JetBrains Mono (technical values, timestamps)

**Type Scale:**
- Hero/Page Title: text-3xl font-bold (30px)
- Section Heading: text-xl font-semibold (20px)
- Card Title: text-base font-medium (16px)
- Body: text-sm (14px)
- Caption/Meta: text-xs (12px)

### C. Layout System

**Spacing Primitives:** Use 2, 3, 4, 6, 8, 12, 16, 24 units consistently
- Component padding: p-4, p-6
- Section spacing: space-y-6, space-y-8
- Card gaps: gap-4, gap-6
- Page margins: p-8, p-12

**Grid Structure:**
- Main layout: Sidebar (280px fixed) + Content (flex-1)
- Create page: Two-column when wide (settings left, preview right)
- Responsive: Stack to single column below 1024px

### D. Component Library

**Navigation:**
- Top app bar: 64px height, logo left, user menu right
- Sidebar: Vertical navigation with icons + labels, active state with primary color accent

**Forms & Controls:**
- Input fields: Rounded corners (rounded-lg), consistent height (h-10), focus ring in primary color
- Textarea: min-h-32 for prompts, monospace for content mode
- Buttons: Primary (filled purple), Secondary (outline), Ghost (hover only)
- Dropdowns: Dark surface bg, border, max-h-60 scrollable
- Tabs: Underline style with primary color indicator

**Video Editor Components:**
- Timeline: Horizontal scrollable track with scene cards
- Scene cards: 160px width, thumbnail preview, duration badge, drag handles
- Preview panel: 16:9 default container with aspect ratio toggle
- Control panel: Grouped settings in accordions/sections

**Generation Controls:**
- Avatar selector: Grid of 6 cards (3 cols on desktop) with avatar icon + name
- Aspect ratio: Icon buttons in horizontal group (visual ratio icons)
- Tone selector: Chip-style buttons with subtle hover lift
- Language: Dropdown with flag icons

**Status & Feedback:**
- Progress bars: Thin (h-1.5), primary color fill, on dark surface
- Toast notifications: Bottom-right, auto-dismiss, status color left border
- Loading states: Skeleton screens for content, spinners for actions

### E. Visual Hierarchy & Layout

**Create Page Structure:**
1. Page header: Title + "Generate Video" CTA (sticky top)
2. Dual-tab interface: "Generate from prompt" / "Use my content"
3. Main prompt area: Full-width textarea with character counter
4. Generation controls panel: Grid layout, grouped by function
5. Preview section: Collapsible, shows generated scenes

**Editor Layout:**
- Top toolbar: Playback controls, aspect ratio toggle, export
- Left: Scene list (scrollable)
- Center: Video preview (responsive canvas)
- Right: Properties panel (selected scene settings)
- Bottom: Timeline with playhead

### F. Interaction Patterns

- Drag-and-drop: Visual feedback with ghost element, drop zones highlighted
- Loading: Shimmer effect for placeholders, determinate progress for rendering
- Validation: Inline error messages below inputs, red border on invalid
- Tooltips: Subtle, delayed hover (800ms), dark bg with white text
- Keyboard shortcuts: Display in tooltips (Cmd+K for search, Space for play/pause)

### G. Imagery Strategy

**No Hero Image Required** - This is a functional SaaS app, not marketing

**Imagery Usage:**
- Avatar selector: Icon representations (not photos) with color coding
- Empty states: Simple illustration + helpful text
- Tutorial overlays: Annotated screenshots when needed
- Scene thumbnails: AI-generated preview or gradient placeholder

---

## Accessibility

- WCAG AA contrast ratios throughout
- Focus indicators on all interactive elements
- Keyboard navigation for timeline and scene selection
- Screen reader labels for icon-only buttons
- Respect prefers-reduced-motion for animations

## Animation Budget

**Minimal, purposeful only:**
- Micro-interactions: Button hover (100ms), focus ring (200ms)
- Panel transitions: Slide-in/fade (250ms ease-out)
- Progress indicators: Smooth indeterminate animation
- NO scroll-triggered animations, parallax, or decorative motion