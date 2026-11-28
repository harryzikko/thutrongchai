---
name: Nocturnal Sanctuary
colors:
  surface: '#02132c'
  surface-dim: '#02132c'
  surface-bright: '#293a54'
  surface-container-lowest: '#000e24'
  surface-container-low: '#091c35'
  surface-container: '#0e2039'
  surface-container-high: '#1a2a44'
  surface-container-highest: '#25354f'
  on-surface: '#d6e3ff'
  on-surface-variant: '#bcc9c7'
  inverse-surface: '#d6e3ff'
  inverse-on-surface: '#20314b'
  outline: '#869391'
  outline-variant: '#3d4947'
  surface-tint: '#67d8cd'
  primary: '#7dede2'
  on-primary: '#003733'
  primary-container: '#5fd1c6'
  on-primary-container: '#005852'
  inverse-primary: '#006a63'
  secondary: '#cfc6ad'
  on-secondary: '#35301f'
  secondary-container: '#4c4734'
  on-secondary-container: '#bdb59d'
  tertiary: '#bfdeff'
  on-tertiary: '#11334d'
  tertiary-container: '#a4c2e2'
  on-tertiary-container: '#32506b'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#85f5e9'
  primary-fixed-dim: '#67d8cd'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#00504a'
  secondary-fixed: '#ece2c8'
  secondary-fixed-dim: '#cfc6ad'
  on-secondary-fixed: '#201b0c'
  on-secondary-fixed-variant: '#4c4734'
  tertiary-fixed: '#cee5ff'
  tertiary-fixed-dim: '#abcaea'
  on-tertiary-fixed: '#001d33'
  on-tertiary-fixed-variant: '#2b4964'
  background: '#02132c'
  on-background: '#d6e3ff'
  surface-variant: '#25354f'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 30px
    letterSpacing: -0.005em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: '0'
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 17px
    fontWeight: '400'
    lineHeight: 28px
    letterSpacing: 0.01em
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0.01em
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: 0.015em
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.02em
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.03em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-sm: 0.75rem
  margin: 1.5rem
  margin-sm: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

The design system establishes an intimate, quiet sanctuary designed for deep decompression, anonymous vulnerability, and serene release. Operating as a nocturnal digital refuge, the UI evokes the comforting stillness of sitting beside a placid ocean under moonlight, casting thoughts into the vast unknown.

### Design Movement: Luminous Glassmorphism & Ethereal Night
The visual language merges deep nocturnal atmospheric layering with soft, frosted glassmorphism and radiant bioluminescent accents. Interfaces do not confront the user with stark structural frames; instead, cards and inputs float suspended over deep ocean waters, softened by translucent glass panels (`backdrop-filter: blur(16px)`), subtle sea-mist borders, and diffuse moonlight glows.

### Emotional Principles
- **Emotional Safety & Anonymity:** Quiet, non-judgmental interfaces with unhurried transitions and expansive negative space.
- **Organic Fluidity:** Softened geometry mimicking smooth sea glass, pebbles, and gently rippling water.
- **Bioluminescent Focus:** Radiance is reserved for interaction, hope, and connection—drawing the eye like bioluminescent plankton or distant lighthouses across dark water.

## Colors

The palette simulates the tranquil depth of midnight ocean waters illuminated by lunar rays and bioluminescent sea foam.

### Palette Hierarchy & Intent
- **Base Canvas (`neutral`, `#0b1d36`):** Abyss navy. Serves as the deep, immersive foundation for screens, calming ocular strain and cocooning content.
- **Deep Water Layers (`tertiary`, `#13344e`):** Midnight oceanic teal. Used for grouped structural zones, drawer backdrops, and bottom sheets.
- **Bioluminescent Accent (`primary`, `#5fd1c6`):** Phosphor soft teal. Represents interaction, release actions, fresh floating bottles, and radiant focus states.
- **Lunar Beam (`secondary`, `#f6ecd2`):** Moonlight cream. Supplies gentle, humanizing warmth. Used for prominent headings, readable body text, and intimate hand-written message aesthetics.

### Extended Atmosphere & Surface Tones
- **Glass Tint:** `rgba(19, 52, 78, 0.55)` with border highlight `rgba(95, 209, 198, 0.15)`.
- **Text Primary:** `#f6ecd2` (100% moonlight cream).
- **Text Secondary / Muted:** `rgba(246, 236, 210, 0.65)` (diluted moonlight).
- **Text Disabled:** `rgba(246, 236, 210, 0.32)`.
- **Destructive / Heavy Heart:** Muted dusk rose (`#e27d89`), avoiding harsh alerts in favor of restorative warmth.

## Typography

The typographic system relies on **Plus Jakarta Sans** across all roles to maintain a cohesive, gentle, humanized cadence. Its wide counters, clean humanist curves, and subtle geometric precision evoke friendliness and emotional comfort without feeling juvenile.

### Type Guidance
- **Generous Leading:** Line height across body tokens is deliberately expanded (`1.6x`–`1.65x`) to allow contemplation and slow, restorative reading.
- **Message Content:** Inside bottle scrolls and letters, use `body-lg` with warm moonlight cream (`#f6ecd2`) to emulate soft parchment under starlight.
- **Header Weight:** Limit headings to semi-bold weights (`600`) rather than harsh blacks to maintain a non-aggressive, serene presence.

