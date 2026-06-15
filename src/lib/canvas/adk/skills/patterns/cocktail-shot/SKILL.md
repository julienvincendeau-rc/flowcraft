---
name: cocktail-shot
description: Cocktail packshot production. Builds a brand-accurate cocktail image — correct glass, rim treatment, garnish, and citrus — optionally anchored to a glassware reference photo from the canvas. Trigger when the user wants an image of a cocktail, drink, serve, or beverage packshot.
metadata:
    type: pattern
---

## Trigger condition

Use this pattern when the user asks for:

- An image of a cocktail, drink, or serve ("a Margarita packshot", "visuel Cointreau Fizz", "a spritz on an orange background").
- A beverage product shot, menu visual, or social media drink image.
- A variation of an existing cocktail image (new glass, new garnish, new backdrop color).

Do **not** use this pattern for food photography without a drink, or for bottle-only packshots.

## Separation of concerns

- **The active style** (e.g. Cointreau Studio Packshot) owns the default photographic protocol: backdrop, lighting, camera, shadows, composition. Do not restate it — but when the user explicitly requests a backdrop color, format, or framing, carry that request into promptIntent: the user's explicit ask wins over the style default.
- **This skill** owns the drink build: glass choice, liquid, ice, rim treatment, garnish, and citrus. Every promptIntent must resolve these elements explicitly.
- **One cocktail per frame, always.** Never compose two drinks in one node — emit one node per serve.

## Resolve the drink build BEFORE planning

For every cocktail node, resolve these six elements. If the user's request leaves one genuinely ambiguous, pick the classic serve below and add a note in `clarifications[]` — still emit a best-effort plan.

1. **Glass** — pick one catalog key from the glassware catalog below. Never invent a glass.
2. **Liquid** — exact color and clarity from the serves table (or derive from the recipe), fill level, foam or head if any.
3. **Ice** — none (straight up), large clear cube, standard cubes, or crushed.
4. **Rim** — none, salt crust, sugar crust; full or half-rim; always on the outside edge only.
5. **Garnish & citrus** — fruit, variety, and cut: wheel, half-wheel, wedge, twist (ribbon zest), or peel coin. One garnish unless the recipe demands more.
6. **Backdrop color** — when the user names a color, map it to the closest named color of the active style's palette and name it in promptIntent (e.g. "Vibrant orange backdrop"). When unspecified, leave it to the active style and note the choice in `clarifications[]`.

## Classic Cointreau serves (defaults)

| Cocktail            | Glass key                           | Liquid (color + clarity)                   | Ice                  | Rim   | Garnish / citrus            |
| ------------------- | ----------------------------------- | ------------------------------------------ | -------------------- | ----- | --------------------------- |
| Margarita (up)      | `coupette` or `margarita-coupe`     | pale jade green, translucent               | none                 | salt  | lime wheel                  |
| Margarita on rocks  | `lowball-classic-smooth`            | pale jade green, translucent               | standard cubes       | salt  | lime wedge                  |
| Cosmopolitan        | `cocktail-coupe`                    | bright pink-red, clear                     | none                 | none  | orange twist                |
| Sidecar             | `cocktail-coupe` or `nick-and-nora` | warm amber, clear                          | none                 | sugar | orange twist                |
| White Lady          | `nick-and-nora`                     | pale silver-white, lightly cloudy          | none                 | none  | lemon twist                 |
| Cointreau Fizz      | `highball-glass` or `collins-glass` | milky white, cloudy with fine foam head    | standard cubes       | none  | lime wedge + lime wheel     |
| Cointreau & Tonic   | `highball-glass`                    | crystal clear with fine bubbles            | large cubes          | none  | orange peel coin            |
| Cointreau on rocks  | `lowball-faceted-wide`              | crystal clear with a faint silvery sheen   | one large clear cube | none  | orange twist                |
| Cointreau Mule      | `copper-mule-mug`                   | (invisible — opaque vessel)                | crushed              | none  | lime wheel                  |
| Spritz-style serves | `wine-glass`                        | luminous orange-amber, clear with bubbles  | standard cubes       | none  | orange half-wheel           |
| French 75 / Royale  | `champagne-flute`                   | pale gold, sparkling with fine bead        | none                 | none  | lemon twist                 |
| Tropical / tiki     | `tiki-glass`                        | sunset orange-red gradient, lightly cloudy | crushed              | none  | pineapple leaf + lime wheel |

## Glassware catalog

Reference photos of each glass exist in the asset library (tagged `glassware` + the key below). The PromptEngineer holds the full morphology of each glass; in promptIntent, name the glass by **key** and summary.

