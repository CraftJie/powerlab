import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { moduleRegistry } from '@core/registry/moduleRegistry'

/**
 * 由模块注册表动态生成子路由，彻底消除手工维护路由表的耦合点
 */
function generateModuleRoutes(): RouteRecordRaw[] {
  return moduleRegistry.getAll().map((manifest) => ({
    path: moduleRegistry.resolveRoutePath(manifest),
    name: manifest.id,
    component: manifest.component,
    props: { module: manifest },
    meta: {
      moduleId: manifest.id,
      title: manifest.title,
      domain: manifest.domain,
    },
  }))
}

const staticRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'portal-home',
    component: () => import('@/views/HomeView.vue'),
    meta: { title: '主页' },
  },
  {
    path: '/knowledge',
    name: 'knowledge-index',
    redirect: '/',
  },
  {
    path: '/tools',
    name: 'tools-index',
    redirect: '/',
  },
  ...generateModuleRoutes(),
  {
    path: '/tools/notch-designer',
    redirect: '/tools/filter-designer',
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: '页面未找到' },
  },
]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: staticRoutes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.afterEach((to) => {
  const pageTitle = typeof to.meta.title === 'string' ? to.meta.title : 'PowerLab Hub'
  document.title = `${pageTitle} | PowerLab Hub`
})
