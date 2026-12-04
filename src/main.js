import { createApp } from 'vue'
import '@fontsource/big-shoulders-display/latin-600'
import '@fontsource/big-shoulders-display/latin-700'
import '@fontsource/big-shoulders-display/latin-800'
import '@fontsource/big-shoulders-display/latin-900'
import '@fontsource/manrope/latin-400.css'
import '@fontsource/manrope/latin-500.css'
import '@fontsource/manrope/latin-600.css'
import '@fontsource/manrope/latin-700.css'
// Hero title (option 6 look) and descriptive paragraphs
import '@fontsource/montserrat/latin-600.css'
import '@fontsource/montserrat/latin-800.css'
import '@fontsource/montserrat/latin-900.css'
import './style.css'
import App from './App.vue'
import router from './router'
import { reveal, revealStagger, lines } from './directives/reveal'
import { parallax } from './directives/parallax'
import { countUp } from './directives/countUp'

createApp(App)
  .use(router)
  .directive('reveal', reveal)
  .directive('reveal-stagger', revealStagger)
  .directive('lines', lines)
  .directive('parallax', parallax)
  .directive('count-up', countUp)
  .mount('#app')