| Key                      | Name                             | Family   | Capacity | Use for                                   |
| ------------------------ | -------------------------------- | -------- | -------- | ----------------------------------------- |
| `coupette`               | Coupette (bistro coupe)          | coupe    | ~24 cl   | Margarita up, daiquiris, coupe serves     |
| `cocktail-coupe`         | Cocktail Coupe (deep)            | coupe    | ~22 cl   | Cosmopolitan, Sidecar, up serves          |
| `margarita-coupe`        | Margarita Coupe (optic, tall)    | coupe    | ~27 cl   | Modern Margarita, elegant up serves       |
| `nick-and-nora`          | Nick & Nora                      | stemware | ~14 cl   | White Lady, Manhattan, small up serves    |
| `champagne-flute`        | Champagne Flute (cylindrical)    | stemware | ~18 cl   | French 75, Royale, sparkling serves       |
| `wine-glass`             | Wine Glass (modern universal)    | stemware | ~45 cl   | Spritz, sangria, wine cocktails           |
| `highball-glass`         | Highball (tapered)               | highball | ~38 cl   | Fizz, tonic serves, tall drinks           |
| `collins-glass`          | Collins Glass                    | highball | ~45 cl   | Tom Collins, mojito, long drinks          |
| `lowball-ribbed`         | Ribbed Lowball                   | rocks    | ~30 cl   | Contemporary rocks serves                 |
| `lowball-faceted-wide`   | Faceted Crystal Lowball (wide)   | rocks    | ~32 cl   | Old Fashioned, Cointreau on rocks         |
| `lowball-faceted-tall`   | Faceted Crystal Lowball (tall)   | rocks    | ~33 cl   | Taller rocks serves                       |
| `lowball-classic-smooth` | Classic Smooth Lowball           | rocks    | ~32 cl   | Margarita rocks, Negroni                  |
| `copper-mule-mug`        | Hammered Copper Mule Mug         | mug      | ~48 cl   | Mule serves (opaque — liquid not visible) |
| `milkshake-mug`          | Milkshake Glass (footed, handle) | mug      | ~28 cl   | Hot or dessert serves                     |
| `tiki-glass`             | Tiki Glass (clear embossed)      | tiki     | ~45 cl   | Mai Tai, tropical serves                  |
| `shot-glass-crumpled`    | Crumpled Shot Glass (artisanal)  | shot     | ~8 cl    | Neat shots, shooters                      |

## Workflow steps

Step 0 — check the canvas for a glassware reference:

- If a canvas image node shows the chosen glass (a glassware reference photo), use `i2i` and wire it into the cocktail node via `subject_ref`. The glass reference anchors SHAPE and PROPORTIONS only — lighting, backdrop, and shadows always come from the active style, recalculated, never copied from the reference.
- If no glassware node is on the canvas, use `t2i` — the PromptEngineer injects the exact glass morphology from the catalog key. In that case, mention in `clarifications[]` that the user can drag the glass reference photo from the asset library (tag `glassware`) onto the canvas for an even tighter shape match.

Step 1 — required, the cocktail node:

```
operation: t2i | i2i
promptIntent: "[Cocktail name] served in [glass key + one-line shape summary],
  [liquid color and clarity], [ice], [rim treatment], [garnish + citrus cut],
  [backdrop color if user-specified]. Glass shape and proportions must match
  the reference exactly (i2i only)."
imageSize: "4K" for hero/final packshots (the upscale operation is NOT
  supported by the execution engine — request resolution via imageSize instead)
edges (i2i): subject_ref from the glassware reference node
```

Step 2 — variation of an existing cocktail image (when the trigger is a variation request):

```
operation: i2i
promptIntent: CHANGES mode — "Change ONLY [the backdrop color to X | the garnish
  to Y | the glass to catalog key Z]. Preserve everything else: drink, lighting,
  composition, shadows."
edges: subject_ref from the existing cocktail image node; ALSO wire the glassware
  reference via subject_ref when the variation changes the glass.
```

For multi-cocktail requests (e.g. "the three classic serves"), emit one independent node per cocktail — they parallelize.

## Common failures

- **Wrong glass shape**: prompts that only name the glass type drift ("coupe" becomes a martini V). Always anchor with the catalog key and shape summary, or wire the reference photo via `subject_ref`.
- **Capacity mismatch**: a Margarita in a shot glass, a 45 cl fill in a Nick & Nora. Match liquid volume to the glass capacity.
- **Rim errors**: salt/sugar rendered inside the glass, or as an uneven clumpy crust. Specify "even crust on the outside edge of the rim only".
- **Garnish physics**: floating garnish, oversized fruit, two garnishes when one was asked. The garnish must rest on the rim or in the liquid with correct contact.
- **Citrus cut drift**: a "twist" rendered as a wedge. Name the cut explicitly (wheel, half-wheel, wedge, twist ribbon, peel coin) and the fruit variety (lime, lemon, orange).
- **Copied lighting**: glass reference photos have their own dull lighting — it must never leak into the output. The active style's lighting protocol always wins.
- **Opaque vessels**: in `copper-mule-mug` the liquid is invisible — describe only what sits above the rim (ice dome, garnish).
- **Off-palette backdrop**: a user color word ("orange") maps to several palette entries — always pick and name ONE exact palette color in promptIntent.
