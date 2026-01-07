# Design Guidelines: LinkedIn Sales Navigator Follower Tool

## Design Approach

**Selected Approach**: Modern SaaS Design System inspired by Linear, Vercel, and enterprise productivity tools

**Justification**: This is a utility-focused, data-intensive application for sales professionals. The design must prioritize clarity, efficiency, and professional credibility while handling complex data tables and filtering interfaces.

**Core Principles**:
- Clarity over decoration
- Information hierarchy through typography and spacing
- Efficient data display
- Professional, trustworthy aesthetic

## Typography System

**Font Families** (via Google Fonts CDN):
- Primary: Inter (400, 500, 600, 700)
- Monospace: JetBrains Mono (400, 500) for data/IDs

**Hierarchy**:
- Page Title (h1): text-3xl font-bold (30px)
- Section Headers (h2): text-xl font-semibold (20px)
- Subsections (h3): text-lg font-medium (18px)
- Body Text: text-base (16px) regular
- Small Labels: text-sm (14px) medium
- Micro Text: text-xs (12px) regular
- Data Tables: text-sm (14px) for optimal density

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, and 8 consistently
- Micro spacing: gap-2, p-2 (8px)
- Standard spacing: gap-4, p-4, mb-4 (16px)
- Section spacing: p-6, mb-6 (24px)
- Large spacing: p-8, py-8 (32px)

**Container Strategy**:
- Max width: max-w-7xl mx-auto
- Page padding: p-6 on all sides
- Card padding: p-6 for main content, p-4 for compact areas

## Component Library

### Core Structure
**Header Card**:
- White background with rounded-xl, shadow-lg
- Two-row layout: Top row with icon, title, and actions; Bottom row for status/alerts
- Icon size: 32px with brand color
- Status badges: Inline flex with icon (18px) + text

**Status Indicators**:
- Connected state: Green-100 background, green-700 text
- Disconnected/Mock: Gray-100 background, gray-600 text
- Warning banners: Blue-50 background with blue-600 icon, border-blue-200
- Error alerts: Red-50 background with red-800 text
- All use rounded-lg with consistent padding (p-3 to p-4)

### Forms & Inputs
**Input Fields**:
- Full-width with px-4 py-2
- Border: border-gray-300 with rounded-lg
- Focus state: ring-2 ring-blue-500, border-transparent
- Label spacing: mb-2 above inputs

**Search Bar**:
- Prominent positioning with icon prefix
- Larger touch target: py-3 px-4
- Integrated search button or icon

**Buttons**:
- Primary: Blue-600 background, white text, px-6 py-3, rounded-lg
- Icon + text with gap-2
- Disabled: Gray-400 background, cursor-not-allowed
- Font weight: font-medium

### Data Display
**Table Layout**:
- White background card with rounded-xl shadow
- Header: Gray-50 background with font-semibold text-sm
- Rows: Border-b border-gray-200, hover:bg-gray-50
- Cell padding: px-4 py-3
- Sticky header for scrollable tables
- Alternating row treatment for better scannability

**Filter Panel**:
- Collapsible section with subtle background (gray-50)
- Grid layout: grid-cols-2 gap-4 for filter inputs
- Filter chips for active filters with x-close button
- Results count prominently displayed

**Data Cards** (for responsive mobile view):
- Stack vertically on mobile
- Each card: border rounded-lg p-4 mb-3
- Key-value pairs with label/value visual distinction

### Navigation & Actions
**Action Bar**:
- Flex layout with justify-between
- Left: Primary actions (search, filters)
- Right: Secondary actions (export, settings)
- Consistent height with items-center

**Export Button**:
- Secondary style with outline or ghost treatment
- Download icon (20px) + text
- Positioned in top-right action area

### Overlays & Panels
**Settings Panel**:
- Slides in or appears as card below header
- Form grid: grid-cols-2 gap-4 for OAuth fields
- Warning boxes with colored backgrounds for setup instructions
- Clear visual separation with mb-6 between panel sections

**Connection Status**:
- Inline alerts with icon + message
- Dismissible or auto-hide after timeout
- Positioned below header for visibility

## Visual Elements

**Icons**: Use Lucide React (already imported)
- Consistent 20-24px sizing
- Match text color or use brand accent
- Always pair with text labels for clarity

**Badges & Pills**:
- Connection degree: Small rounded-full pills with subtle backgrounds
- Industry tags: Inline-flex with px-2.5 py-0.5
- Font-medium at text-xs

**Shadows**:
- Cards: shadow-lg for primary containers
- Dropdowns/overlays: shadow-xl for elevation
- Subtle: shadow-sm for nested elements

**Images**: None required - this is a pure data application

## Responsive Behavior

**Breakpoints**:
- Mobile (base): Single column, stacked cards
- Tablet (md:): 2-column filter grid, maintain table
- Desktop (lg:): Full table layout, multi-column filters

**Mobile Optimizations**:
- Convert table to cards below md: breakpoint
- Stack filter controls vertically
- Full-width buttons
- Larger touch targets (min-h-12)

## Accessibility

- All form inputs have associated labels
- Status messages use semantic colors with icons
- Focus indicators on all interactive elements
- ARIA labels for icon-only buttons
- Keyboard navigation for table rows