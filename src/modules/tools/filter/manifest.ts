import type { FeatureModuleManifest } from '@core/types/module'

export default {
  id: 'tool:filter-designer',
  slug: 'filter-designer',
  domain: 'tool',
  category: 'filter-design',
  title: '滤波器设计与特性分析',
  subtitle: 'Filter Designer',
  summary: '低通、高通、带通、带阻与陷波；交互查看频率响应、群时延和时域响应，导出系数与代码。',
  icon: 'Filter',
  tags: [
    'Filter',
    '滤波器',
    'Bode',
    '伯德图',
    '低通',
    '高通',
    '带通',
    '带阻',
    '陷波',
    '群时延',
    'SOS',
    '数字滤波器',
  ],
  order: 30,
  status: 'demo',
  featured: {
    actionLabel: '打开滤波器工作台',
    description: '从一阶 RC 到数字滤波器，在同一工作台探索频域与时域。',
    highlights: ['5 类滤波器', '4 种响应视图', '系数与代码导出'],
  },
  component: () => import('./FilterWorkbenchView.vue'),
} satisfies FeatureModuleManifest