## Layout & Spacing

The layout is built around mobile-first emotional pacing, prioritizing generous visual breathing room over dense information packing.

### Mobile Screen Architecture
- **Canvas Margins:** Fixed `margin` (24px on standard mobile screens, narrowing to 16px on compact viewports below 360px).
- **Single-Column Focus:** Main views (bottle drafting, ocean drift stream, reading view) rely strictly on single-column or offset asymmetric card arrangements to minimize sensory overload.
- **Safe Zones:** Generous bottom margin padding (`space-xl` + safe-area-inset) ensures interactive elements float well above device home indicators, preventing accidental gestures.

## Elevation & Depth

Depth in this system avoids sharp directional drop-shadows. Instead, elevation mirrors water depth and moonlit atmospheric refraction using translucent layering and diffused glows.

### Tiers of Depth
- **Level 0 (Abyss / Base Canvas):** `#0b1d36`. Flat, serene darkness serving as the canvas.
- **Level 1 (Submerged Vessels / Inactive Cards):** Background `rgba(19, 52, 78, 0.45)`, border `1px solid rgba(95, 209, 198, 0.08)`, backdrop filter `blur(12px)`.
- **Level 2 (Floating Bottles / Active Modals):** Background `rgba(19, 52, 78, 0.75)`, border `1px solid rgba(95, 209, 198, 0.22)`, backdrop filter `blur(20px)`, ambient shadow `0 12px 32px -4px rgba(0, 0, 0, 0.45), 0 0 20px 0 rgba(95, 209, 198, 0.12)`.
- **Level 3 (Luminous Interactive Focal Points):** Glow aura `0 0 28px rgba(95, 209, 198, 0.35)`. Used for release triggers and the active bottle being drifted into the sea.

## Shapes

The design system incorporates organic, soft-tumbled forms reminiscent of sea glass worn smooth by ocean currents. Corners never feature rigid, abrasive points.

### Corner Radius System
- Standard surface containers (cards, modal panels): `rounded-lg` (16px / 1rem).
- Prominent message scrolls and letter sheets: `rounded-xl` (24px / 1.5rem).
- Pills, tags, and action buttons: fully rounded pill shapes to convey comfort and effortless drifting motion.

## Components

### Buttons
- **Primary ("Release Bottle" / Luminous Action):** 
  Filled with soft teal (`#5fd1c6`), text in abyss navy (`#0b1d36`, font weight 600). Pill-shaped, with a subtle internal glow and an ambient outer bloom (`0 4px 20px rgba(95, 209, 198, 0.35)`). Active state slightly scales down (`0.98`) with intensified bloom.
- **Secondary / Ghost ("Keep Reading"):** 
  Translucent sea-water fill (`rgba(19, 52, 78, 0.6)`), moonlight cream border (`rgba(246, 236, 210, 0.25)`), text in `#f6ecd2`. Pill-shaped.
- **Quiet Action:** 
  Transparent background with muted moonlight text (`rgba(246, 236, 210, 0.7)`), no border, underlining on touch.

### Cards & Bottles
- **Bottle Message Card (In Drift):** 
  Crafted with glassmorphic depth (`rgba(19, 52, 78, 0.5)`), bordered with hairline teal glow (`rgba(95, 209, 198, 0.18)`), radius `rounded-lg` (16px). Features soft lunar text (`#f6ecd2`) and dynamic breathing ambient pulse to suggest gentle ocean bobbing.
- **Opened Letter Parchment:** 
  Dark frosted parchment container layered over the midnight teal canvas with 24px inner padding (`space-lg`), warm moonlight cream typography, and 1px border shimmer at the top edge.

### Chips & Filters
- **Mood / Atmosphere Chips:** 
  Pill-shaped, padded with `0.5rem` vertical and `1rem` horizontal. Inactive state: `rgba(19, 52, 78, 0.5)` with `rgba(246, 236, 210, 0.15)` border. Selected state: `rgba(95, 209, 198, 0.2)` fill, glowing `#5fd1c6` border, text `#f6ecd2`.

### Input Fields
- **Thought Composer (Text Area):** 
  Bordered with `rgba(95, 209, 198, 0.2)`, filled with dark water tint (`rgba(11, 29, 54, 0.7)`), backdrop-blur of 12px. Placeholder text set to `rgba(246, 236, 210, 0.35)`. Focus triggers a gradual bioluminescent transition: border shifts to `#5fd1c6` with an inner glow tint.

### Checkboxes & Radio Buttons
- **Checkboxes & Radios:** 
  Rounded-md (6px) for checkboxes, circular for radios. Unchecked: `1.5px` border in `rgba(95, 209, 198, 0.3)`. Checked: `#5fd1c6` background with abyss navy (`#0b1d36`) check icon, accented with a 4px soft teal ambient halo.

### Specialized Component: Ocean Drift Canvas
- An interactive spatial field where incoming bottle nodes appear as floating luminous orbs. Touch targets expand smoothly, trailing faint phosphorescent ripples across the `#0b1d36` deep canvas upon gesture release.