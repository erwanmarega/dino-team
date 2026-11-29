// Lazy loader for <model-viewer> (about 1 MB): kept out of the initial bundle.
// Call it from hover/focus handlers to warm it up, and from the product card.
//
// CSP / network: the module bundles three.js and builds the "neutral" environment
// in code, so nothing is fetched at runtime except the .glb itself. The Draco / KTX2
// decoders (gstatic.com) and the Lottie loader (jsdelivr) default to CDN URLs; they are
// only requested for models that use those features, so they are repointed to
// same-origin paths that are never served (models must be plain glTF/GLB).
let loading = null

export function loadModelViewer() {
  if (!loading) {
    loading = import('@google/model-viewer')
      .then((mod) => {
        const El = mod.ModelViewerElement
        if (El) {
          El.dracoDecoderLocation = '/models/_unused/draco/'
          El.ktx2TranscoderLocation = '/models/_unused/ktx2/'
          El.lottieLoaderLocation = '/models/_unused/lottie.js'
        }
      })
      .catch((err) => {
        loading = null // allow a retry on the next call
        throw err
      })
  }
  return loading
}

/** Fire-and-forget warm-up: never throws. */
export function warmModelViewer() {
  loadModelViewer().catch(() => {})
}
