---
name: Gravity well
description: Ayush Jain's portfolio, a space-time grid that bends toward the visitor's cursor.
colors:
  night-bg: '#0b1020'
  night-ink: '#e8ebf4'
  night-muted: '#a6aec6'
  night-accent: '#f2a65a'
  night-panel: '#121a33'
  day-bg: '#f6f3ec'
  day-ink: '#141a2e'
  day-muted: '#525b74'
  day-accent: '#a8520c'
  day-panel: '#ffffff'
typography:
  display:
    fontFamily: 'Funnel Display, system-ui, sans-serif'
    fontSize: 'clamp(2.875rem, 6.6vw, 6rem)'
    fontWeight: 600
  body:
    fontFamily: 'Funnel Sans, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
rounded:
  sm: '6px'
  md: '12px'
  lg: '20px'
  pill: '999px'
components:
  button-primary:
    backgroundColor: '{colors.night-accent}'
    textColor: '{colors.night-bg}'
    rounded: '{rounded.pill}'
  button-primary-day:
    backgroundColor: '{colors.day-accent}'
    textColor: '{colors.day-panel}'
    rounded: '{rounded.pill}'
---

# Gravity well

The design lives in `src/designs/gravity/`. Its tokens are CSS custom properties on
`.gw-html` in `gravity.css`, with day mode under `.gw-html[data-theme='light']`. The old
site is kept as the Classic design behind the design switch.

## Colors

Night is the default. Day mode swaps every token, and every text pairing meets WCAG AA
(4.5:1 or more). The orange accent is the one color that marks interaction and focus;
use the token, never a hard-coded value.

## Typography

Funnel Display for the name and headings, Funnel Sans for everything else, both
self-hosted. Numbers that change while you watch use tabular figures.

## Motion

One authored world: the grid bends toward the pointer, a click sends a pulse, and small
moments (the photo scan, the side tab ship, the contact ripple) borrow the same physics.
Every animation stops under `prefers-reduced-motion`, and nothing waits on an animation
to become readable or usable.

## UX rules

Check these every time something is built or changed, before it ships. Each rule says
where it came from: **[AJ]** is AJ's own request, in their words or close to them;
**[Finding]** is something we found while building or in the Dec 24 audit and critique
(`/mnt/project-files/portfolio-review/AUDIT.md` and `CRITIQUE.md`, outside the repo).
Choices AJ hasn't answered yet (the critique's D1 to D9) are not rules.

### Pointer and hover

1. **No fidgeting under the pointer. [AJ]** Move the pointer slowly across every
   button, link, tab, card, tag and hover target, including runs of neighbouring items,
   and scroll the page with the pointer resting over them. Nothing may flicker, jump or
   switch back and forth: not the custom cursor, not a hover state, not a highlight.
   - Neighbouring hover targets must touch, with no dead gaps between them, or the
     state must hold for a moment (about 140ms) after the pointer leaves. **[Finding]**
     The side tab's names had gaps, so the disc flicked between its two looks.
   - A hover effect must never move or resize its own hit area. Move a child, such as
     an arrow icon, instead. **[Finding]**
   - When the page scrolls under a still pointer, keep what the pointer is over unless
     the element under it really changed. Don't rebuild effects on every scroll event.
     **[Finding]** The text beam blinked while scrolling until it stopped rebuilding.
2. **The disc pointer stays visible over links. [AJ]** Over a link it turns
   see-through and the link itself is highlighted; it never hides the word it points
   at. Keep it in the accent color.
3. **Text hover is the flashlight beam. [AJ]** A soft circle about three lines tall
   that lights the letters under it in the accent color. AJ turned down a gliding pool
   of light behind the text and the grid lighting up around it, so don't bring those
   back.

### Layout and content

4. **The middle column is the focus. [AJ]** The left tab stays minimal: small dots,
   section names shown subtly, the current one highlighted, and every name and dot
   jumps to its section.
5. **Professional first, creative second. [AJ]** Innovative but never childish; one
   space-time world, not a pile of effects.
6. **Work entries: year ranges, company logos, at most 3 points of 20 words or fewer
   each. [AJ]**
7. **Socials have logos; no Instagram; no phone number anywhere on the site. [AJ]**
8. **Don't show AJ's name twice in the same view. [AJ]**
9. **Every page uses this design.** Case studies, posts, tags, 404 and Past designs
   match the home page, and the home page ships none of the Classic design's code.
   **[Finding]**
10. **Fixed controls never cover the text column** at any width, from 390px phones up.
    **[Finding]**
11. **Links say where they go**, and an arrow alone is never the label. **[Finding]**
12. **Use real achievements, not internal code names**, and spell out product names
    the first time (ICG is Insights Collateral Generator, WAMM is Walmart Ad Mix
    Modeling). **[AJ]** for the names, **[Finding]** for the rule.

### Themes, contrast and devices

13. **Check night mode, day mode and Reduce Motion. [AJ]** for day mode, switchable
    from the top, night as the default; **[Finding]** for the rest. Under Reduce Motion
    nothing moves, including the grid on scroll, and nothing is left half-animated or
    stuck on screen.
14. **Text meets WCAG AA**: 4.5:1 for body text, including placeholders and faint
    names. Use the tokens; no raw colors, and theme the scrollbar. **[Finding]**
15. **Works on Mac and iPhone. [AJ]** Hover-only effects are off on touch, and nothing
    depends on hover to be usable.
16. **Keyboard works everywhere**: the selected row in Jump to stays in view, focus
    rings show, and an empty search is announced to screen readers. **[Finding]**
17. **Respect the visitor's settings**: the custom pointer steps aside for high
    contrast, and text resizes with the browser. **[Finding]**

### Motion and speed

18. **Animations are subtle and mature. [AJ]** The tagline came back twice for being
    too loud.
19. **Readable first.** Entrance animations start from a visible state (at least 1%
    opacity), so text counts as painted at once, and no effect hides or delays
    content. **[Finding]** This took the phone's largest paint from 3.0 to 0.8 seconds.
20. **The grid canvas never flickers.** Match its bitmap to its CSS box exactly,
    redraw every frame while the visitor scrolls or moves, and ignore the small height
    changes from the iPhone toolbar. **[Finding]**
21. **Keep the speed budget.** After any change to the home page, run Lighthouse on a
    phone profile: performance 95 or above, largest paint under 2.5 seconds. Fonts are
    self-hosted. **[Finding]**
22. **Delight comes before optimize** when both are asked for, so the speed check
    covers the finished work. **[AJ]**

### Build notes

- `background-attachment: fixed` with `background-clip: text` does not line up under
  transformed parents, so the flashlight uses a masked copy of the text instead.
  Copies are hidden from screen readers and have their ids removed. **[Finding]**
- Gatsby's webpack cache can serve stale CSS after CSS-only edits, so it is turned off
  in `gatsby-node.js`. **[Finding]**
