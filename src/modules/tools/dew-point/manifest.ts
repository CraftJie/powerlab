import type { FeatureModuleManifest } from '@core/types/module'

export default {
  id: 'tool:dew-point',
  slug: 'dew-point',
  domain: 'tool',
  category: 'environment',
  title: '露点计算器',
  subtitle: 'Dew Point Calculator',
  summary: '输入空气温度与相对湿度，即时计算露点温度，了解水汽凝结条件。',
  icon: 'Droplets',
  tags: ['露点', '温度', '湿度', '凝露', 'Dew Point', 'RH'],
  order: 35,
  status: 'ready',
  component: () => import('./DewPointView.vue'),
} satisfies FeatureModuleManifest
