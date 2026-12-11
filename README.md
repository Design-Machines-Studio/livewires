# Live Wires

### Optional sortable list

The dependency-free `<lw-sortable-list>` enhancement is available separately
from the default runtime. Load `/dist/sortable-list.js` and
`/dist/sortable-list.css` on the pages that need it. See the
[manual](public/manual/components/sortable-list.html) for visual variants and
the [reference](public/reference/components/sortable-list.html) for markup,
fallback forms, and the request/result contract. The application owns
authorization, persistence, and authoritative ordering; only an explicit
result matching the opaque request ID settles a pending move. Datastar can
consume the move event as an optional application adapter.

Run `node --test tests/sortable-list-state.test.js` for state checks. With
`npm run dev`, open
`http://localhost:3000/reference/components/sortable-list-tests.html` and click
**Run checks** for browser DOM and lifecycle checks. Verify physical dragging,
touch, and reduced motion separately.

### Optional relative time and copy

The dependency-free relative-time and copy enhancements are separate from the
default runtime. Load `/dist/relative-time.js` or `/dist/copy-button.js` only
on pages that use the matching markup. Relative time keeps a semantic `<time>`
and its accessible absolute fallback in the page, shares one second-aligned scheduler,
and stops it when the last instance is removed. Copy feedback reports success
only after the browser clipboard promise resolves; the read-only text remains
selectable for manual copying when access fails.

See the [relative-time manual](public/manual/components/relative-time.html),
[copy-button manual](public/manual/components/copy-button.html), and the
[reference examples](public/reference/components/relative-time.html) and
[copy-button reference](public/reference/components/copy-button.html). Run
`npm test` for focused date, scheduler, and clipboard checks. With
`npm run dev`, open
`http://localhost:3000/reference/components/interaction-utilities-tests.html`
for DOM lifecycle and interaction checks.

### Optional toast regions

Load `/dist/toast-region.js` only where needed. Stable message occurrence IDs
keep local dismissal, announcements and remaining time through DOM patches.
Pending feedback, errors and actions stay sticky. A bounded stack exposes queued
feedback without evicting a focused action. Request completion never means saved.
See the [contract](docs/toasts.md), [manual](public/manual/components/toasts.html)
and [reference](public/reference/components/toasts.html). Run `npm test` and the
[browser lifecycle checks](public/reference/components/toasts-tests.html).

A prototyping-first design system for editorial websites. Built with modern CSS, rooted in timeless design principles.

## Philosophy

Live Wires is not a component library like Bootstrap or Tailwind. It's a **design workflow tool** that helps you:

1. **Prototype quickly** - Start with semantic HTML that looks good with zero classes
2. **Systematize patterns** - Build your style guide as you discover what you need
3. **Art direct freely** - Layer utility classes for precise control when needed
4. **Maintain rhythm** - Everything derives from a baseline grid for perfect vertical rhythm

**Core principle:** Good defaults + additive art direction.

### The Anti-Framework

I originally built Live Wires in 2013 as a reaction to Bootstrap—it solved real problems, but every site ended up with a Bootstrap signature.

These days, utility-first frameworks like Tailwind dominate. Live Wires is compatible with Tailwind, and I encourage people to graduate to it when they need more. But the issue with going utility-only is losing the benefits of semantic structure and good defaults.

Live Wires takes a different approach:
- **Good defaults** that make semantic HTML look presentable
- **Compositional primitives** for common layout patterns
- **Design tokens** you're expected to customize
- **A philosophy** for building your own system

### Make It Your Own

This is the most important thing to understand: **don't try to stay in sync with upstream.**

Live Wires isn't a dependency you install and update. It's a starting point you fork and evolve. Every team that uses it should end up with something different—something that reflects their process, their preferences, their clients.

- **Delete what you don't need.** If you never use the sidebar primitive, remove it.
- **Add your own patterns.** Extract the patterns that emerge into your version.
- **Don't override, modify.** Instead of writing CSS that fights the defaults, change the defaults.
- **Let it evolve.** Your internal framework should grow with each project.

