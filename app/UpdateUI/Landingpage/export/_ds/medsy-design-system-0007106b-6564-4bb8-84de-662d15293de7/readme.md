# Medsy — Design System

> Medical education, made easy.

Medsy is a calm, **green-on-white** design language: a trusted colour system, a confident single-typeface scale, green-tinted depth, springy motion, and a complete kit of accessible components. Everything is token-driven and ships from one cohesive foundation. The system is meant for building **calm, focused, accessible** product and marketing interfaces.

This project is the canonical source for Medsy's tokens, foundations, components and a marketing UI kit. Link `styles.css` to consume the whole system.

## Source material

- **`uploads/verdant.html`** — the original single-file specimen (pre-rebrand; tokens, base CSS, full component gallery, charts, interaction patterns and an "in action" landing showcase). All foundations here are extracted faithfully from that file. There is no external codebase or Figma; the HTML file is the source of truth.

---

## Brand at a glance

| | |
|---|---|
| **Name** | Medsy |
| **Tagline** | "Medical education, made easy." |
| **Primary** | Forest `#0F6844` |
| **Secondary** | Mint `#5FE8B1` |
| **Text** | Charcoal `#333333` on White `#FFFFFF` |
| **Typeface** | Inter (one family, all roles) |
| **Personality** | Calm · reassuring · clear · alive |

---

## CONTENT FUNDAMENTALS

**Voice.** Calm, confident and human — never hype-y or jargon-laden. Medsy talks about *clarity, calm, focus and trust*. Copy reassures rather than sells. The system describes itself with grounded, sensory words: "a palette that reassures", "type with character", "forms that feel effortless", "motion that delights".

**Person & address.** Speaks to **you** ("Everything you need to build…"), and about the system as **it/we** sparingly. Imperative, action-first CTAs: *Get started, Start free, Explore the system, View components, Watch demo, Get the system, Back to top.*

**Casing.** Sentence case everywhere — headings, buttons, labels. Never ALL-CAPS prose. The one exception is **eyebrows / labels / token names**, which are uppercase Inter with wide tracking (e.g. `01 — FOUNDATION`, `CLICK TO COPY`, `NOW IN PUBLIC BETA`).

**Headlines.** Short, declarative, often with one word emphasised via the gradient text treatment: "Medical education, made easy.", "Built for clarity, **beautifully**". Section titles are a calm noun-phrase + verb: "A palette that reassures", "Surfaces with depth", "Data, tables & pagination".

**Spelling.** British-leaning in prose ("colour", "behaviour") though hex/anatomy stays neutral. Keep "colour" when matching the source voice; American spelling is acceptable in code/comments.

**Eyebrows** number and categorise sections: `01 — Foundation`, `04 — Components`, `16 — Showcase`. Categories used: Foundation, Components, Visualization, Interaction, Standards, Showcase.

**Microcopy** is friendly and concrete: "Send an invite to collaborate on this workspace. They'll receive an email with a magic link.", "This permanently removes the project and all of its data. This action can't be undone."

**Emoji:** none in product UI, docs, or marketing — iconography is line-stroke SVG only (see ICONOGRAPHY). One carve-out: conversational channels (WhatsApp bubbles, push/celebration moments, the social meme format) may use them sparingly, where the medium's vernacular expects it — never more than one per message.

**Numbers & stats** are quiet and earned — used in stat bands ("3× faster launches", "98 components", "100% pure CSS motion"), never as decorative filler.

---

## VISUAL FOUNDATIONS

**Overall vibe.** A bright **white canvas** with forest green as the anchor and mint as the spark. Calm, airy, generous whitespace, soft organic accents. Everything stays "in the green family" — even the grays are tinted.

**Colour.**
- Three core colours carry the system: **Forest `#0F6844`** (primary), **Mint `#5FE8B1`** (secondary), **Charcoal `#333333`** (text), on **White** with **Mist `#F5F5F5`** as the only neutral surface.
- Forest ramps `900 #063a28 → 700 #0b5238 → 600 #0F6844 → 400 #2b805a → 300 #5aa886`. Mint ramps `500 → 400 → 300 → 200 → 100 → 50` (very pale tints used as fills/hover states).
- **Pastel sparks** — peach, coral, lilac, butter, sky — appear *sparingly* as accents (chips, blobs, decorative gradients), never as primary UI colour.
- **Never gray.** Hairlines and shadows are always **green-tinted** (`rgba(15,104,68,…)`), so borders and depth read as part of the warm system rather than a cold neutral.

**Type.** **Inter** carries the voice, in three roles; hierarchy comes from **weight, scale and letter-spacing**, never from mixing display faces. `--f-display` = Inter 700–900 with tight negative tracking (`-0.03em`/`-0.04em`); `--f-body` = 400–600; `--f-caps` = uppercase Inter with wide tracking (`0.18em`–`0.28em`) for eyebrows, section labels and table headers. Base body is 17px, line-height 1.6, with a subtle `-0.011em` tracking. Display headlines set very tight (`line-height: ~0.98`). **Nothing is set below 11px** — `--fs-micro` is the floor for the whole micro-label tier (table headers, chart axis labels, badges, timestamps, flags).

