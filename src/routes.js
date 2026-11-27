import {createRouter, createWebHistory} from 'vue-router'
import Home from './pages/App-home.vue'
import Modes from './pages/App-modes.vue'


const routes = [
    { path: '/', component: Home },
    { path: '/modes', component: Modes },
    { path: '/statistics', component: () => import('./pages/App-statistics.vue') },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

export default router