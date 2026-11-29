import type { FeatureModuleManifest } from '@core/types/module'

export default {
  id: 'knowledge:boost-converter',
  slug: 'boost-converter',
  domain: 'knowledge',
  category: 'dc-dc-topology',
  title: 'Boost 升压变换器',
  subtitle: 'Boost Converter',
  summary: '升压变换器知识条目，预留正文与关联模块入口。',
  icon: 'Zap',
  tags: ['Boost', 'DC-DC'],
  order: 20,
  status: 'skeleton',
  relatedModules: [{ targetId: 'knowledge:buck-converter', relationLabel: '同类模块' }],
  component: () => import('./BoostKnowledgeView.vue'),
} satisfies FeatureModuleManifest
