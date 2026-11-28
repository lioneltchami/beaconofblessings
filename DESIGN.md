---
version: alpha
name: Beacon of Blessings
description: Teal, ivory, and amber design foundation for the public site.
colors:
  brand-teal: "#07343A"
  brand-ivory: "#FBF8F1"
  brand-amber: "#FFA000"
  brand-dark: "#04282D"
  card: "#FFFFFF"
  muted: "#F1EEE6"
  muted-foreground: "#4D6666"
  accent: "#E5EEED"
  border: "#C4CECA"
  input: "#7C8E8A"
typography:
  body:
    fontFamily: Inter
    fontSize: 1rem
    lineHeight: 1.625
  heading:
    fontFamily: DM Serif Display
    fontWeight: 400
    lineHeight: 1.25
---

## Overview

Ivory is the page canvas, white separates grouped content, and teal anchors
high-emphasis sections. Amber signals the primary action. Use solid fills;
the base canvas has no texture or gradient.

## Colors

`src/app/globals.css` defines the shared Tailwind tokens. Use these pairs:

| Role | Tailwind classes |
| --- | --- |
| Page canvas and default ink | `bg-background text-foreground` |
| Cards and grouped content | `bg-card text-card-foreground` |
| Quiet sections | `bg-muted text-foreground` |
| Supporting text on light surfaces | `text-muted-foreground` |
| Subtle highlights and badges | `bg-accent text-accent-foreground` |
| Primary CTA | `bg-primary text-primary-foreground` |
| Inverted teal section | `bg-brand-teal text-brand-ivory` |
| Dividers and form boundaries | `border-border` for dividers, `border-input` for controls |

`text-foreground` is deep teal in the public light theme. `brand-dark` is
available for an explicitly deep teal surface with `text-brand-ivory`.
`primary` is amber: never use `text-primary` for copy, inline links, or
meaningful icons on ivory or white. On teal, use ivory for both body and
supporting text; `text-muted-foreground` is not an inverted text color.

## Typography

Use `font-heading` for DM Serif Display headings and Inter for body, labels,
and controls. DM Serif Display is loaded at 400; do not synthesize bold
or add tracking to it. Allow headings to wrap, use a 1.25 line height or
looser on mobile, and keep body and form text at 16px or larger.

## Components

Use the shared Button default variant for primary actions. Use the link
variant or `text-current underline underline-offset-4` for inline links so
the label inherits the surface's readable text color and does not rely on color
alone. The shared keyboard focus outline uses both teal and ivory; do not
remove or clip it. `ring-ring` is the semantic focus color for components
that need a custom treatment; verify its contrast against the actual surface.
