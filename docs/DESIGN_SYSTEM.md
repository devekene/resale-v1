# Design system

## Confirmed character

The content is about useful belongings taking on a second life. Give the object visual presence through photography, type hierarchy, depth, and deliberate movement. Build continuity between related screens. Reserve expressive typography and cinematic staging for moments where they help the story. A button should feel pressable and give a clear response.

## Proposed foundation

| Area | Starter rule |
| --- | --- |
| Color roles | Canvas, surface, raised surface, text, muted text, border, accent, focus, success, warning, and danger. Use neutral values until the identity is approved |
| Type roles | Display, screen title, section title, body, metadata, and price. Give condition and price legible weight and support text scaling |
| Layout roles | Screen gutter, content gap, control padding, safe-area inset. Use consistent spacing and allow long titles and labels to wrap |
| Shape and elevation | Begin with flat, raised, and overlay surfaces. Add depth where it explains layer or touch. Keep lists light on shadows and clipping |
| Imagery | Lead listing cards with the item photo. Reserve a stable image area and an explicit missing-photo state. Keep item detail, condition, and price reachable while images load |
| Icons and status | Use familiar icons with accessible labels, selected state, adequate touch area, and text for consequential messages |

Keep visual values behind semantic tokens. Brand approval selects final colors, logo, typography weights and families, shape personality, illustration, and voice. Avoid hardcoding a theme into feature code. See [decision log](DECISION_LOG.md).

## M0 tokens and appearance

Use `useTheme().colors` for semantic colors and import `spacing`, `radii`, `layout`, and `typography` from [the shared tokens](../src/ui/tokens.ts). Both neutral palettes implement the same color roles. Use `text` or `muted` on canvas and surfaces, and `onAccent` on the accent fill. The shell applies the resolved palette to screen content, navigation, and the status bar.

System mode follows device appearance live and falls back to Light if the platform cannot report its preference. The development-only **Appearance** control lets testers override the scheme. The override lives in the app session, and a cold launch starts in System mode. The startup error screen follows System appearance.

The M1 listing cards use a consistent photo crop, readable price and condition labels, and a separate save control. Detail keeps the same photo crop at a slightly larger size. Display headings scale up to twice their base size to preserve word wrapping. Body text, controls and section headings follow the system text scale.

The [discovery assets](../src/features/discovery/assets) are synthetic fixture JPEGs made with the built-in image generator. Each prompt began “Photorealistic editorial product photo for a fictional secondhand marketplace listing.” Each used the framing “Landscape 3:2, centered object with generous breathing room, soft directional window light, realistic gently used texture, subdued natural tones. No people, readable branding, text overlays, borders or watermarks.” The five subject prompts follow.

- `camera.jpg` — “A lightly used compact silver digital camera with a black lens on folded cream canvas, warm taupe studio background, angled three-quarter front view.”
- `lamp.jpg` — “A lightly used muted olive-green metal anglepoise desk lamp on a warm clay-toned wooden desk, simple neutral plaster wall, wide view of the complete lamp.”
- `headphones.jpg` — “A set of lightly used over-ear wireless headphones in charcoal graphite on grey linen, on its side near a concrete-colored wall, three-quarter view of ear cushions.”
- `stool.jpg` — “A lightly used small rounded solid oak stool on a pale neutral studio floor, full stool visible, gentle contact shadow and visible grain.”
- `ceramics.jpg` — “Two lightly used off-white handmade ceramic mugs with fine brown speckles on a natural oak counter, handles visible, daylight and a soft neutral backdrop.”

## First reusable components

- **Button and icon button.** Default, pressed, focused, disabled, submitting, and error recovery. Label confirm actions with the outcome.
- **Text field and select.** Visible label, helper or validation message, keyboard behavior, and appropriate focus order.
- **Listing card.** Photo, title, price, condition, region, and a separately labelled save control. The full card opens detail.
- **Wanted card.** Clear request label, title, optional budget, region, and response affordance. Preserve distinction from a listing with text and structure.
- **Filter, sheet, and tabs.** Show applied filters, current selection, accessible dismissal, and focus restoration.
- **Screen states.** Stable loading placeholders, contextual empty states, recoverable errors, unavailable content, and local confirmation.

## Accessibility and copy

Use a proposed 48 × 48 logical-unit minimum for primary touch targets and at least 4.5:1 contrast for body copy. Test large text, long labels, and screen-reader order. Pair color, motion, and haptics with visible or spoken feedback. Indicate loading and changes in status without repeatedly interrupting reading. Use plain language for condition, budget, offers, and privacy. Keep metadata concise and put action guidance close to the relevant control.

For the first-run story, a provisional arc follows an object from possession through connection to invitation. Let visitors skip immediately and reach marketplace content. See [motion](MOTION.md).
