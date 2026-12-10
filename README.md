# Qurbonbek Sultonqulov Portfolio

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Use `npm run build` for a production build and `npm start` to serve the portfolio with website requests enabled on port 4173. The server also handles client routes such as `/work/mini-shop` on direct visits and reloads.

## Explore the corridor

Open the homepage and select **Enter portfolio** to walk through the entrance. Scroll along the corridor to the About me, Skills & Stack and Website Studio doors. Open a door to explore its room, then continue scrolling or press Escape to return to the corridor.

The corridor also works directly at `/explore`. Use `/#about`, `/#skills` or `/#commissions` to open a specific room. The Contact navigation link opens Website Studio. Reduced motion provides a static room gallery. Existing case-study links under `/work/...` open directly.

## Receive website requests

Website Studio saves each accepted request as a private JSON file in `.website-inbox/`. Open the file named after the confirmation reference to read the brief and reply using the visitor’s email. The inbox is used by both Vite and the Node server. Set `WEBSITE_REQUESTS_DIR` to a private persistent directory when deploying, and use `HOST` and `PORT` to configure the production server listener.

## Update the portfolio

- Add verified repository and demo URLs as `sourceUrl` and `liveUrl` in `src/data/projects.ts`.
- The case studies currently show illustrative previews.

### Entrance asset

The transparent walking sprite sheet at `public/entrance-guide.png` was generated with the built-in ImageGen tool.

<details>
<summary>ImageGen prompt</summary>

Use case: photorealistic-natural. Asset: transparent sprite sheet to animate a real-looking guide walking straight away from the camera into a portfolio entrance. Generate exactly SIX full-body photographic sprites in a tightly aligned 3 columns by 2 rows grid on genuine transparent alpha. Wide 3:2 sheet; each grid cell equal size, enough empty spacing that no body crosses a grid cell; feet aligned to the same baseline per row, head centered at the same x position in each cell. All sprites show the SAME anonymous adult man from DIRECTLY BEHIND, back of head only, natural slim average build, short dark hair, modern black wool jacket, charcoal fitted trousers, clean muted off-white sneakers. Soft cool-neutral rim light from a doorway in front of him so he reads clearly against a dark navy wall. Entire body head to toes is visible in each cell. In reading order, top left is feet together standing and relaxed, other five cells are distinct natural sequential straight-ahead walk-cycle footfall poses with arm counter-swing, finessed realism, all bodies same height and camera distance, no ground and no baked shadows. No props, no background, NO text, no visible grid guides, no separators, no borders. The frames are equally scaled with the head and heels lined up between cells. Sharp alpha edges. Natural proportions. Slight directional rim light only.

</details>

The transparent plant images at `public/corridor-plants.webp` were generated with the built-in ImageGen tool.

<details>
<summary>Plant ImageGen prompt</summary>

Use case: photorealistic-natural. A wide 2:1 transparent sprite sheet for two realistic decorative potted plants in a dark architectural portfolio corridor. Exactly two separate full-height plant cutouts side by side on genuine transparent alpha, same visual scale and pot bases aligned, generous gap and margins. Left half: mature broad-leaf rubber plant in a tapered matte terracotta pot. Right half: tall structured snake plant in a warm ivory ceramic pot. Modern interiors, muted realistic greens, subtle warm directional light from above, fine leaf details, crisp silhouettes. Fit each entire plant and pot within its own half, with both bases close to the bottom. No floor, no background, no baked cast shadows, no writing, no props.

</details>

### Corridor materials

The WebP material textures in `public/corridor/` were generated with the built-in ImageGen tool and mapped onto the corridor walls, ceiling and floor.

<details>
<summary>Corridor material ImageGen prompts</summary>

**Ganch plaster**

Use case: photorealistic-natural. Make a square evenly lit orthographic surface texture of traditional Uzbek warm ivory ganch plaster for a 3D corridor wall, inspired by residential craftsmanship. Entire image is the wall plane, full bleed, no perspective and no floor. A quiet matte warm cream plaster base with fine hand-carved shallow floral vines and restrained small geometric reliefs, uniform pale sand tones; mainly subdued pale-on-pale low-contrast raised details. The relief pattern repeats horizontally with visually compatible left and right edges. Subtle surface texture, no window, border, objects, writing, vignetting, large shadows or color gradient.

