import type { CategoryDefinition, FeatureModuleManifest, ModuleDomain } from '@core/types/module'
import { MODULE_CATEGORIES } from './categories'

/**
 * 基于 Vite 编译期静态扫描的插件化模块自动注册表
 * 扫描规则：自动发现 `src/modules/** /manifest.ts` 中导出的模块清单。
 * 优势：
 * 1. 新增模块“零侵入”：无需手工修改 router、菜单配置或全局索引文件；
 * 2. 模块解耦：模块通过 ID 关联，各模块独立维护入口与实现；
 * 3. 代码分割：manifest 仅加载轻量元数据，页面组件通过 `() => import(...)` 按需加载。
 */
const manifestModules = import.meta.glob<{ default: FeatureModuleManifest }>(
  '/src/modules/**/manifest.ts',
  { eager: true },
)

export function buildRegistry(files: typeof manifestModules): FeatureModuleManifest[] {
  const seenIds = new Set<string>()
  const seenSlugs = new Set<string>()
  const list: FeatureModuleManifest[] = []

  for (const [filePath, mod] of Object.entries(files)) {
    const manifest = mod?.default
    if (!manifest) {
      console.warn(`[ModuleRegistry] 忽略未提供 default 导出的清单文件: ${filePath}`)
      continue
    }

    if (
      !MODULE_CATEGORIES.some((c) => c.key === manifest.category && c.domain === manifest.domain)
    ) {
      throw new Error(`[ModuleRegistry] 模块分类与功能域不匹配 "${manifest.id}" (${filePath})`)
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(manifest.slug)) {
      throw new Error(`[ModuleRegistry] 非法模块 slug "${manifest.slug}" (${filePath})`)
    }
    if (!Number.isFinite(manifest.order)) {
      throw new Error(`[ModuleRegistry] 模块排序必须为有限数字 "${manifest.id}" (${filePath})`)
    }

    if (seenIds.has(manifest.id)) {
      throw new Error(`[ModuleRegistry] 检测到重复的模块 ID "${manifest.id}" (${filePath})`)
    }
    const domainSlug = `${manifest.domain}/${manifest.slug}`
    if (seenSlugs.has(domainSlug)) {
      throw new Error(`[ModuleRegistry] 检测到重复的模块路由路径 "${domainSlug}" (${filePath})`)
    }

    seenIds.add(manifest.id)
    seenSlugs.add(domainSlug)
    list.push(manifest)
  }

  return list.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'zh-CN'))
}

const ALL_MODULES: ReadonlyArray<FeatureModuleManifest> = Object.freeze(
  buildRegistry(manifestModules),
)

export interface GroupedCategoryModules {
  category: CategoryDefinition
  items: FeatureModuleManifest[]
}

export const moduleRegistry = {
  /** 获取全部已注册模块 */
  getAll(): ReadonlyArray<FeatureModuleManifest> {
    return ALL_MODULES
  },

  /** 按一级功能域筛选模块 */
  getByDomain(domain: ModuleDomain): FeatureModuleManifest[] {
    return ALL_MODULES.filter((m) => m.domain === domain)
  },

  /** 根据唯一 ID 查找模块（用于跨模块安全跳转，目标不存在时优雅降级） */
  getById(id: string): FeatureModuleManifest | undefined {
    return ALL_MODULES.find((m) => m.id === id)
  },

  /** 获取模块对应的前端路由路径 */
  resolveRoutePath(manifest: FeatureModuleManifest): string {
    const prefix = manifest.domain === 'knowledge' ? '/knowledge' : '/tools'
    return `${prefix}/${manifest.slug}`
  },

  /** 按专业分类分组输出（仅返回非空分类或可选包含空规划分类） */
  getGroupedByDomain(domain: ModuleDomain, includeEmpty = false): GroupedCategoryModules[] {
    const categories = MODULE_CATEGORIES.filter((c) => c.domain === domain).sort(
      (a, b) => a.order - b.order,
    )

    return categories
      .map((category) => ({
        category,
        items: ALL_MODULES.filter((m) => m.domain === domain && m.category === category.key),
      }))
      .filter((group) => includeEmpty || group.items.length > 0)
  },

  /** 大小写无关的子串检索（标题、副标题、简介与标签） */
  search(query: string): FeatureModuleManifest[] {
    const q = query.trim().toLowerCase()
    if (!q) return [...ALL_MODULES]

    return ALL_MODULES.filter((m) => {
      const haystack = [m.title, m.subtitle, m.summary, ...m.tags].join(' ').toLowerCase()
      return haystack.includes(q)
    })
  },
}