**Any number that shares a column with another number, or changes in place, needs `tabular-nums` — and stays in Inter.** This was measured, not assumed: at 24.8px/800, `111111` and `000000` both render **94.86px** with `font-variant-numeric: tabular-nums`, against a 38px drift without it. Inter ships real tabular figures, so the brand face holds a column perfectly — the `.figs` helper is the whole fix. Two corollaries: **monospace is for literals, not for alignment** (swapping figures to `--f-code` puts a foreign face inside charts, KPI readouts and data tables — a visible identity break for no alignment gain), and a `tabular-nums` declaration is only inert if the family it lands on lacks the feature, so measure before you distrust it — `ch` widths are meaningful on a tabular element (`1ch` is the digit advance) and meaningless on proportional figures.

A fourth role is deliberately **not** Inter: `--f-code` is a real system-monospace stack for **literal strings** — code, keyboard shortcuts, IDs, hex. It reads as "this is a literal", which is why it is *not* the answer for figures: a proportional face made two stacked sliders end at different x, but the fix there is `tabular-nums` (the `.figs` helper), not a different family. Pair `--f-code` with `tabular-nums` via `.mono` when a literal contains digits. `--f-mono` is the historical alias of `--f-caps` — it was never monospace despite the name, and nothing in the system still reaches for it; use `--f-caps` (labels), `.figs` (figures) or `--f-code` (literals).

**Spacing & layout.** A strict **4px rhythm** (`--s-1: 4px … --s-9: 96px`). Content max-width `1180px`; fluid gutter `clamp(20px, 5vw, 64px)`. Four breakpoints: 640 / 768 / 1024 / 1280.

**Radii.** Soft and generous: controls/inputs `12px`, default `18px`, cards `28px`, hero/feature panels `40px`, pills fully round. Buttons are always pills.

**Backgrounds.** Predominantly clean white. Depth is added with: soft blurred **colour blobs** (mint, forest-300, lilac, peach at low opacity, `blur(60px)`), a faint **grain overlay** (multiply, ~0.5 opacity), and subtle **dot-grid / line-grid** textures. Coloured sections use the signature gradients (forest→mint) or the deep midnight-forest gradient. No photography in the core system; imagery, when present, would skew warm and bright.

**Gradients.** Signature is **`--grad-primary`** forest→mint (`135deg, #0F6844 → #1a875a → #5FE8B1`). Also: `--grad-deep` (midnight forest, for dark bands/footers), `--grad-spark` (mint→sky→lilac), `--grad-mint`, `--grad-peach`, `--grad-lilac`, `--grad-soft` (near-white mint wash for section backgrounds).

**Elevation / shadows.** Five steps, **all green-tinted**: `xs` (hairline lift) → `lg` (big floating panels), plus a special `--shadow-mint` glow for mint elements. Shadows are long and soft (large negative spread, e.g. `0 16px 38px -14px rgba(15,104,68,.22)`).

**Cards.** White surface, `1px` green hairline border, `28px` radius, `shadow-sm` at rest. Interactive cards **lift `-7px`** on hover with `shadow-md` and a **mint border glow**. Variants: glass (translucent blur), gradient (forest→mint), deep (midnight). Icons sit in a 50px mint "icon-chip" with a soft rotate on hover.

**Borders.** Always green-tinted hairlines: `--line` (12% forest), `--line-soft` (7%), `--line-mint` (45% mint) for active/hover emphasis. Inputs use `1.5px` borders.

**Motion.** Springy and confident, and named by **intent** so every component reaches for the same timing for the same job. Primary easing is **`--ease-standard`** `cubic-bezier(.16,1,.3,1)` (fast-start, gentle-settle — tints, fades, slides); **`--ease-spring`** `cubic-bezier(.22,1,.36,1)` adds overshoot for press/lift; **`--ease-emphasized`** `cubic-bezier(.65,0,.35,1)` carries morphs/reorders; **`--ease-exit`** `cubic-bezier(.4,0,1,1)` leaves quickly. (The original `--out` / `--spring` / `--inout` primitives still resolve to these.) Durations climb with the size of the change and stay inside **120–600ms**: `--dur-press` 120 → `--dur-hover` 180 → `--dur-control` 300 → `--dur-overlay` 420 → `--dur-entrance` 550. Signatures: buttons lift `-2px` on hover + a light sweep on primary; press on click; cards lift; floating-label inputs; reveal-on-scroll (fade + 28px rise, layout-preserving); springy modal/drawer entrances. Everything animates transform/opacity and respects `prefers-reduced-motion`.

**Hover states.** Lift (translateY up) + deeper shadow + border shifts to mint. Soft/ghost buttons deepen their mint fill. Links tint to forest with a mint-100 pill background.

