# 3D model credits

All six models below were **generated for this project** with a three.js script
(three.js geometry + `GLTFExporter`, binary). They are original work released
under **CC0 1.0 Universal** (public domain dedication):
https://creativecommons.org/publicdomain/zero/1.0/

No third-party asset is included in these files.

After export, each file went through `@gltf-transform/cli@4 optimize` with
`--compress false --texture-compress false --simplify false --instance false --palette false`.
That step does dedupe, weld, prune and join. It adds no Draco or Meshopt compression
and no glTF extensions. The models use plain PBR materials (`baseColorFactor` only, no
textures). Palette: black/charcoal fabric (#1e1f22 / #2b2d31), forest green
(#1f3d2b), sage green (#a8e07a).

| File | Title | Author | Source | License | Notes |
|---|---|---|---|---|---|
| tshirt.glb | T-shirt on a hanger | generated for this project | procedural (three.js) | CC0 1.0 | Black tee, forest-green sleeve hems, sage neck rib and chest leaf; forest-green hanger with metal hook |
| jogging.glb | Jogging pants | generated for this project | procedural (three.js) | CC0 1.0 | Black, forest-green waistband and ankle cuffs, sage side stripes and drawstrings |
| pull.glb | Hoodie | generated for this project | procedural (three.js) | CC0 1.0 | Black, hood on the back, charcoal kangaroo pocket, forest-green cuffs/waistband, sage drawstrings and chest leaf |
| short.glb | Sports shorts | generated for this project | procedural (three.js) | CC0 1.0 | Black, forest-green waistband, sage side stripes and drawstrings |
| tapis.glb | Rolled yoga mat | generated for this project | procedural (three.js) | CC0 1.0 | Archimedean-spiral roll, black surface with sage spiral ends, two forest-green straps |
| elastique.glb | Resistance loop bands | generated for this project | procedural (three.js) | CC0 1.0 | Two flat loop bands (sage + forest green) |

## Sources searched (not used)

Before generating these models, we searched Poly Pizza (https://poly.pizza) and
filtered the results to CC0. The only CC0 garments there are part of character
models. The standalone T-shirt, sweater and shorts models are all CC-BY 3.0, so
they were rejected. A CC0 alternative for the mat exists:
"Bedroll" by Kenney (https://poly.pizza/m/12PaVpBY04, CC0 1.0). It was not used
because it looks like a sleeping bag more than a yoga mat.
