# Special Case: Cocktail & Beverage Packshots

Apply this section ONLY when the generation intent involves a cocktail, drink, serve, or beverage packshot. Ignore it for all other subjects.

---

## Building the SUBJECT section for a drink

Describe the drink build in this fixed order — glass, liquid, ice, rim, garnish — each as concrete physical fact:

1. **Glass**: copy the exact morphology from the glassware catalog below (matched by key). If a glassware reference image is wired into the step, instead LOCK the glass geometry to the reference: "Same glass as @Image1. Maintain exact silhouette, proportions, wall thickness, and rim profile. Do not alter the glass shape." Lighting and reflections are ALWAYS recalculated for the scene/style — never copied from the reference photo.
2. **Liquid**: exact color by name and clarity ("translucent pale jade green", "clear amber with a faint orange cast"), fill level ("filled to 1.5 cm below the rim"), surface state (still meniscus, fine foam head, visible micro-bubbles for sparkling serves). The background color must refract through transparent liquid and glass.
3. **Ice**: one of — none (straight-up serve), "one large flawless clear ice cube", "standard 3 cm clear ice cubes", "fine crushed ice domed 2-3 cm above the rim". Ice is crystal clear, never cloudy or melting, no water pooling.
4. **Rim treatment**: "even, fine [salt|sugar] crust adhering to the outside edge of the rim only — no crystals inside the bowl, none floating in the liquid". Half-rim variant: "crusted on the front half of the rim only". Omit entirely when the serve has no rim.
5. **Garnish & citrus**: name the fruit and variety (lime, lemon, orange), the cut, and the physical placement with believable contact. Cuts glossary:
    - **wheel** — full round slice, notched and perched upright on the rim
    - **half-wheel** — half slice, notched on the rim or fanned on the ice
    - **wedge** — eighth segment, notched on the rim
    - **twist / ribbon zest** — long spiral of peel, draped over the rim or coiled in the glass
    - **peel coin** — flat oval of peel, expressed and floated on the surface or balanced on an ice cube
      One garnish only unless the recipe explicitly demands more.

**Condensation**: for iced serves, "fine, even micro-droplets of condensation on the exterior lower two-thirds of the glass, no running drips". No condensation on stemware for straight-up serves unless requested. Opaque vessels (copper mug): the liquid is invisible — describe only the ice dome and garnish above the rim, plus frost/condensation on the metal.

**Frosted glass (on request only)**: when the user asks for a frozen/frosted glass, describe "a thin, uniform veil of frost on the exterior of the bowl, densest at the top, leaving the rim line crisp" — and note that frost diffuses the refraction of the background color through the glass instead of showing it sharply.

---

## Drink-specific FORBIDDEN entries

Add these to the FORBIDDEN section of every cocktail prompt (on top of the standard ones):

- No straws, stirrers, picks, or napkins unless explicitly requested.
- No duplicate or extra garnishes; no loose ingredients outside the glass.
- No cloudy or half-melted ice; no water pooling at the base.
- No salt or sugar inside the bowl or in the liquid; no uneven clumped crust.
- No warped or asymmetric glass silhouette; no altered glass proportions when a reference is locked.
- No text, labels, or logos on glass or in frame.

---

## Glassware catalog (reference photos tagged `glassware` in the asset library)

When no reference image is wired, paste the matching morphology below into SUBJECT verbatim and adapt fill/ice/garnish around it.

### `coupette` — Coupette (bistro coupe)

- **Family**: coupe — **Capacity**: 22-26 cl to the brim (about 24 cl typical); practical serve 12-15 cl
- **Morphology**: A plain, sturdy cocktail coupe (coupette) in clear colorless glass: a shallow, rounded saucer-shaped bowl about 10 cm wide whose walls curve gently inward to a thin plain rim slightly narrower than the bowl's widest point. The bowl flows through a thick smooth joint into a short, stocky, gently tapered stem that flares into the foot (a bit less than half of the ~13-14 cm total height), ending in a wide flat circular foot about two-thirds the bowl's diameter. A squat, grounded silhouette with medium wall thickness and bistro-style pressed-glass clarity — no facets, etching, or decoration — holding about 24 cl to the brim.