**Quiet button variants are distinguished by method, not degree.** `.btn-soft` is tinted at rest (mint fill + mint rim), `.btn-outline` is rimmed at rest (white fill + `rgba(forest,.32)`), and `.btn-ghost` carries **no chrome at all** — it is identified by its forest label, the standard text-button pattern. That is deliberate: a ghost with a tint becomes `.btn-soft`, and a ghost with a readable rim becomes `.btn-outline`. Don't give ghost a resting border to "help" it — a hairline faint enough to stay ghostly (`--line-soft` is 1.11:1 over white) is invisible anyway. Instead, place it correctly: **ghost belongs next to a filled primary**, where proximity and weight group the pair; for a lone quiet control on a busy surface use `.btn-outline` or `.btn-soft`.

**Press states.** Every interactive surface answers a press, because hover is not feedback on a touch screen — a control that only responds to hover feels dead under a finger. One vocabulary, applied system-wide: small controls sink (`translateY(1px) scale(.94–.97)`), lifted cards press back **through** their lift (`translateY(-2px) scale(.995)`), data cells dip in place (`scale(.85–.9)`), and chart marks darken (`brightness(.94) saturate(1.08)`). Presses are **instant by design** — no transition — so the response lands on touch-down instead of easing in after it. Each stylesheet carries its own `PRESS STATES` block next to the components it serves.

**Palette vs semantic.** Palette tokens (`--forest-900`, `--mint-200`, …) are for **fills and decoration only**. Text colour always comes from a **semantic** token — `--text-strong`, `--text-body`, `--text-muted`, `--on-brand` — because only those flip with the theme. A palette value used as a text colour is the single most common way a page breaks in dark mode: it stays dark on a dark canvas.

**An inline style cannot be theme-patched.** `themes.css` fixes up a handful of white-on-forest glyphs in the dark scope, and that only works for values set in a **stylesheet**. `Avatar` set `color:'#fff'` in its `style` prop, which beats any un-`!important` rule — so the dark-theme fix for avatars was dead code for three releases while avatars rendered at ~2:1. If a component writes a colour inline, the **token has to be inline too** (`var(--on-brand)`, `var(--on-dark-text)`, `var(--text-on-inverse)`), because nothing downstream can correct it. The same applies to SVG paint: a hardcoded `#fff` hairline between pie slices or around a radar vertex is a bright scratch on a dark canvas — those take `var(--surface-card)`.

**Brand marks on themed pages.** The standard icon and wordmark are forest-stroked and vanish on dark surfaces. Render **both** marks and let the theme choose: `class="mark-onlight"` on the standard mark, `class="mark-ondark"` on the reversed (`-white`) one. Never ship a single forest lockup onto a page that can go dark.

**Contrast floor.** Every text token is AA on every surface the system pairs it with — `--ink-faint`, the micro-label ink, clears 5:1 on white, mist and the mint tints, and `--on-brand` carries the ink that sits on a brand fill (it flips near-black in dark theme, where forest brightens). Two rules follow from measurement, not taste: **never print a value on a continuous colour ramp** (a mint→forest blend has a mid-tone band where neither white nor forest-900 reaches AA — HeatMap bins to five discrete, contrast-checked steps instead), and **never set a label on a mid-tone tint** (specimen step numbers sit under their swatch, not on it).

**Pointer targets.** Nothing interactive is smaller than **24×24** (WCAG 2.2 · 2.5.8), and the target is measured on the element that actually receives the pointer — not on what looks big. Two traps the system has already hit: a range input's thumb overflows its box visually but pointer events **clip to the input**, so an 8px rail is an 8px drag target (the Slider paints its rail on real `.v-slider-rail`/`.v-slider-fill` elements with the input laid over them as a transparent 24px band); and a thin rail inside a generous row is still a thin target (the VideoPlayer scrubber keeps its 5px rail and gets a 24px `::before` hit band). Where a control must stay visually small — the HelpTip `?` dot, a tag's remove ✕ — expand the target with a transparent `::after` band rather than growing the glyph.

**Never hide an answer with CSS alone.** `backface-visibility`, `opacity:0`, `max-height:0` and `overflow:hidden` hide things from the **eye only** — the text stays in the accessibility tree, in find-in-page, in copy-paste and in view-source. For a teaching system that is a correctness bug, not a polish issue: **MCQ** does not render its rationale until the learner has answered, and **Flashcard**'s turned-away face is `aria-hidden` + `inert`. The corollary for *state*: answering an MCQ sets `aria-disabled`, never `disabled` — `disabled` destroys focus at the moment of feedback and drops the options out of the tree, so the learner can no longer read them against the rationale.

**Reveal by height, never by cap.** Collapsible surfaces animate `grid-template-rows: 0fr → 1fr` (with `min-height:0` on the inner child), which resolves to the content's own height. A `max-height` cap silently truncates anything taller than the number you guessed — `.mcq-rationale` lost every explanation over 600px this way. Likewise, a flip card stacks both faces in **one grid cell** so it sizes to the taller face instead of clipping at a fixed height.