**Koshin ceramic band**

Use case: photorealistic-natural. Make a wide flat orthographic repeating strip of glazed ceramic Uzbek koshin tiles for the lower walls of a traditional corridor. One full-width horizontal ornamental band, warm dark turquoise and indigo glazes, muted cream floral eight-point geometric stars and thin ochre accents, hand-cut grout and lightly irregular reflective surface. The strip must tile neatly left to right, with repeating complete motifs and compatible edges. Match the age and warmth of intricately made residential Central Asian ceramic tilework. Full-bleed texture, no perspective, wall outside the strip, text, frame, surrounding decor or directional shadows.

**Woven runner**

Use case: photorealistic-natural. A portrait 2:3 orthographic, full-bleed texture of a long handwoven Uzbek kilim corridor runner viewed exactly vertically from above. The carpet fabric fills every pixel. A continuous narrow rust, cream and indigo geometric border on each long side, with repeating rhythmic dark terracotta, deep burgundy and muted teal diamond shapes in the center. Pattern is seamlessly repeating top to bottom. Visible natural yarn and slight age, evenly lit, high detail. Do not show earth or floor, no horizontal end borders, no fringe, no shadows, perspective, letters or decor.

**Carved timber**

Use case: photorealistic-natural. A wide orthographic game texture of hand-carved Uzbek dark walnut coffered ceiling panels. Entire image is the same flat wood surface with evenly lit warm walnut tones. Rich visible grain, restrained incised floral and eight-point carving in rectangular repeating panels with fine medium-brown framing rails, a subtle aged satin sheen. Designed to repeat as a material, compatible edge pattern, centered straight-on view with no perspective. No lights, shadows, ceiling fixture, people, lettering, or other objects.

</details>

### End-wall portrait

`public/corridor-portrait.webp` combines the foreground from the supplied seated photo with a solid warm beige color sampled from a backdrop made using the built-in ImageGen tool. The corridor displays `public/corridor-portrait.svg`, which embeds that photograph and applies mild sharpening and brightness correction.

<details>
<summary>Portrait background ImageGen prompt</summary>

Use case: product-mockup. Generate a plain square matte warm-beige portrait backdrop color plate, a single even solid color approximately hex #c9a783, coordinated with warm ivory ganch walls and walnut wood. The image is ONLY that one uniform warm beige color, from edge to edge and corner to corner. No elements or subject, no plaster texture, no border, no symbols or ornamental corners, no gradient, no shading, no vignette, no paper characteristics, no text. The plate will be composited behind an existing seated photo.

</details>

### Room interiors

The WebP interiors in `public/rooms/`, the carved doors for About me, Skills & Stack and Website Studio, and the About me paper texture were generated with the built-in ImageGen tool.

<details>
<summary>Room ImageGen prompts</summary>

**About me**

Use case: photorealistic-natural. Create a wide 16:9 architectural photograph to serve as the immersive background for the About me room of an Uzbek developer's site. The space is a warm, intimate traditional Uzbek mehmonxona (guest room) inspired by the residential courtyard homes of Uzbekistan. Eye-level straight-on, near-symmetrical architectural composition with convincing single-point depth. Frame the left and right edges with dark hand-carved walnut pillars and carved doorjambs. Show authentic ivory floral ganch plasterwork bordering a gracious shallow arched recess and a traditional dark walnut coffered beam ceiling. Two modest amber lanterns, one each side of the room, warm the plaster. Keep the central middle third softly lit and visually quiet for a separately rendered biography panel. Make both outer thirds richly legible: a low upholstered wooden seating platform with traditional striped blue and deep red adras cushions in the left third; an embroidered burgundy suzani with pomegranate medallions and a couple of small blue-and-white ceramic pieces in a niche in the right third. A warm patterned rug partly visible along the bottom on a dark polished wooden floor. Natural soft warm light, midnight turquoise and muted ruby accents, finely detailed real materials, full-bleed frame. A believable private Uzbek home with balanced, restrained furnishings. No text, UI, signage, logos, people, oversized palace details, neon, or futuristic elements.

