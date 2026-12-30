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
  day-accent-deep: '#8c4409'
  day-panel: '#ffffff'
  day-panel-hover: '#fffaf3'
  day-quiet-mark: '#7d8294'
  day-planet: '#e6e1d5'
  day-beam: '#b8500a'
  day-beam-large: '#c96200'
typography:
  name:
    fontFamily: 'Funnel Display, system-ui, sans-serif'
    fontSize: 'clamp(2.875rem, 6.6vw, 6rem)'
    fontWeight: 600
  title:
    fontFamily: 'Funnel Display, system-ui, sans-serif'
    fontSize: 'clamp(2.125rem, 4.4vw, 3.5rem)'
    fontWeight: 600
  head:
    fontFamily: 'Funnel Display, system-ui, sans-serif'
    fontSize: 'clamp(1.5rem, 2.4vw, 1.875rem)'
    fontWeight: 600
  sub:
    fontFamily: 'Funnel Display, system-ui, sans-serif'
    fontSize: 'clamp(1.25rem, 2vw, 1.5rem)'
    fontWeight: 600
  item:
    fontFamily: 'Funnel Display, system-ui, sans-serif'
    fontSize: '1.25rem'
    fontWeight: 600
  large:
    fontFamily: 'Funnel Sans, system-ui, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 400
  body:
    fontFamily: 'Funnel Sans, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
  small:
    fontFamily: 'Funnel Sans, system-ui, sans-serif'
    fontSize: '0.9375rem'
    fontWeight: 400
  tiny:
    fontFamily: 'Funnel Sans, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 500
rounded:
  sm: '6px'
  md: '12px'
  card: '16px'
  photo: '20px'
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

Nine sizes, each named for its job (`--t-*` in `gravity.css`):

| Token       | Used for                                                       |
| ----------- | -------------------------------------------------------------- |
| `--t-name`  | AJ's name on the first screen, nothing else                    |
| `--t-title` | Section titles and page titles                                 |
| `--t-head`  | The tagline, the two featured projects, headings inside a post |
| `--t-sub`   | Companies, degrees, post titles, "More projects"               |
| `--t-item`  | Project rows, the name in the header of inner pages            |
| `--t-large` | Introductions, job titles, skill groups, post text             |
| `--t-body`  | Everything else you read                                       |
| `--t-small` | Dates, tools used, tags, the footer                            |
| `--t-tiny`  | Section names in the side tab, hints, Jump to                  |

Text inside a drawing is sized in the drawing's own units, and code inside a sentence is
0.88em of the text around it. Corners have their own five steps (`--r-*`).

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
   - Check it frame by frame, not from stills or a count of state changes. In every
     frame, log the disc's distance from the real pointer, and the box of the button and
     its icon. The disc stays within 3px and the boxes don't move at all. Use uneven,
     hand-like movement: enter from each edge, rest, drift, cross to the neighbour,
     trace the edge, scroll and click. **[Finding]** Stills and state counts passed the
     top-right buttons twice while AJ could see them jitter.
   - Neighbouring hover targets must touch, with no dead gaps between them, count as one
     target for the disc, or hold the state for a moment (about 140ms) after the pointer
     leaves. **[Finding]** The side tab's names and the top-right buttons had gaps, so
     the disc flicked between its two looks.
   - A hover effect must never move or resize its own hit area. Move a child, such as
     an arrow icon, instead. **[Finding]**
   - When the page scrolls under a still pointer, keep what the pointer is over unless
     the element under it really changed. Don't rebuild effects on every scroll event.
     **[Finding]** The text beam blinked while scrolling until it stopped rebuilding.
2. **The disc pointer stays visible over links, and never leaves the real pointer.
   [AJ]** Over a link it turns see-through (36% opacity, no lights) and level, and the
   link itself is highlighted, so the word or icon under it stays readable. Only its
   opacity and color change: no slide, no resize, no bob. Keep it in the accent color,
   or dark on a solid orange button. **[Finding]** It used to slide 25px down and right
   over links, so it hopped each time the pointer crossed an edge, and on a 44px button
   it sat outside the button that was lit.
