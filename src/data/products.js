import joggingPhoto from '../assets/products/jogging.png'

// Products shown on the Boutique page: the grid and the clickable cabin interior
// (the real shop lives on an external site).
// To add a product, append an object to the array below:
//   num         - unique id, e.g. '07'
//   category    - category label shown on the grid, the hotspot and the card
//   name        - product name (empty -> "to be completed" placeholder)
//   price       - price as a number or string (empty -> placeholder)
//   description - short text shown on the card (empty -> skeleton placeholder)
//   photo       - image URL/import (null -> photo placeholder); when set, it replaces the
//                 3D model and the photo crop in the cabin
//   url         - product page on the external shop (empty -> falls back to site.shopUrl)
//   spot        - hotspot position in % of the interior photo: { x, y } (0-100)
//   model       - real 3D model (glTF binary) in public/models, e.g. '/models/tshirt.glb'
//                 (empty -> no 3D model, the cropped photo is shown as a fake-3D object).
//                 Plain GLB only: no Draco/KTX2 compression (decoders are not served).
//   crop        - rectangle of the item in the interior photo, in %: { x, y, w, h }
//                 (x + w <= 100, y + h <= 100). The item "comes out" of the shelf and is
//                 shown as a 3D object cut from the photo until a real `photo` exists.
export const products = [
  { num: '01', category: 'T-shirts', name: '', price: '', description: '', photo: null, url: '', model: '/models/tshirt.glb', spot: { x: 14, y: 33 }, crop: { x: 4.8, y: 25.5, w: 10.8, h: 27.7 } },
  { num: '02', category: 'Joggings', name: '', price: '', description: '', photo: joggingPhoto, url: '', model: '/models/jogging.glb', spot: { x: 54, y: 41 }, crop: { x: 45.5, y: 27.1, w: 17, h: 37.2 } },
  { num: '03', category: 'Pulls', name: '', price: '', description: '', photo: null, url: '', model: '/models/pull.glb', spot: { x: 35, y: 34 }, crop: { x: 27.2, y: 19.1, w: 15.6, h: 10.6 } },
  { num: '04', category: 'Shorts', name: '', price: '', description: '', photo: null, url: '', model: '/models/short.glb', spot: { x: 74.5, y: 33 }, crop: { x: 65.8, y: 26, w: 17.6, h: 15.5 } },
  { num: '05', category: 'Tapis', name: '', price: '', description: '', photo: null, url: '', model: '/models/tapis.glb', spot: { x: 87, y: 66 }, crop: { x: 76.6, y: 60.6, w: 16.7, h: 16 } },
  { num: '06', category: 'Élastiques de muscu', name: '', price: '', description: '', photo: null, url: '', model: '/models/elastique.glb', spot: { x: 17, y: 69 }, crop: { x: 9.6, y: 56.4, w: 16.1, h: 35.6 } },
]

// Grid preview on the Boutique page: a few highlights only (the cabin shows the full range).
// Either a product num from `products`, or a standalone item that is not in the cabin
// (same fields as above, without spot / crop / model).
const previewNums = ['02', '01', '03']

export const previewItems = [
  ...previewNums.map((num) => products.find((p) => p.num === num)),
  { num: 'G1', category: 'Gourdes', name: '', price: '', photo: null },
]