**About me door**

Use case: photorealistic-natural. Create a portrait 2:3 game texture of a single closed traditional Uzbek hand-carved walnut door leaf, for the first interactive door of a digital portfolio. The leaf fully occupies the image edge to edge with every edge exactly aligned to the frame, a straight-on orthographic camera showing the flat front. A slim, dark simple wood border, a large inset carved geometric eight-point star medallion above center surrounded by detailed Central Asian interlaced floral and geometric carving, a smaller gracefully carved floral panel at the bottom, crisp deeply carved walnut grain, rich honey-brown raised surfaces and darker recessed details, naturally warm wood finish. Crafted residential door with coherent restrained carving. Soft even light for a 3D texture. No doorknob, hinges, handle, frame outside the wood leaf, wall, floor, lettering, text, shadows outside the object or other objects. Full bleed.

**About me paper**

Use case: photorealistic-natural. A top-down orthographic texture of a single blank sheet of aged warm ivory handmade archival paper for a historical Central Asian manuscript-inspired website panel. Full bleed 4:5 portrait, paper occupies every pixel, softly mottled cream and light wheat tones with subtle fine fibres and natural old paper patina, slightly darker toasted honey shading at the extreme edges. Soft even illumination with gentle natural variation. Keep the whole central 85 percent pale and readable under dark live website text. Delicate and refined, quiet surface, no large dark stains, no folds or crease lines, no distress breaks or tears, no border artwork, no handwriting, no letterforms, no logos, no objects, no drop shadows or background outside the page.

**Skills & Stack**

Use case: photorealistic-natural. Create a 16:9 architectural background for the second room of an interactive Uzbek developer's portfolio. A traditional Uzbek study and reading room inspired by Samarkand craftsmanship, intimate like a private home, looking directly in at eye level, symmetrical one-point perspective. The principal feature is a tall central pointed arch outlined in real glazed turquoise and cobalt ceramic koshin tiles with restrained geometric star and floral patterns. The central arched recess is deep dark teal shaded plaster, empty from about 25 to 70 percent down the image so a separately rendered luminous interactive globe and interface can read clearly there. Modest old walnut bookshelves recessed on the left and right, a few closed volumes and warm brass lanterns, dark hand-carved wooden beams and small areas of pale ganch plasterwork. A flat round turquoise, cream and ochre star mosaic inlaid in the actual stone floor at the lower center, visible as a wide ellipse in perspective centered about 80 percent down the image under the future globe. Dim amber pools of light with subdued turquoise shadows, lifelike glazed ceramic, plaster and timber, quietly welcoming and realistic. Fuller background detail at the left and right. Full bleed. No people, no floating object, no globe, no neon, no furniture in the central aisle, no text, lettering, UI or symbols resembling writing.

**Skills & Stack green wall edit**

Use case: precise-object-edit. Edit the attached website background image in place conceptually. Replace only the dark green plaster within the large CENTRAL pointed arch with a single completely flat matte deep green color, approximately hex #164333. The filled area reaches exactly along the original inner contour of the large pointed alcove, up to its upper tip and down to the original horizontal floor seam. The green central area is perfectly plain and evenly colored, with no texture, gradient, shadows, mottling, haze, or marks. Precisely preserve the original image composition, dimensions and aspect ratio, both side bookshelves and all books, lanterns, ceramics, plasterwork, the turquoise tiled arch including its inner tile return and all outlines, windows, beams, plant, floor, circular mosaic and all details and lighting outside the green plaster. Add no objects and no text. The only change is the color and texture inside the central alcove.

The flat green part of the edit is drawn over the original WebP as `public/rooms/skills-flat-green.webp` to preserve every other part of the scene.

**Skills & Stack door**