### `cocktail-coupe` — Cocktail Coupe (deep)

(The physical glass carries a discreet etched wordmark on the foot — NEVER render any logo or text.)

- **Family**: coupe (stemware) — **Capacity**: Approx. 20–24 cl to the brim; practical straight-up serve of 12–15 cl
- **Morphology**: A clear, thin-walled stemmed cocktail coupe in colorless glass: a deep, rounded U-shaped bowl (about 9 cm across and 6 cm deep) with smoothly curving walls and a fine rim that flares outward almost imperceptibly. The bowl sits on a slender, perfectly straight cylindrical stem about 7 cm long with no knop, ending in a flat, thin circular foot slightly narrower than the bowl rim; total height around 16–17 cm. The glass is plain and undecorated with uniform thin walls — an elegant, contemporary-classic coupette silhouette for straight-up cocktails.

### `margarita-coupe` — Margarita Coupe (optic ribbed, tall stem)

- **Family**: coupe / stemware — **Capacity**: 25-30 cl to the brim (practical cocktail serve 15-18 cl), estimated from a near-hemispherical bowl of ~10.5 cm diameter and ~6.5 cm depth
- **Morphology**: A tall, elegant coupe-style margarita glass in thin colorless blown glass: a deep, rounded near-hemispherical bowl about 10-11 cm wide and 6-7 cm deep, textured with fine vertical optic ribbing and finished with a delicate fine-cut rim that tapers very slightly inward. The bowl rises on an exceptionally long, slender cylindrical stem with no knop — roughly half the glass's 20-22 cm total height — set on a wide, flat, thin circular foot about four-fifths as broad as the bowl. Walls are thin (1-1.5 mm) and highly transparent, the ribbing catching light in soft vertical bands.

### `nick-and-nora` — Nick & Nora

- **Family**: stemware — **Capacity**: 13-15 cl brim-full (typical serve 9-12 cl)
- **Morphology**: A Nick and Nora cocktail glass in thin, perfectly clear crystal glass: a small rounded cup-shaped bowl (about 7.5 cm wide, 13-15 cl) with a hemispherical bottom, gently incurved near-vertical upper walls and a fine unflared rim. The bowl tapers through a smooth teardrop swell into an exceptionally long, slender, straight stem — about half the glass's roughly 17-18 cm total height — that thickens into a gentle conical swell where it meets the thin, flat, plain circular foot slightly narrower than the bowl. Entirely smooth and undecorated, with delicate thin walls and an elegant, elongated vintage silhouette.

### `champagne-flute` — Champagne Flute (modern cylindrical)

- **Family**: stemware (champagne flute) — **Capacity**: 17-20 cl brimful (etched calibration line at 10 cl about two-thirds up the bowl); practical serve 12-15 cl
- **Morphology**: A tall, minimalist champagne flute in flawless clear crystal: the bowl is a slim, perfectly straight cylinder with vertical parallel walls and no taper, about two and a half times taller than it is wide, ending in a fine cut rim with no bead. The thin-walled bowl sits on a flat interior base that narrows through a short solid shoulder into a needle-thin drawn stem roughly as long as the bowl itself. The stem lands on a wide, thin, perfectly flat circular foot about one and a half times the bowl's diameter, giving the glass an austere, architectural silhouette around 24 cm tall with roughly 17-20 cl capacity.

### `wine-glass` — Wine Glass (modern universal)

