import type { FeatureModuleManifest } from '@core/types/module'

export default {
  id: 'tool:pid-simulator',
  slug: 'pid-simulator',
  domain: 'tool',
  category: 'control-loop',
  title: 'PID 参数仿真器',
  subtitle: 'PID Tuning Simulator',
  summary: '调整 Kp、Ki、Kd 与对象参数，观察闭环阶跃响应、超调量和稳定时间。',
  icon: 'Gauge',
  tags: ['PID', '控制器', '参数整定', '阶跃响应', '闭环', 'Kp', 'Ki', 'Kd', 'Tuning'],
  order: 25,
  status: 'ready',
  featured: {
    actionLabel: '打开 PID 仿真器',
    description: '在可视化闭环仿真中快速比较 P、PI 与 PID 参数效果。',
    highlights: ['实时阶跃响应', '输出限幅与抗积分饱和', '关键性能指标'],
  },
  component: () => import('./PidSimulatorView.vue'),
} satisfies FeatureModuleManifest
