# AI OS — Visual Identity & Branding Guide

This directory documents the visual identity, typography system, color tokens, animations curves, and component specifications representing the premium SaaS redesign of **AI OS**.

---

## 🎨 Color Palette (SaaS Pastels)

The interface utilizes a calming, low-contrast pastel design system to maintain visual comfort during extended usage.

### Primary Colors (Purples)
* **Lavender**: `#8b5cf6` (Accent highlights, active badges, primary button gradients)
* **Deep Purple**: `#6d28d9` (Body text headings, heavy background button curves)
* **Lilac**: `#d8b4fe` (Interactive highlights, card glow outlines)

### Secondary Colors (Pastel Utilities)
* **Sky Blue**: `#bae6fd` (Time clocks, information cards)
* **Soft Cyan**: `#cffafe` (Special progress indicators)
* **Mint Green**: `#ccfbf1` (Success labels, active badges)

### Accents (Mood Colors)
* **Peach**: `#ffedd5` (Mild alerts)
* **Light Pink**: `#fce7f3` (Creative tag fields)

### Neutral Backgrounds
* **Off-White**: `#fbfbfc` (Primary system body background)
* **Soft Lavendar-Gray**: `#f3f3f9` (Sidebar, code blocks backdrop, inputs)
* **Frosted White**: `rgba(255, 255, 255, 0.90)` (Glassmorphic cards layer)

---

## ✍️ Typography & Hierarchy

The interface maps directly to native device font engines to ensure instant load times and pixel-perfect rendering across OS platforms.

* **Primary Stack**: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`
* **Monospace Stack**: `SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace`

### Sizing
* **Display Titles (Greeting)**: `3.0rem`, Bold (`fontWeight: 900`), `letterSpacing: -0.05em`
* **Card Titles**: `0.75rem`, Semi-Bold (`fontWeight: 700`), `textTransform: uppercase`, `letterSpacing: 0.05em`
* **Body / Messages**: `0.95rem`, Regular (`fontWeight: 500`), `lineHeight: 1.6`
* **Badges / Meta**: `0.75rem`, Bold (`fontWeight: 700`)

---

## 🔄 Animation Curves

All transitions must feel natural, smooth, and high-fidelity. Avoid mechanical linear transitions.

* **Primary Transition Curve**: `0.2s cubic-bezier(0.16, 1, 0.3, 1)` (Power-4 ease-out)
* **Secondary Transition Curve**: `0.35s cubic-bezier(0.16, 1, 0.3, 1)` (Used for message slides)
* **Loading Spinner**: `0.8s ease-in-out infinite`

---

## 🖼️ Visual Components Guidelines

### 1. Cards System
* Rounded corners must remain constant at `16px`.
* Borders are thin (`1px solid rgba(109, 40, 217, 0.08)`).
* Soft drop shadows: `boxShadow: "0 10px 30px -10px rgba(109, 40, 217, 0.04)"`.
* Interactive cards lift `2px` on hover and deepen their drop shadows.

### 2. Buttons System
* Primary action buttons utilize a gradient fill (`linear-gradient(135deg, #8b5cf6, #6d28d9)`).
* Secondary buttons use a transparent purple tint (`rgba(109, 40, 217, 0.05)`) with a light lavender border.
* Form fields use `10px` rounded corners.

### 3. Empty States
* Empty chat interfaces display recommended starter suggestion tiles.
* Suggested actions have active borders that lift slightly on hover.

---

## 📱 App Icon & Logo Concepts

### Typography Logo
* Rendered in `SF Pro Display`, `fontWeight: 800`.
* Primary fill: Royal Deep Purple (`#6d28d9`).
* Subtitle: Off-Gray (`#656578`), capitalized, tracking `0.1em`.

### App Symbol
* A rounded square (`smooth squircle` curvature) utilizing the Lavender-Purple gradient, with a white, minimal outline depicting a neural goal target.
