import type { FeatureModuleManifest } from '@core/types/module'

export default {
  id: 'knowledge:buck-converter',
  slug: 'buck-converter',
  domain: 'knowledge',
  category: 'dc-dc-topology',
  title: 'Buck 降压变换器',
  subtitle: 'Buck Converter',
  summary: '降压变换器知识条目，预留正文与关联模块入口。',
  icon: 'ArrowDownUp',
  tags: ['Buck', 'DC-DC'],
  order: 10,
  status: 'skeleton',
  relatedModules: [{ targetId: 'knowledge:boost-converter', relationLabel: '同类模块' }],
  component: () => import('./BuckKnowledgeView.vue'),
} satisfies FeatureModuleManifest