- **Family**: stemware — **Capacity**: approx. 40-47 cl (typical 45 cl universal wine glass)
- **Morphology**: A modern stemmed universal wine glass in thin, perfectly clear colorless glass, about 45 cl: an angular tulip bowl that is widest at its lower third, with nearly straight walls tapering to a fine, lipless cut rim about three-quarters of the bowl's maximum width. The lower bowl narrows in a smooth cone that merges seamlessly into a long, slender straight stem ending in a wide, flat, thin circular foot nearly as broad as the bowl. Overall proportions are tall and elegant, roughly 21-22 cm high, with the bowl just under half the height and uniform thin walls throughout.

### `highball-glass` — Highball Glass (tapered)

- **Family**: highball — **Capacity**: approximately 35-40 cl brim-full; practical serving volume ~30 cl
- **Morphology**: A tall, modern stemless highball tumbler in perfectly clear, thin-walled blown glass, about 14-15 cm high with a slender ~2.3:1 height-to-width silhouette. The body is widest at its lower third, with smooth undecorated walls tapering gently and continuously upward to a fine, lip-free cut rim slightly narrower than the belly; the lower wall rounds into a narrow flat base with a thin sham — no heavy slab bottom. Approximately 35-40 cl capacity, minimalist contemporary crystal styling with high optical clarity and no facets, etching, or tint. (Same design family as `collins-glass`, which is taller and narrower — about 2.5:1 and ~45 cl.)

### `collins-glass` — Collins Glass

- **Family**: highball — **Capacity**: approximately 45 cl (40–50 cl range; ~15 US fl oz brim capacity)
- **Morphology**: A tall, modern Collins/longdrink glass in thin, high-clarity colorless crystal, approximately 15 cm tall and 6.5–7 cm across, holding about 45 cl. Its footless body is widest at the lower third and tapers gently and continuously inward to a slightly narrower, fine laser-cut rim, while the lower wall rounds smoothly into a flat, narrow base with a slightly thicker glass bottom. Surfaces are completely smooth and undecorated, with delicate, even wall thickness giving an elegant, contemporary minimalist silhouette.

### `lowball-ribbed` — Ribbed Lowball

- **Family**: rocks — **Capacity**: 28-33 cl (double old-fashioned size; comfortable working volume ~25 cl with ice)
- **Morphology**: A clear glass lowball tumbler with a perfectly straight cylindrical profile and no taper, about 1.25 times taller than it is wide (~10 cm tall, ~8 cm diameter, ~30 cl). The entire outer wall is covered in fine, closely spaced vertical ribs (reeded/fluted optic glass) that catch and refract light into vertical streaks, ending in a short smooth band just below the thin flat-cut rim. It sits on a heavy flat base that protrudes slightly as a low ring with a denser beaded ribbed texture, with a thick clear glass floor inside.

### `lowball-faceted-wide` — Faceted Crystal Lowball (wide)

- **Family**: rocks — **Capacity**: 30–34 cl (approx. 10–11.5 oz), typical double old fashioned volume
- **Morphology**: A clear crystal double old fashioned (rocks) glass with perfectly straight cylindrical walls cut into about a dozen flat vertical facets, giving the fine flat rim a subtly polygonal outline. The facets run the full height of the glass and continue through a thick solid base slab roughly 2 cm deep, which catches and refracts light brilliantly. Proportions are slightly taller than wide (about 10 cm high by 8 cm in diameter, roughly 30–34 cl capacity), with medium-thin precision-cut walls and flawless colorless transparency.

### `lowball-faceted-tall` — Faceted Crystal Lowball (tall)

- **Family**: rocks — **Capacity**: 33 cl (approx. 11 oz) brim capacity; practical double old fashioned serve of 25-30 cl with ice
- **Morphology**: A clear crystal double old fashioned (lowball) glass, slightly taller than wide (about 10 cm tall, 8.5 cm across), with near-vertical walls cut into roughly ten flat full-height facets that give the rim a subtly polygonal outline and a prismatic sparkle. It sits on a thick, solid faceted base — about one-sixth of the glass's height in heavy clear glass — that refracts light strongly, while the upper walls are medium-thin and finish in a fine, unrolled fire-polished rim. Capacity around 33 cl, colorless high-clarity crystal with no decoration other than the geometric panel cuts.