3. **Text hover is the flashlight beam. [AJ]** A soft circle about three lines tall
   that lights the letters under it in the accent color. AJ turned down a gliding pool
   of light behind the text and the grid lighting up around it, so don't bring those
   back. No fill or glow behind the text for the beam: only the letters change color.
   **[AJ]** In day mode the theme orange is nearly as dark as the ink, so lit letters
   use `--beam` (#b8500a, 4.5:1 on the page) and headings and the large tagline use
   `--beam-lg` (#c96200, 3.6:1 on the page, a clearer step from the ink). Check that
   lit words stand apart from the words around them in both modes, not only that they
   pass contrast. **[AJ]**
   The beam steps aside while text is being selected (dragging, double or triple
   click, Select all) and comes back once the selection is cleared, and its copy
   never joins a selection or a copy. Selections are see-through (34% accent) so
   letters keep their color: 7.7:1 at night, 9.6:1 by day. **[AJ]**

### Layout and content

4. **The middle column is the focus. [AJ]** The left tab stays minimal: small dots,
   section names shown subtly, the current one highlighted, and every name and dot
   jumps to its section.
   - **On phones only the dots show, never the names. [AJ]** The text starts right
     beside the tab there, so a name covers it, even for a moment. Touch tablets up to
     1100px wide follow the same rule. The current dot keeps its ring, each link keeps
     its name for screen readers, and Jump to lists the sections by name.
5. **Professional first, creative second. [AJ]** Innovative but never childish; one
   space-time world, not a pile of effects.
6. **Work entries: year ranges, company logos, at most 3 points of 20 words or fewer
   each. [AJ]**
7. **Socials have logos; no Instagram; no phone number anywhere on the site. [AJ]**
   The resume PDF is the exception: its phone number stays. **[AJ]**
8. **Don't show AJ's name twice in the same view. [AJ]**
   The footer line "Simulated by Ayush" is the exception: it stays on every page. **[AJ]**
9. **Every page uses this design.** Case studies, posts, tags, 404 and Past designs
   match the home page, and the home page ships none of the Classic design's code.
   **[Finding]**
10. **Fixed controls never cover the text column** at any width, from 320px phones up.
    That includes labels that appear only for a moment: scroll through every section
    and tap every dot on a phone, upright and on its side, because a still picture of
    the page misses them. **[Finding]** Check narrow windows with a mouse too (641 to
    1100px): names used to pop up over the text there. The names now stay beside the text
    at every width that shows them, because the column keeps 156px clear on its left.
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
    depends on hover to be usable. Every new feature gets a touch version or a stated
    phone fallback: a tap starts what hover starts (photo scan), what follows the
    cursor sits beside the tap instead (portal ship), and the flashlight beam is
    mouse only. Test at 390px with touch in night and day mode. **[AJ]**
    After a tap, a phone keeps the button hovered and focused until the next tap
    somewhere else. **[Finding]** So hover styles sit inside `@media (hover: hover)`, and
    nothing on touch waits for hover or focus to end: the top-right buttons used to stay
    over the text after one tap on day mode or after closing Jump to. Test the state after
    a tap, not only the tap. Keyboard hints such as Ctrl K never show on touch, also not on
    a phone on its side.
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
23. **The hidden portal stays hidden and subtle. [AJ]** Three quick clicks or taps
    (within 450ms and 48px) on empty grid send one wave through the grid itself: the
    lines ripple and light in the theme orange as the front passes, both driven by
    the same radius, with no ring drawn over the page. The grid then tears: its lines
    spiral into a dark core with a thin lit edge. The visitor's own ship, from another
    universe, rises out of the tear, flies beside the cursor (beside the tap on a
    phone) with its light shining down, and turns into a second tear that opens on
    empty grid, never over text. No new color, and the visitor's own pointer is never
    moved. It never opens from links, buttons, pictures, cards, the side tab or any
    text, a click that selects text cancels it, the grid heals, it can happen again,
    Escape closes it, and Reduce Motion gets a fade with no wave, tear or flight. Its
    parts are made only when it opens, so it costs nothing on load. Review it as a run
    of frames at Mac and iPhone size, night and day, before shipping. **[AJ]**
24. **Hidden features never fire by accident.** A gesture that triggers something must
    not overlap a normal one: triple click selects text, double tap zooms on a phone
    (`touch-action: manipulation` on the page), and scrolling is a swipe. Test each
    normal gesture to confirm it does nothing. **[Finding]**

25. **Day mode is tuned on its own, not flipped from night.** Pale text keeps its
    contrast when faded over navy; ink on paper loses it much faster. **[Finding]**

    - Measure text on what is really behind it, hover tint included, and after any
      `opacity`. Link text on the tint uses `--acc-hi` (5.8:1); names in the side tab
      stay at 0.9 opacity or more (4.8:1).
    - Lines: `--line2` for dividers and cards (1.45:1, a step above the grid's 1.2:1),
      `--line-strong` for the edge of outlined buttons (2:1), and `--bar` or `--dot`
      (3.4:1) for the scrollbar and the side tab's dots.
    - Hover on a white card warms it slightly and turns its edge orange; it doesn't fill
      the card with beige. Keep every hover tint light (9% orange), and let it reach
      sideways only, never into the line of text above.
    - Anything that sits on the grid and holds a label is filled, so no grid line runs
      through the words.
    - The phone browser's own bars follow the page color (`theme-color` in
      `GravityHead.js`), so a paper page never sits under a navy bar.

26. **See-through layers never stack into a band. [AJ]** Where two see-through fills
    meet, they join edge to edge as one even shape; they never overlap in a brighter or
    darker strip. Check it with Select all on every page, in both modes and at phone
    width, and by hovering links and rows while text is selected. **[Finding]** for the
    parts below.

    - Browsers draw each line's selection box at least as tall as the font's own line
      box, so any line height below that overlaps. Funnel Display's was cut from 1.25em
      to 0.95em inside the font file (Safari ignores the CSS way of doing this). Keep
      heading line height at 1.15 or more, so tails like y and g stay in their own box;
      only the name goes tighter (0.98), and its first word sits on top.
    - Hover tints use `--hl`, which turns clear while text is selected.
    - Pictures, logos and drawings take no selection tint. Text on a solid button keeps
      its own color when selected.
    - A divider hides while its row is highlighted, so no square line crosses the
      highlight's rounded corners.

27. **The logo is Hull panels, and it is AJ's name. [AJ]** AY sits over USH as five ship
    plates in one square, with the A in the accent color.

    - The letters sit on a 28-unit grid: rows of 13, gaps of 2, and the same 1.7 cut on
      the four outer corners. Redraw on that grid, never by eye.
    - On a see-through background it uses the ink and accent of the mode it sits on
      (day accent #c96200). Anywhere the background isn't known, use the navy tile.
    - The plates stay plain at every size: no rivets, circles or other details. **[AJ]**
    - The 16px icon is its own cut, set by hand on the pixels. **[Finding]**
    - The logo says Ayush, so rule 8 covers it: don't set it beside the typed name. The
      link preview shows the logo in place of the name, centered so square crops keep it.
    - New artwork gets a new file name (`/og-ayush.png`, `/icons/hull-*`), and the old
      address redirects, because browsers and apps keep a saved picture by its address.
      Force the redirect (`301!`): Netlify's build cache keeps serving a deleted file, and
      a plain redirect never fires while the file exists. **[Finding]**

28. **Use the nine text sizes and five corner sizes. [Finding]** Pick by the job in the
    Typography table, never by eye. The site had grown to 23 sizes, many 1px apart, so
    neighbours looked nearly the same instead of clearly different.
29. **Projects have three weights. [Finding]** Two cards, then full rows for papers and
    awards (`standout` in `data.js`), then short, quiet rows under "More projects". A new
    project starts in the last group unless it has outside proof. Airfare
    predictor and OCR web service came off, since they had nothing to open. **[AJ]**
30. **Results come first in a case study**, right after the introduction, because many
    readers see one screen. **[Finding]**
31. **One name for one thing. [Finding]** Titles use sentence case, a post has the same
    title everywhere, spelling is American, and a Walmart tool or metric that an outsider
    can't know is described in place of its name. ICG's 500+ is total
    users and 250+ is active users, so say which wherever both appear. **[AJ]**
32. **Pages print. [Finding]** Browsers leave out the page background, so night mode's pale
    text came out nearly invisible on paper and in saved PDFs. The print styles at the end
    of `gravity.css` use ink on white and hide the grid, side tab and buttons. Print the
    home page and a post to PDF after changing colors or adding a fixed control.

33. **The on-screen keyboard counts as part of the screen. [Finding]** It covers a phone's
    page without making it shorter, so `100vh` still includes the part behind it. Anything
    with a text field sizes itself from `window.visualViewport` (`--view` in
    `JumpDialog.js`), so the last row can be reached while the keyboard is open.
34. **Lines break between ideas on a phone. [Finding]** No line starts with a separator dot,
    and a hyphenated word in a title or a range such as "50 → 250+" stays whole. Use
    `words.js` in the page and `&nbsp;` in a post.

35. **The portrait stays sharp at 3x. [Finding]** iPhones draw three pixels for each CSS
    pixel, so the 260px photo needs a 780px copy (`outputPixelDensities` up to 3 in
    `Home.js`); without it Gatsby stops at 520px. Crop the file itself to 4:5 with the eyes
    about a third of the way down and the face centered, strip its metadata, and describe
    the new picture in its alt text. A new portrait also means a new Gravity well thumbnail
    for Past designs, under a new file name. The Classic design keeps the photo it had.

### Build notes

- Large faint drawings are CSS masks over a color token, not background pictures
  (`.gw-inner::before`). As a picture, the header grid counted as the largest paint of
  every inner page: 3 seconds on a phone, against 0.9 as a mask. **[Finding]**
- `npm run build` clears Gatsby's cache first. Without that, a CSS-only change left the
  old styles inside pages that hadn't changed, and those pages then loaded a second
  stylesheet and both fonts again. **[Finding]**
- `background-attachment: fixed` with `background-clip: text` does not line up under
  transformed parents, so the flashlight uses a masked copy of the text instead.
  Copies are hidden from screen readers and have their ids removed. **[Finding]**
- Gatsby's webpack cache can serve stale CSS after CSS-only edits, so it is turned off
  in `gatsby-node.js`. **[Finding]**
- `funnel-display-latin-wght-normal.woff2` is not the stock file: its ascent and descent
  are 1020 and -120 (stock 1200 and -300), with the letters untouched. Set the same two
  numbers again if the font is ever replaced. **[Finding]**
- Entrance animations on inline letters and words use `backwards`, not `both`, so each
  letter doesn't stay on its own layer with hairline seams when selected. **[Finding]**
