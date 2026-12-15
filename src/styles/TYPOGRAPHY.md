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

Rules
- Italic is only for callouts and quotes. Emphasis inside a sentence uses weight 500, not italic.
- Text colors: strong `#1A1A1A`, body `#4A4A4A`, muted `#6B7280`. Case study eyebrows use their project color.
- Mockup UI drawn inside case studies (phones, browser frames) keeps its own small sizes; this system covers the page text around it.
- Tokens live in `tokens.css` (`--type-*`, `--lh-*`, `--tracking-*`); classes live in `global.css`.
