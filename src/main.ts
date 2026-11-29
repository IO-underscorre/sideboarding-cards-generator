import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import { setupI18n } from './i18n'
import { loadCardFonts } from './render/fonts'
import { useDecksStore } from './stores/decks'
import './styles/tokens.css'
import './styles/base.css'

// Language first: the sample deck and default names are created in it.
const i18n = await setupI18n()

const app = createApp(App)
app.use(createPinia())
app.use(i18n)

void loadCardFonts()
// Mount with the saved decks already in place, so the sample never flashes by.
await useDecksStore().load()

app.mount('#app')
