# Avatar asset pipeline

The Studio uses rigged v9 GLB characters exported from `src/avatars/avatars_upgrade_v9.blend`. The Blender source contains both characters; browser-ready exports live at `public/assets/avatars/male.glb` and `public/assets/avatars/female.glb`. Keep these filenames or update the `MODEL_URLS` map in `Avatar3D.tsx` when replacing the models.

The SVG renderer remains available for non-Studio previews and as an explicitly labelled fallback if a GLB cannot be loaded. GLB models use material slots named `V2_skin`, `V2_hair*`, `V2_red`, `V2_pant`, and `V2_white`; the viewer maps these to skin, hair, top, bottoms, and shoes. Keep those material names or update the configurable mapping in `Avatar3D.tsx`. Keep normal, happy, serious, and surprised face meshes in the GLB and name them `face_normal`, `face_happy`, `face_serious`, and `face_surprised`.

Artboard: 260 × 420, transparent background. Keep the feet on y=361, face centre on x=130, and all layers on the same viewBox. Render order is: base body → back hair → shoes → bottom → top → face → front hair → accessories.

Name final assets character-view-slot-id-vN.svg; for example femme-front-top-lavender-layer-v1.svg. Every item needs an ID, slot, compatible characters, view coverage, thumbnail, rarity, acquisition rule, colour variants, layer order, and version. Add it to the avatar catalog, then make the renderer load that metadata. Never flatten an outfit into one image.

The Studio has independent catalog slots for hairstyles, hair colour, tops, bottoms, sneakers, chains, earrings, glasses, watches, and bags; skin tones and expressions are independently selectable too. The current v9 GLBs expose material-driven skin, hair, top, bottoms and shoe colours plus expression meshes and rigged idle animations. Hairstyle changes and modular clothing/accessory swaps require additional compatible meshes.

Renderer layer order: back hair → body → shoes → bottoms → tops → face → front hair → accessories. Keep garments inside the shared 260 × 420 artboard and preserve a transparent background. For each production garment, test femme/masc, front/side/back, all expressions, and every compatible bottom/shoe combination at 320px and desktop widths.
