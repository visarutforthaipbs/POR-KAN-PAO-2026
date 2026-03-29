# Por Kan Pao Design System

This guideline is derived from the visual direction in Screenshot 2569-03-29 at 11.01.11.png.

## 1) Brand Direction

- Mood: warm, handcrafted, trustworthy, local-food premium
- Visual style: flat color blocks, bold logo-first hierarchy, minimal effects
- Brand personality: traditional recipe + modern cleanliness

## 2) Core Colors

Use these as semantic tokens in UI.

- Brand Green: #047442
- Leaf Green: #b6daa3
- Cocoa Dark: #2d271c
- Neutral Page: #f3f3f3
- White: #ffffff

### Token Mapping

- --color-primary: #047442
- --color-primary-light: #b6daa3
- --color-dark: #2d271c
- --color-background: #ffffff (or #f3f3f3 for campaign/editorial sections)
- --color-foreground: #2d271c

## 3) Typography

- Primary font family: Krub
- Thai-first readability:
  - Headlines: weight 700
  - Body: weight 400 to 500
  - Captions and metadata: weight 400
- Recommended line-height:
  - Headline: 1.2 to 1.35
  - Body: 1.5 to 1.75

## 4) Spacing and Layout

- Section vertical rhythm: 48 to 96px
- Card padding: 16 to 24px
- Max content width: 1280px (max-w-7xl)
- Grid preference:
  - Product listing: 1 / 2 / 3 / 4 columns by breakpoint
  - Admin analytics: 1 / 2 / 4 columns by breakpoint

## 5) Shape Language

- Default corner radius: 16px
- Large surfaces and media cards: 20 to 24px
- Pills and category filters: fully rounded or 16 to 999px
- Borders: soft, low-contrast green tint when possible

## 6) Component Styling Rules

### Buttons

- Primary button:
  - Background: #047442
  - Text: #ffffff
  - Hover: 90% opacity or slightly darker green
- Secondary button:
  - Background: transparent or #ffffff
  - Border: 1px solid #b6daa3 or neutral gray
  - Text: #2d271c

### Cards

- Use white or light green backgrounds
- Subtle border and small shadow
- Keep text contrast high with #2d271c

### Badges

- In-stock: green tint background
- Out-of-stock: warm red tint background
- Keep badge text concise and high contrast

## 7) Motion

- Keep motion restrained and meaningful
- Use short transitions (150 to 250ms)
- Recommended patterns:
  - Fade/slide in on first paint
  - Small lift on hover for product cards
  - Scale feedback on button tap

## 8) Imagery

- Product photos should feel natural and appetizing
- Preferred framing: close-up or 3/4 angle
- Aspect ratio for product card media: around 4:3 or 1:1 crop inside fixed-height container
- Fallback visual: category icon/emoji only when image missing

## 9) Admin Surface Rules

- Admin pages should still follow brand palette, not generic grayscale
- Use compact data cards for KPI summaries
- Prefer clear labels in Thai for operational actions
- Keep destructive actions visually separated

## 10) Accessibility Baseline

- Minimum contrast: WCAG AA for text
- Focus states must be visible on keyboard navigation
- Touch target minimum: 40x40px
- Inputs must have labels and clear error text

## 11) Do and Don’t

Do:
- Keep green-brown palette consistent
- Use Krub as primary font
- Keep layouts calm, spacious, and readable

Don’t:
- Introduce random accent colors that compete with brand green
- Overuse gradients or heavy shadows
- Mix too many font families