**Focus.** Highly visible and accessible: `2px solid forest` outline + `5px` mint focus-ring halo (`rgba(95,232,177,.4)`). Built into the tokens, not bolted on. Overlays (Modal, Drawer, CommandPalette) move focus into the panel on open — deferred past the visibility flip, **verified to have landed, and retried on animation frames (settling the panel's entrance animations) when it hasn't**: a frozen animation clock (hidden tab, automation) can pin the panel's entrance transition at `t=0` so its descendants compute `visibility:hidden` and refuse focus, and a blind fixed delay fails silently there — restore it to the trigger on close, and close on `Esc`; dialogs carry `role="dialog"` + `aria-labelledby`. Tabs are a proper `tablist`/`tabpanel` pair with arrow-key navigation and roving `tabindex`. **Menu** follows the WAI-ARIA menu-button pattern — ArrowDown/Up open and walk the items (wrapping), Home/End jump, Esc and selection return focus to the trigger — and **ConfidenceMeter** is an arrow-key radiogroup. Every closed popover surface (Menu, Popup, Popover, HoverCard, HelpLauncher) goes `visibility:hidden`, so invisible controls can never catch keyboard focus. Reduced-motion is honoured globally (all transitions/animations collapse under `prefers-reduced-motion: reduce`). *Caveat:* the CSS Tooltip positions with `::after`, so it can be clipped inside `overflow:hidden` containers — use it in flowing text, not inside tight cards.

**A preference query that overrides a *token* must be declared in the scope that wins.** `prefers-contrast` lived in `base.css` on `:root`, while `tokens/themes.css` — imported last — re-declares `--line`/`--ink-soft` inside `[data-theme="dark"]` at equal specificity. The light-theme override lost every time, so the preference was **inert on both night themes**. Token-overriding preference blocks therefore need a mirror in `themes.css`, and the two lists must cover the **same tokens**.

The distinction matters, because most preference blocks are *not* like this: a block that sets a **property** under a component selector (`transition:none`, `animation:none`, `border-width:2px`) has nothing competing with it, so it belongs beside the component it modifies. That is why ~25 `prefers-reduced-motion` blocks live throughout the component sheets and only `prefers-contrast` needs the mirror. The test is "token or property?", not "which file?".

**Override the source token, not the alias.** Both themes declare `--text-muted: var(--ink-soft)` and `--text-faint: var(--ink-faint)`. `prefers-contrast` originally raised `--text-muted` *directly* and left `--ink-soft` alone — which strengthened the components reading the alias and silently skipped the many that read `var(--ink-soft)` itself. Raising the source token reaches both.

**Transparency & blur.** Used for glass surfaces and overlays: nav blurs on scroll (`backdrop-filter: blur(18px)`), modal scrims use a forest-tinted blur (`rgba(6,58,40,.36)` + `blur(7px)`), glass cards blur 16px. Users who enable **Reduce transparency** (macOS/iOS/Windows) get solid surfaces instead — `@media (prefers-reduced-transparency: reduce)` swaps every glass/scrim blur for an opaque fill + hairline, so separation is kept without the blur.

**Corner radii / capsules.** Pills (`--r-pill`) for all buttons, badges, chips and tags. Larger surfaces use the 28–40px family. Protection comes from capsules (pill chips on imagery) rather than gradient scrims.

---

## ICONOGRAPHY

- **Style:** clean **line / stroke** icons, drawn on a 24×24 viewbox, `fill: none`, `stroke: currentColor`, **stroke-width ~1.8–2.2**, with **round line-caps and joins**. This is a Lucide/Feather-style set. Strokes inherit `currentColor` so icons take the forest/mint/ink of their context.
- **Built-in set:** the **`Icon`** component (`components/icons/`) ships ~125 curated glyphs in this idiom — navigation, data/charts, **medical & health** (stethoscope, heart-pulse, pill, syringe, microscope, dna, brain, virus, test-tube, thermometer…), **education** (graduation-cap, book-open, quiz, atom, calculator, trophy…), people, objects and modern UI (settings, share, upload, camera, mic, wand, bot…). Use `<Icon name="trending-up" />`; size via `size`, colour via the parent. `IconNames` lists every glyph. This is the default for all in-product and slide iconography.
- **Delivery:** inline SVG (no icon font). Icons live in mint "icon-chips" on cards, inside buttons at `1.05em`, in stat tiles and process steps, and in menu rows at `17px`.
- **Need a glyph that isn't in the set?** Drop in a **[Lucide](https://lucide.dev)** SVG — same 24px grid, stroke weight and rounded caps, so it sits seamlessly beside the built-in set.
- **Emoji:** never used.
- **Unicode glyphs:** not used as icons. The one carve-out is the **delta pair `▲` / `▼`**, which is typographic notation rather than iconography: it sets inline with the figure it qualifies (`.v-stat-delta`, `.v-statcard-delta`, chart tooltips) at the figure's own size and weight, where a 24px stroke icon cannot. Anywhere a glyph would stand alone as a symbol, use `Icon` (`trending-up` / `trending-down`).
- **No icon font** is used; everything is SVG.

---

## BUILDING SLIDES, CHARTS & INFOGRAPHICS

Medsy is built to make **on-brand decks and data stories**, not just app UI.

- **Decks:** start from the **Slide deck** template (`templates/deck/`) — a 16:9 deck (deck_stage) with title, agenda, section divider, content cards, **bar chart**, **donut metrics**, **process**, **timeline**, **comparison**, **capabilities grid**, stats, quote and closing slides. Slides are plain editable markup at the 1920×1080 canvas scale — change the copy and numbers in place. Keep one accent background (deep-forest gradient) for section/stat/closing slides; everything else stays on white.
- **Charts:** `BarChart` (categories), `LineChart` (trends), `Donut` (proportion), `ProgressRing` (progress to goal), `Radar` (multi-axis profile). All animate in on mount and pull colour from the gradient/mint tokens.
- **Infographics:** `StatHighlight` (big-number stat band), `ProcessSteps` (numbered how-it-works), `Timeline` (dated roadmap), `Comparison` (plan/option columns). Compose with `Icon` chips and `Card` surfaces.
- **Icons:** use the `Icon` component everywhere (`<Icon name="rocket" />`). Never emoji.
- **Scale rule:** in the deck's fixed 1920 canvas, size with explicit px (the deck slides already do). In responsive contexts (dashboards, the slide specimens) the `patterns.css` classes are clamp-based and size themselves. The slide specimens in `ui_kits/slides/` show the components composed at 1280×720.
- **Less is more:** one chart or one infographic per slide; let it breathe. No decorative numbers or icons that don't carry meaning.

---

## VISUAL FOUNDATIONS — quick token reference

| Concern | Tokens |
|---|---|
| Core colour | `--forest`, `--mint`, `--ink`, `--white`, `--mist` |
| Ramps | `--forest-{300..900}`, `--mint-{50..400}` |
| Sparks | `--peach`, `--coral`, `--lilac`, `--butter`, `--sky` |
| Status | `--danger` + `--danger-ink`/`--danger-soft`/`--danger-line`; `--info-ink`/`--info-line`; `--warn-ink`/`--warn-line` — every tone carries an ink and a hairline |
| On brand | `--on-brand` (ink on a `--forest` fill — white in light, near-black in dark), `--on-dark-*` (on deep-forest bands) |
| Lines | `--line`, `--line-soft`, `--line-mint` |
| Glass | `--glass-rim` (lit edge of a glass panel), `--shimmer` (skeleton sweep), `--surface-glass` (frosted bars and `.card-glass` — flips dark; never hardcode translucent white) |
| Gradients | `--grad-primary`, `--grad-bar` (vertical, for bars — a 135° ramp renders differently at every bar height and implied a category difference), `--grad-text` (clipped-to-glyph headlines — capped for contrast on white), `--grad-deep`, `--grad-spark`, `--grad-mint`, `--grad-soft`, `--grad-peach`, `--grad-lilac` |
| Type | `--f-display` / `--f-body` / `--f-caps` (Inter) + `--f-code` (real monospace, literal strings only); `.figs` = Inter's tabular figures, for any number that holds a column; `.mono` = `--f-code` + tabular; `--f-mono` = deprecated alias of `--f-caps`, unused in the system; `--fw-*`, `--fs-*` (incl. `--fs-micro`, the 11px floor), `--ls-*` |
| Spacing | `--s-1 … --s-9` (4px rhythm) |
| Radii | `--r-sm`, `--r`, `--r-lg`, `--r-xl`, `--r-pill` |
| Shadows | `--shadow-xs … --shadow-lg`, `--shadow-mint` |
| Motion | easings `--ease-standard` / `--ease-spring` / `--ease-emphasized` / `--ease-exit`; true springs `--spring-bounce` / `--spring-snap` (`linear()` physics); durations `--dur-press` → `--dur-entrance` → `--dur-reveal`, all scaled by one `--motion` dial (raw `--spring`/`--out`/`--inout`, `--dur-fast…slower` underneath). **Every one-shot duration in the system is a token** — nothing is hardcoded, so the dial moves the whole system |

---

## INDEX / MANIFEST

**Root**
- `styles.css` — entry point; `@import`s everything below. **Link this one file.**
- `base.css` — reset, base elements, focus ring, typographic helpers (`.eyebrow`, `.grad-text`, `.blob`, grids).
- `components.css` — the component classes (`.btn`, `.card`, `.pill`, forms, table, modal, toast, spinner, …) the React primitives apply.
- `patterns.css` — higher-order building blocks: icon utility, bar/line charts, and infographic primitives (stat, process, timeline, comparison). Token-driven and scale-flexible (dashboard cards → 1920px slides).
- `readme.md` — this guide.
- `SKILL.md` — Agent-Skills-compatible entry for using Medsy in Claude Code.
- `changelog.md` — version history; the v9.4 entry is the full accessibility & theme-integrity audit.
- `patterns.css` / `prose.css` / `learning.css` / `controls.css` — chart + infographic + image blocks; long-form lesson/article styling (`.prose`, `callout`, `key-term`, `hy-tag`); the MCQ + Flashcard styles; and the extra form-control classes (all imported by `styles.css`).

**`tokens/`** — `colors.css`, `typography.css`, `spacing.css`, `effects.css` (shadows + motion: springs, `--motion` scale), `themes.css` (**dark** `[data-theme="dark"]` + **OLED** `[data-theme="oled"]` + **density** `[data-density="compact"]`), `fonts.css` (Inter self-hosted as variable TTF, weights 100–900 + italic, OFL-licensed — no CDN dependency), and `tokens.dtcg.json` — a generated **W3C DTCG token export** (135 base tokens with dark values under `$extensions.medsy.dark`) for Figma / Style Dictionary interop.

**`assets/`** — `medsy-logo.jpg` (primary lockup), `medsy-icon.svg`/`.png` (emblem, transparent), `medsy-wordmark.svg`/`.png` (name), `medsy-icon-white.svg`/`.png` + `medsy-wordmark-white.svg`/`.png` (reversed marks — **always use these on forest/dark surfaces**; the standard marks’ forest strokes vanish on dark), `medsy-lockup.jpg` (with tagline), `favicon.svg` (auto-flips white in dark browser UI). **Lockups are composed from assets**: icon + wordmark images side by side (wordmark ≈ 0.65× icon height) — never typeset “Medsy” in a text font beside the mark.

**`guidelines/`** — foundation specimen cards (Design System tab): colours (core, scales, sparks, gradients, semantic, **dark theme**, **live contrast matrix**), type (families, scale, weights), spacing (scale, radii, elevation, **density modes**), brand (logo, motion, atmosphere, accessibility, iconography, voice & tone).

**`components/`** — React primitives, grouped. Each has `.jsx`, `.d.ts`, `.prompt.md`, and a `@dsCard` HTML per group:
- `core/` — **Button**, **Card**, **Badge**, **AnnouncementBar** (site-wide strip with CTA + dismiss)
- `forms/` — **Input**, **Checkbox**, **Switch**, **Select**, **SearchBar**, **Combobox** (searchable dropdown), **MultiSelect** (multiselect dropdown), **CheckboxGroup** (multiselect checkboxes), **RadioGroup**, **SelectableCard** (selection box), **CopyField** (read-only value + one-tap copy)
- `interactive/` — **Accordion**, **Menu**, **Progress**, **Tooltip**, **KbdShortcut** (platform-aware key caps)
- `feedback/` — **Alert**, **Toast**, **Spinner**, **Skeleton**, **EmptyState**, **NotificationCenter** (bell + unread badge + panel)
- `navigation/` — **Tabs**, **Breadcrumbs**, **Stepper**, **Pagination**
- `data/` — **Avatar**, **Table**, **AvatarGroup** (overlapping stack + “+N” chip), **Rating** (stars — display or interactive)
- `overlay/` — **Modal**, **Drawer**, **Popup** (general-purpose popover/popup — forms, action menus, filters; click or hover)
- `command/` — **CommandPalette** (⌘K launcher)
- `icons/` — **Icon** (~125 curated stroke glyphs across medical, education & modern UI) + `IconNames`
- `charts/` — **Donut**, **ProgressRing**, **Radar**, **BarChart**, **LineChart**, **Sparkline**, **GaugeChart**, **HorizontalBarChart**, **WaffleChart**, **PieChart** (multi-slice/donut), **FunnelChart**, **ScatterPlot**, **AreaChart** (stacked/overlaid trend), **StackedBarChart** (composition across categories) — plus **VizKit**, the shared interaction plumbing (`useViz` hover/keyboard hot-datum state, `VizTip` tooltip chip, `useCountUp`, `vizStagger`) that gives every chart — and custom ones — the same behaviour. Choosing a chart: proportion of a whole → Donut; progress to a goal → ProgressRing (or Progress bars); profile across 3–8 dimensions → Radar; compare categories → BarChart; a trend over time → LineChart; a single headline number → a `StatHighlight`. Prefer the simplest form that answers the question at a glance.
- `infographic/` — **StatHighlight**, **ProcessSteps**, **Timeline**, **Comparison**, **StatGrid**, **Checklist**, **ProgressList** — narrative building blocks for slides and dashboards.
- `controls/` — **Slider**, **SegmentedControl**, **FileDropzone**, **TagInput**, **DatePicker** (input-trigger or inline month calendar)
- `media/` — **ImageFrame** (brand image treatment + placeholder), **VideoPlayer** + **AudioPlayer** (brand player chrome) + abstract `v-backdrop-*` motifs
- `learning/` — **MCQ** (single-best-answer question with rationale) + **Flashcard** (flip + spaced-repetition) — medical-education product components
- `diagrams/` — **FlowChart** (flow / workflow / data-flow / decision tree), **SwimlaneFlow**, **MindMap** (mind / concept / spider), **BubbleMap** (spider/bubble), **BraceMap**, **MatrixDiagram** (2×2), **HeatMap** (five contrast-checked bins — never a continuous ramp under a value), **TimelineMap** — node/connector & relationship diagrams for slides, docs and teaching
- `guidance/` — **Popover** (click popup/popover), **HoverCard** (hover-triggered rich popover with fields/actions), **HelpTip** (inline `?` help), **Walkthrough** (spotlight product tour / run-through), **Briefing** (first-run how-it-works panel), **HelpLauncher** (fixed help tab) — on-screen help & onboarding (with **Tooltip** in `interactive/`)
- `ai/` — **AiPrompt** (ask-AI composer), **AiAnswer** (assistant response with sources + actions, streaming state), **AiBadge** (sparkle pill) — AI-feature elements
- `showpieces/` — pattern classes rather than React: `.v-statcard` (sparkline stat + delta), `.v-cta-panel` (glow CTA), `.v-testimonial` (quote spotlight), `.v-feature-tile` (hover-accent tile) — hero-grade compositions for marketing surfaces
- `clinical/` — **RetentionHeatmap** (Anki-style review-activity grid + streak), **CaseStepper** (clinical vignette walkthrough with decision points), **ExamTimer** (countdown ring + pace chip), **ConfidenceMeter** (1–5 confidence rating that feeds SRS), **ScoreReport** (headline score + percentile + subscore bars), **LabPanel** (reference-range labs with automatic L/H/OK flags), **RxCard** (drug reference card), **OsceChecklist** (skills-station checklist with critical flags) — the med-ed layer no generic kit ships

**`ui_kits/`** — full-screen product recreations:
- `marketing/` — the Medsy marketing landing page (hero, features, stat band, testimonial, footer CTA), composed from the primitives.
- `slides/` — standalone 16:9 slide specimens (charts, metrics, process) built from the components; these populate the **Slides** group in the Design System tab. Shared frame in `slides.css`.

**`templates/`** — copyable starting scaffolds (shown in the consuming project's picker), each loading the system via its own one-line `ds-base.js`: **deck** (16:9 slide presentation — 42 layouts: charts (bar, line, donut, funnel), big number, data table, mind map, before/after, team with droppable headshots, clinical, dark-mode and mobile slides, plus agenda, roadmap, versus, photo-stat, quote-wall, manifesto, full-bleed, gallery, impact, takeaway, dark-data, number-reveal, photo-grid and kicker showpieces — with auto-numbered footers and reduced-motion-safe entrance animations), **social** (Instagram & social kit at ½ export scale — 9 feed posts, 4-frame educational carousel with light and dark-foil covers, 5 stories, Reels/TikTok + testimonial reel covers, LinkedIn post, X quote card, YouTube thumbnail, profile banner), **documents** (print-ready US Letter set — annual-report cover, part divider, whitepaper cover, executive brief, case study, data sheet, table of contents, chapter opener, one-pager, proposal & pricing, newsletter, letterhead memo, certificate, back cover), **whatsapp** (12 branded WhatsApp message templates — reminder, welcome, OTP, progress, completion, event, re-engagement, receipt, referral, quiz, content drop, exam day — plus a full conversation flow in a chat frame), **creative** (posters, banners & campaign creatives — 5 print posters, billboard / transit / 6-sheet OOH, 4-size IAB display-ad set, 3 announcement graphics, 3-piece event set), **business-cards** (six luxury front/back pairs — blind emboss + mint foil, deep-forest foil sheen, OLED night glow, 810gsm duplex with mint core edge, brand-motif pattern back, classic swatch strip; 85×55mm with bleed/finish specs), **pricing** (tiers + billing toggle + comparison + FAQ), **article** (long-form prose.css showcase), **faculty-dashboard** (cohort analytics for course leads), **help-center** (searchable support home), **onboarding** (3-step first-run wizard), **changelog** (release-notes timeline), **search** (results with tabs + refine rail), **status** (service health — uptime bars, incident timeline), **careers** (mission, values, roles, hiring process), **library** (course catalog with mastery rings + locked tier), **account** (in-app billing — plan, payment, invoices), **press** (brand assets, facts, usage rules), **landing-page** (hero, features, stats, footer CTA), **marketing-site** (the full interactive Medsy marketing page), **dashboard** (stat cards, donut + ring charts, data table), **app-shell** (sidebar + topbar chrome), **lesson** (course player), **quiz** (MCQ runner with a live multi-question loop), **learner-dashboard** (sidebar + topbar product chrome), **report** (printable data report), **og-image** (1200×630 social card), **auth** (sign-in with brand panel), **settings** (account page with working dark-theme + density toggles), **email** (9-email table-safe kit: streak reminder, welcome, newsletter digest, weekly progress report, course completion, event invite, product announcement, re-engagement, receipt), **error-states** (404 / empty / offline), **mobile** (eight iPhone screens in device frames: home, lesson, quiz, review grading, streak calendar, profile, Pro paywall, streak celebration).

### Interactive data-viz ("every datum answers back")

Every chart and diagram shares one interaction vocabulary, driven by `VizKit`:

- **Hover / focus** — pointing at any datum (bar, point, slice, cell, stage, node, branch) pops a dark **tooltip chip** (mono-caps label, display-weight value, share/delta sub-line, segment breakdown rows) anchored to the datum and clamped inside the chart; the hovered datum highlights while siblings soften to ~40% and desaturate. Diagrams light up their **connectors** (mind-map beziers, swimlane hand-offs, bubble spokes, flowchart stems) instead.
- **Keyboard** — multi-datum charts are one tab stop: arrows walk the datums (wrapping), Home/End jump, Esc dismisses; a polite live region announces each datum. Single-value charts (Donut, Ring, Gauge, Waffle) show their tip on focus. Sparklines stay out of the tab order.
- **Reveal-once entrances** — bars grow, lines draw, arcs sweep with a count-up number, pies swing, cells cascade, nodes rise in sequence — replayed once when the chart first scrolls into view. Base render is always the **final state**, so print, PDF export, screenshots, no-JS and `prefers-reduced-motion` always show finished charts (`@media print` also hard-disables the layer).
- **Opting out** — every chart takes `interactive={false}` for a fully static render.

### Micro-interactions ("everything answers the hand")

Beyond data-viz, every component carries built-in feedback — shared keyframes (`vd-pop-in`, `vd-rise-in`, `vd-grow-x/y`, `vd-shake`, `vd-pulse-ring`, `vd-menu-in`, `vd-dot-pulse`) live in `components.css`:

- **Status announces itself** — alerts and banners rise in with their icon popping and accent bar drawing down; toasts pop their status dot; modal icons spring in with the dialog.
- **Controls confirm the touch** — buttons press and sweep light, checkboxes/radios/switches spring, segmented options and pagination pops, tags & multiselect chips pop in as they're added, SRS grade buttons lift and press, the kbd cap physically depresses, dropzone icons lift on approach and swell over a drag.
- **Structure glides** — the Tabs indicator is a real element gliding between tabs on a spring with cross-fading panels; menus cascade their items; steppers pulse the active step and draw their connectors; avatar stacks fan out on hover with the hovered face lifting.
- **Learning feels right** — a correct MCQ answer settles with an assured pop, a wrong one shakes it off; flashcards peek open a few degrees on hover before you commit to the flip.
- **Numbers earn attention** — StatHighlight and StatGrid count numeric values ("12,480", "98.2%", "$48k") up from zero on first reveal, staggered across a grid; `countUp={false}` opts out. `.progress.is-live` adds a working sheen; `.pill.is-live` breathes its status dot.
- **Everything degrades** — all of it collapses under `prefers-reduced-motion: reduce`, and entrance keyframes animate *from* hidden so print/PDF/no-JS always render the finished state.

### Dark theme, OLED & density

- **Dark** — `<html data-theme="dark">` (any subtree works). Re-tuned, never inverted: forest brightens to a mint-leaning accent, mint tints become deep-green surface tints, hairlines glow translucent mint, shadows go true-black, pastel spark chips stay light. Toggle on the docs page and in the settings template (persisted as `medsy-theme`).
- **Density** — `<html data-density="compact">` tightens type (17→16px), the spacing scale and high-frequency controls (buttons, inputs, cells, menus). Reading surfaces (prose, MCQ, flashcards) intentionally stay comfortable.
- **Contrast** — the "Contrast matrix" card computes WCAG ratios live from resolved tokens for every text×surface pair in both themes.
- **OLED** — `<html data-theme="oled">`: the night-ward accents on a true-black canvas; surfaces keep a whisper of green, hairlines carry the depth. Battery-friendly on OLED displays.
- **Wide gamut** — on P3 displays `@media (color-gamut: p3)` lifts mint fills and the signature gradients outside sRGB (OKLCH).
- **Theme Lab** — `guidelines/theme-lab.html` (also embedded in the docs page): a live token editor — OKLCH brand hue, chroma, radius scale, motion scale, light/dark/OLED, density — with one-click export as CSS overrides or DTCG tokens.json.

> **Namespace:** components are exposed at `window.VerdantDesignSystem_000710.<Name>` in `@dsCard` HTML (load `_ds_bundle.js`). Consuming projects import them by name.
