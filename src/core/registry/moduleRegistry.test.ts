import { describe, expect, it } from 'vitest'
import { buildRegistry, moduleRegistry as registry } from './moduleRegistry'
import type { FeatureModuleManifest } from '@core/types/module'
import { posix } from 'node:path'

const moduleSources = import.meta.glob<string>('/src/modules/**/*.{ts,vue}', {
  eager: true,
  query: '?raw',
  import: 'default',
})
const platformSources = import.meta.glob<string>('/src/{app,views,shared,core}/**/*.{ts,vue}', {
  eager: true,
  query: '?raw',
  import: 'default',
})

function moduleImports(source: string): string[] {
  return [...source.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)['"]([^'"]+)['"]/g)].map(
    (match) => match[1]!,
  )
}

function resolveImport(file: string, specifier: string): string {
  if (specifier.startsWith('.')) return posix.resolve(posix.dirname(file), specifier)
  if (specifier.startsWith('@/')) return '/src/' + specifier.slice(2)
  if (specifier.startsWith('@modules/')) return '/src/modules/' + specifier.slice(9)
  return specifier
}

const sample: FeatureModuleManifest = {
  id: 'tool:example',
  slug: 'example',
  domain: 'tool',
  category: 'filter-design',
  title: '示例',
  subtitle: 'Example',
  summary: '测试清单',
  icon: 'Wrench',
  tags: [],
  order: 10,
  status: 'skeleton',
  component: async () => ({ default: {} }),
}

describe('模块注册表', () => {
  it('支持空目录与缺失关联', () => {
    expect(buildRegistry({})).toEqual([])
    expect(registry.getById('missing:target')).toBeUndefined()
  })
  it('拒绝重复 ID', () => {
    expect(() =>
      buildRegistry({ a: { default: sample }, b: { default: { ...sample, slug: 'other' } } }),
    ).toThrow('重复的模块 ID')
  })
  it('拒绝同域重复路由', () => {
    expect(() =>
      buildRegistry({ a: { default: sample }, b: { default: { ...sample, id: 'tool:other' } } }),
    ).toThrow('重复的模块路由')
  })
  it('允许跨域共享 slug', () => {
    expect(
      buildRegistry({
        a: { default: sample },
        b: {
          default: {
            ...sample,
            id: 'knowledge:example',
            domain: 'knowledge',
            category: 'dc-dc-topology',
          },
        },
      }),
    ).toHaveLength(2)
  })
  it('拒绝分类跨域、非法 slug 和无效排序', () => {
    expect(() =>
      buildRegistry({ a: { default: { ...sample, category: 'dc-dc-topology' } } }),
    ).toThrow('模块分类与功能域不匹配')
    expect(() => buildRegistry({ a: { default: { ...sample, slug: '../other' } } })).toThrow(
      '非法模块 slug',
    )
    expect(() => buildRegistry({ a: { default: { ...sample, order: NaN } } })).toThrow(
      '模块排序必须为有限数字',
    )
  })
  it('模块拥有本地页面入口，不导入其他模块的私有文件', () => {
    for (const [file, source] of Object.entries(moduleSources)) {
      const owner = file.match(/^\/src\/modules\/[^/]+\/[^/]+\//)?.[0]
      if (!owner) throw new Error(`模块文件不在独立目录内：${file}`)
      if (file.endsWith('/manifest.ts')) {
        expect(source, file).toMatch(/component:\s*\(\)\s*=>\s*import\(['"]\.\//)
      }
      for (const specifier of moduleImports(source)) {
        const target = resolveImport(file, specifier)
        if (target.startsWith('/src/modules/')) {
          expect(target.startsWith(owner), `${file} 不应依赖 ${target}`).toBe(true)
        }
      }
    }
  })
  it('平台层通过注册表发现模块，不直接导入模块实现', () => {
    for (const [file, source] of Object.entries(platformSources)) {
      if (file.endsWith('.test.ts')) continue
      for (const specifier of moduleImports(source)) {
        expect(
          resolveImport(file, specifier).startsWith('/src/modules/'),
          `${file}: ${specifier}`,
        ).toBe(false)
      }
    }
  })
  it('目录、按 ID 寻址和分类使用同一份清单', () => {
    for (const domain of ['tool', 'knowledge'] as const) {
      const items = registry.getByDomain(domain)
      expect(registry.getGroupedByDomain(domain).flatMap((g) => g.items)).toEqual(
        expect.arrayContaining(items),
      )
      for (const m of items) {
        expect(registry.getById(m.id)).toBe(m)
        expect(registry.resolveRoutePath(m)).toBe(
          (domain === 'tool' ? '/tools/' : '/knowledge/') + m.slug,
        )
      }
    }
  })
  it('按名称和标签搜索，忽略大小写和查询两端空白', () => {
    const m = registry.getAll()[0]
    if (!m) throw new Error('缺少模块检索样本')
    expect(registry.search(' ' + m.subtitle.toUpperCase() + ' ')).toContain(m)
    expect(registry.search(m.tags[0]!)).toContain(m)
    expect(registry.search('no-such-module')).toEqual([])
    expect(registry.search('  ')).toEqual(registry.getAll())
  })
  it('已注册的异步入口均可加载', async () => {
    for (const m of registry.getAll()) {
      expect((await m.component()).default).toBeTruthy()
    }
  })
})