## Quick Start

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Opens [http://localhost:3000](http://localhost:3000) with live reload.

### Build

```bash
npm run build
```

Creates optimized CSS and JS in `public/dist/`.

### Deploy

The `public/` folder is your deployable site. Two options:

**Option 1: Build on deploy (recommended)**
```
Build command: npm run build
Publish directory: public
```
Works with Netlify, Vercel, Cloudflare Pages, etc.

**Option 2: Commit built files**
```bash
npm run build
git add public/dist
git commit -m "Build for production"
git push
```
Then deploy the `public/` folder directly.

## The Foundational Unit

Everything in Live Wires derives from a single variable: `--line`. It's a typography-first approach where the entire system is rational, self-connecting, and scales as a unit:

```css
:root {
  --text-base: clamp(1rem, 0.9rem + 0.5vw, 1.125rem);
  --line-height-ratio: 1.5;
  --line: calc(var(--text-base) * var(--line-height-ratio));

  /* All spacing is multiples of --line */
  --line-05: calc(var(--line) * 0.5);
  --line-1: var(--line);
  --line-15: calc(var(--line) * 1.5);
  /* ... */
}
```

Change `--text-base` or `--line-height-ratio` and the entire system recalculates. This ensures perfect vertical rhythm across your entire design.

## Modern CSS Features

Live Wires uses cutting-edge CSS features supported in modern browsers:

- **CSS Cascade Layers** - Explicit specificity control
- **Native CSS Nesting** - No preprocessor needed
- **Container Queries** - Components respond to their container, not viewport
- **Logical Properties** - International-ready by default
- **Fluid Typography** - `clamp()` for smooth responsive scaling
- **Custom Properties** - Variables throughout for easy customization

**Browser support:** Last 2 versions of modern browsers (Chrome, Firefox, Safari, Edge)

## Project Structure

```
├── src/css/
│   ├── 0_config/       # Cascade layer definitions
│   ├── 1_tokens/       # Design tokens (colors, typography, spacing)
│   ├── 3_generic/      # CSS reset
│   ├── 4_elements/     # Semantic HTML defaults
│   ├── 5_layouts/      # Layout primitives (stack, grid, cluster)
│   ├── 6_components/   # UI components (buttons, cards, tabs, toasts, etc.)
│   ├── 7_utilities/    # Utility classes
│   └── main.css        # Main entry point
│
└── public/             # Your prototype (site root)
    ├── index.html      # Your HTML
    ├── fonts/          # Web fonts
    └── img/            # Images
```

**Note:** Each Live Wires installation is a single prototype. The `public/` folder is your site root where you build your HTML.

## Layout Primitives

Instead of traditional grid systems, Live Wires uses compositional primitives:

### Stack
Vertical spacing between child elements:
```html
<div class="stack">
  <h1>Heading</h1>
  <p>Paragraph</p>
</div>
```

### Grid
Auto-responsive grid layout:
```html
<div class="grid grid-columns-3">
  <div>Column 1</div>
  <div>Column 2</div>
  <div>Column 3</div>
</div>
```

### Cluster
Horizontal grouping with wrapping:
```html
<nav class="cluster">
  <a href="/">Home</a>
  <a href="/about">About</a>
  <a href="/contact">Contact</a>
</nav>
```

### Keyboard focus in reels

For a horizontal collection of linked cards, opt in with `reel reel-snap p-025`.
Add `max-w-full` to each linked card. Native scroll snapping aligns cards while
Tab moves through the collection, without JavaScript. Keep each card no wider
than the reel's content area and leave enough physical padding for its outline.
The snap area and trailing space follow `--reel-item-width`.
Default reels keep free scrolling. See the [Reel reference](public/reference/layouts/reel.html)
and [layout manual](public/manual/components/layout.html).

### Dialogs, actions, and responsive tables

Dialog headers support `h2` through `h4`. Direct buttons and button links
in stacks keep their natural width. Use `w-full` when an action should fill
the available width. Empty-state paragraphs and headings share the same styling.

Use `table--hover` to highlight body rows and `table--fixed` for fixed column
layout. For a table that needs horizontal scrolling on narrow screens, wrap it in
`overflow-auto` and set `data-horizontal-scroll` on the table. See the
[table reference](public/reference/components/tables.html).

## Utility Classes

Tailwind-compatible naming where sensible:

### Spacing
```html
<div class="mt-4 mb-2 px-3">
  <!-- Margin-top: var(--line-4) -->
  <!-- Margin-bottom: var(--line-2) -->
  <!-- Padding-inline: var(--line-3) -->
</div>
```

### Typography
```html
<p class="text-lg font-bold measure">
  <!-- Font-size: var(--text-lg) -->
  <!-- Font-weight: bold -->
  <!-- Max-width: 65ch (optimal reading length) -->
</p>
```

### Color Schemes
```html
<section class="scheme-warm p-4">
  <!-- Applies warm color scheme -->
  <h2>Warm Section</h2>
  <p>Content...</p>
</section>
```

## Customization

All design tokens are CSS custom properties defined in `src/css/1_tokens/`:

- **tokens.css** - Baseline, spacing scale
- **typography.css** - Type scale, font stacks, reading measures
- **color.css** - Color palette, semantic colors, schemes

Change these variables to customize the entire system.

## Tailwind Compatibility

Live Wires uses Tailwind-inspired utility class names where it makes sense (`mt-4`, `text-center`, `font-bold`). This gives you:

- Familiar naming for developers who know Tailwind
- IDE autocomplete support
- Option to layer Tailwind on top if needed

But Live Wires is **zero-dependency**. No Tailwind required.

## CMS Integration

Live Wires works great with Craft CMS, Astro, Nuxt, and any template system:

```twig
{# Craft CMS example #}
<article class="stack {{ entry.colorScheme }}">
  <h1>{{ entry.title }}</h1>
  {{ entry.body }}
</article>
```

See `docs/cms-integration.md` for detailed integration guides.

## Philosophy in Practice

### Start with Semantic HTML

```html
<article>
  <h1>Article Title</h1>
  <p>This looks good with zero classes.</p>
  <p>The baseline typography just works.</p>
</article>
```

### Add Classes for Art Direction

```html
<article class="stack-comfortable">
  <h1 class="text-4xl font-bold">Article Title</h1>
  <p class="text-lg measure">Featured paragraph is larger.</p>
  <p class="measure">Regular paragraph.</p>
</article>
```

### Layer Color Schemes

```html
<article class="stack-comfortable scheme-warm">
  <h1 class="text-4xl font-bold">Article Title</h1>
  <p class="text-lg measure">Now with a warm color scheme.</p>
</article>
```

## License

MIT License - see LICENSE file for details

## Author

Travis Gertz - [travisgertz.com](https://travisgertz.com)

## Links

- [GitHub Repository](https://github.com/design-machines-studio/livewires)
- [Original Live Wires Article](https://travisgertz.com/work/live-wires/)
- [Design Machines Studio](https://design-machines.studio)

### Widget references

Use semantic `widget-*` content slots for a heading, flexible content and an optional bottom-aligned footer. Unboxed definition-list metrics use value-only `font-metric` plus optional `--widget-metric-size`, `--widget-metric-weight` and `--widget-metric-width` hooks. Width means glyph width through `font-stretch`, never grid columns; static fonts remain readable. Quiet messages and non-numeric metric states keep ordinary typography.

[Manual](public/manual/components/widgets.html), [narrow/wide reference cases](public/reference/components/widgets.html), and [source comparisons and CSS contract](docs/widget-references.md). Placement, data formatting, entry limits, video/embed settings, editor controls and saved overrides remain application-owned.

### Optional searchable choice controls

Use native selects for short lists. The optional [combobox](docs/combobox.md)
adds local or application-fed remote search to a single native select, preserving
form submission, required validation, disabled fieldsets, reset and HTML fallback.
Load separate `combobox.js`/`combobox.css` assets; fetching and save validation stay
application-owned. See the maintained [manual](public/manual/components/combobox.html)
and [form reference](public/reference/forms/combobox.html).

Hardware loaders: [Ratchet and Torque](docs/loaders.md) work in buttons and loading/save regions. Driver Line is always standalone, centered in a container panel or full-page overlay.

Automatic metric sizing is prepared but unreleased: the shared default adapts to its cell width and formatted-value length, with explicit size overrides preserved. See [the widget contract](docs/widget-references.md).
