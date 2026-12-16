# Typography system

One typeface for the whole portfolio: **Figtree** (variable, regular and italic).
Spacing is airy, the "Michelle spacing": body text gets +0.01em letter spacing, headlines sit at 0.
Never introduce another font or a size that is not on this list.

| Role      | Class        | Size  | Weight | Line height | Spacing | Case      | Use for |
|-----------|--------------|-------|--------|-------------|---------|-----------|---------|
| Display   | `.t-display` | 56px  | 500    | 1.05        | 0       | as typed  | Homepage name only |
| H1        | `.t-h1`      | 32px  | 500    | 1.15–1.3    | 0       | as typed  | Page titles: case study title, About headline |
| H2        | `.t-h2`      | 24px  | 500    | 1.3         | 0       | as typed  | Section headings, footer "Let's work together" |
| H3        | `.t-h3`      | 20px  | 500    | 1.3         | 0       | as typed  | Project card titles, subsection and card titles |
| Lead      | `.t-lead`    | 18px  | 400    | 1.6         | +0.01em | as typed  | Hero intro, opening paragraphs |
| Body      | `.t-body`    | 16px  | 400    | 1.6         | +0.01em | as typed  | All paragraphs, nav links |
| Small     | `.t-small`   | 14px  | 400    | 1.5         | +0.01em | as typed  | Secondary text, captions, footer links, polaroid labels |
| Eyebrow   | `.t-eyebrow` | 14px  | 500    | 1.4         | 0.08em  | UPPERCASE | Section eyebrows (THE CHALLENGE), page eyebrows |
| Label     | `.t-label`   | 12px  | 500    | 1.4         | 0.08em  | UPPERCASE | Small labels, footer column headings |
| Caption   | `.t-caption` | 12px  | 400    | 1.5         | +0.01em | as typed  | Fine print, copyright |
| Callout   | `.t-callout` | 18px  | 500    | 1.6         | +0.01em | as typed, *italic* | Key Opportunity, How Might We, quotes |
| Stat      | `.t-stat`    | 40px  | 500    | 1.1         | 0       | as typed  | Big numbers in metric cards |
| Statement | `.cs-outcome`| 28px  | 400    | 1.6         | +0.01em | as typed  | Outcome statement cards |
| Index     | `.cs-num`    | 14px  | 400    | 16px        | +0.01em | as typed  | Numbers 01, 02, 03 (color #8B92A0) |

Spacing (every gap comes from this list; tokens `--space-*` in tokens.css)
| Between                         | Space |
|---------------------------------|-------|
| Eyebrow and heading             | 8px   |
| Heading and first paragraph     | 16px  |
| Paragraph and paragraph         | 16px  |
| Small label and its text (cards)| 8px   |
| Text block and image/cards      | 32px  |
| Card and card                   | 16px  |
| Inside a card (padding)         | 24px  |
| Section and section             | 120px |

Case studies apply the header rhythm automatically (CaseStudy.astro spacing pass on desktop).

Rules
- Eyebrows are always UPPERCASE and are the only text in the project accent color (pink, green, blue...). Numbers, stats, labels and links stay neutral.
- Italic is only for callouts and quotes. Emphasis inside a sentence uses weight 500, not italic.
- Text colors: strong `#1A1A1A`, body `#4A4A4A`, muted `#6B7280`. Case study eyebrows use their project color.
- Mockup UI drawn inside case studies (phones, browser frames) keeps its own small sizes; this system covers the page text around it.
- Tokens live in `tokens.css` (`--type-*`, `--lh-*`, `--tracking-*`); classes live in `global.css`.

## Hero and About headline (soft rose family)

- Homepage hero: one big left-aligned sentence, `clamp(30px, 3.5vw, 50px)`, weight 400, line-height 1.25, in `--rose-ink`. Name, "product designer" and "a little easier" are mulberry (`--accent`); the two phrases are italic, the name is upright. Glyphs (bow, bunny) are `aria-hidden` and use `--rose-glyph`.
- "Previously at" row: 18px lead size in `--rose-text`, names in mulberry weight 500, hairline `--rose-line` underneath.
- About headline: "Hi, I'm Amy" 32px weight 400 in solid mulberry (`--accent`); section titles ("The other side of me", "Currently", "Experience") are solid mulberry too, no gradient. The line "Beyond Figma frames and user journeys" is sentence case 16px in `--rose-text`. This is the only sentence-case eyebrow; case study eyebrows stay uppercase.