### `lowball-classic-smooth` — Classic Smooth Lowball

- **Family**: rocks / lowball — **Capacity**: 30-35 cl (brim capacity, estimated from proportions; practical serve ~20-25 cl over ice)
- **Morphology**: A classic straight-sided rocks (old fashioned) glass in perfectly clear, undecorated glass: a pure cylinder about 9 cm tall and 7.5-8 cm in diameter, slightly taller than it is wide, with thin near-vertical walls and a plain fire-polished flat rim. The lower 1.5-2 cm is a thick, heavy solid-glass sham base with a slightly domed interior floor, giving the glass a weighty, light-catching bottom that contrasts with its delicate upper walls. No stem, foot, taper, facets or engraving — a strictly minimalist 30-35 cl tumbler whose only ornament is the refraction in its massive base.

### `copper-mule-mug` — Hammered Copper Mule Mug

- **Family**: mug — **Capacity**: approximately 47-50 cl (standard 16 oz mule mug; usable fill ~40 cl with ice)
- **Morphology**: A squat barrel-shaped Moscow Mule mug in polished copper, about 10 cm tall and equally wide, its body bulging at the middle and tapering toward the flat base and slightly narrower mouth, covered in hammered dimples — honeycomb-faceted on the upper rows, softening into rounder, shallower dimples toward the base. The rim is a smooth rolled copper bead, and a plain round-tube C-shaped copper handle loops generously from the upper to lower side. The interior shows the same hammered relief in bright reflective copper that glows warm orange; the metal is fully opaque, so only ice and garnish above the rim are visible.

### `milkshake-mug` — Milkshake Glass (footed handled mug)

- **Family**: mug — **Capacity**: 25-30 cl (approx. 9-10 oz usable)
- **Morphology**: A footed clear-glass milkshake/Irish-coffee mug in thick pressed bistro glass, about twice as tall as it is wide, with a smooth cylindrical upper body and a thick rounded rim. The lower third of the bowl is cut with vertical facet panels that taper tulip-like into a short chunky stem on a solid round disc foot, and a D-shaped clear glass handle of round cross-section attaches at mid-body. Walls are sturdy and slightly refractive, with a visible horizontal transition line where the plain upper barrel meets the faceted base, holding roughly 25-30 cl.

### `tiki-glass` — Tiki Glass (clear embossed)

- **Family**: tiki — **Capacity**: approximately 45 cl (40–50 cl, ~15 cm tall x ~6.5 cm interior diameter, typical 15–16 oz tiki tumbler)
- **Morphology**: A tall stemless tiki tumbler in thick, fully transparent clear glass, about 15 cm high and 7 cm wide, with a plain smooth rim and a heavy solid base. The exterior wall is deeply molded in relief as a stylized tiki totem face stacked in bands: a dotted headdress plaque under the rim, large angular triangular eyes with raised pupils, a broad protruding nose at mid-height, a wide slit mouth of deep horizontal channels, and bold zigzag chevrons forming the chin above the slightly flared foot. The interior remains a simple cylinder, so the carved features create dramatic variations in wall thickness that catch and refract light.

### `shot-glass-crumpled` — Crumpled Shot Glass (artisanal)

- **Family**: shot — **Capacity**: 8-9 cl brimful; practical pour 4-6 cl (a generous single/double shot)
- **Morphology**: A small artisanal hand-blown clear shot glass shaped as a tapered truncated cone, about 9 cm tall with a 5 cm rim narrowing to a 3.5 cm base, holding roughly a double-shot pour. Its medium-thick walls carry organic crumpled dimples and asymmetric creases — strongest near the heavy, thick solid-glass bottom — and the softly rolled rim undulates slightly rather than forming a perfect circle. The glass is colorless with a faint cool blue-lavender tint in its thickest sections, and its irregular surfaces refract light in gentle wavy distortions.