Use case: photorealistic-natural. Create a top-to-bottom portrait 2:3 texture for a single interactive wooden door leaf of a traditional Uzbek reading room. Fully flat orthographic straight-on shot of only the rectangular wood leaf, corners perfectly aligned with the image, edge-to-edge full bleed. Antique dark walnut with subdued teal and turquoise pigment in carved recesses. A tall inset pointed-arch framing carved repeating eight-point stars and interlaced geometric fretwork, a small central dark teal and muted pale brass eight-point star inlay, a lower wooden panel with a slender pale turquoise band and more restrained geometric carving. Crisp believable Uzbek woodworking, real visible grain, naturally worn pigment, rich dark walnut, turquoise limited to recessed details, even soft light. Distinct geometric design with finely crafted wood details and no floral medallion. No hardware, hinges, handle, locks, wall, frame outside the door leaf, floor, text, overlay, other objects or external shadows.

**Website Studio**

Use case: photorealistic-natural. Create a widescreen 16:9 architectural photograph of a traditional Uzbek commission workshop for an interactive web portfolio. This is a welcoming craftsman's study where visitors request a custom website, inspired by a Bukhara courtyard home. Centered eye-level perspective, realistic first-person entrance view. Warm cream ganch plaster framing a quiet broad central pointed niche, carved walnut beams across the ceiling, amber brass lanterns at the sides, a sash of muted indigo and terracotta ceramic geometric tiles below shoulder height. At the far edges, show a low walnut work desk with closed leather folios and straightedge, folded adras fabric and a ceramic vessel, balanced believable furnishings. The wide central 55 percent is open and understated where the separately rendered request form will sit, with no furniture in front. Intricate wood and plaster detail most visible at the outer third of each side, dark glossy walnut floor with a small woven carpet partly visible at the bottom. Candle-warm amber, deep indigo and restrained terracotta, tactile real materials and soft late-afternoon natural light. No people, no text or writing, no signage, no interface, no computers or modern screens. Full-bleed horizontal frame.

**Website Studio door**

Use case: photorealistic-natural. Portrait 2:3 game texture of a closed traditional Uzbek walnut door leaf for a craftsman's workshop. A flat straight-on orthographic photograph with only the rectangle of the wood door filling every pixel edge to edge, complete corners and margins of the door itself. Two long vertical sunken panels with finely hand-carved stylized tulip and vine motifs in warm reddish walnut, a slender border with indigo and terracotta geometric wood inlay, and a short lower panel with a carved diamond chain. Aged natural wood with clear grain, realistic relief, modest and finely crafted, softly lit with no glare. Full bleed. No outer frame, hinges, locks, handles, walls, floor, text, branding or other objects.

**Mini-shop**

Photorealistic architectural landscape 16:9 shot from the doorway at eye level entering a curated minimalist design shop for a frontend e-commerce case-study website. Warm honey oak floor, simple birch shelving along the left with neutral small boxes and ceramics, soft linen light, a checkout counter and compact cardboard packages on the right, a couple of sculptural objects and nobody around. Warm amber palette with a natural sunlit soft center for an overlay. Clean human-sized believable boutique, detailed physical textures, sunlight and shadows, very slim doorway edges only at extremes. No people, no words, logos, signs, graphics or website elements.

**Islamic Calligraphy Center**

Photorealistic architectural landscape 16:9 website background, at eye level stepping from a hallway into a contemporary calligraphy and art teaching center, soft warm daylight on pale sage-plaster walls and light oak floor. Low long workshop table with paper and brushes on left, framed gestural ink artwork on right, subtle geometric wood lattice with Central Asian influence, a few green plants. Calm luminous soft space in center where a separate website overlay goes, foreground only at edges, subtle depth of field, carefully composed actual interior architecture, olive green and warm tones. No people, no logos, no legible writing, no graphics, no UI.

**Firebase Chat**

Photorealistic architectural landscape 16:9 image for a realtime chat project's room inside an interactive portfolio. Eye-level viewpoint from a doorway into a human-size modern communications studio, layered bluish dusk through right window, warm taupe oak and blue-grey upholstery, ambient soft lavender-blue light with a few amber desk lamps, two neatly arranged desks and distant displays at the sides, central visible passage and soft low detail for a separate overlaid website card. Attractive real office with natural materials, brushed metal and pale oak, restrained cinematography, clean architecture photography. No people, no readable words, no signs, no logos, no UI overlay, no sci-fi.

</details>
