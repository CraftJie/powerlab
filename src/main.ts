import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './app/App.vue'
import { router } from '@core/router'
import './assets/styles/global.css'

createApp(App).use(createPinia()).use(router).mount('#app')
