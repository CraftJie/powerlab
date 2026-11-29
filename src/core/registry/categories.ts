import type { CategoryDefinition } from '@core/types/module'

export const MODULE_CATEGORIES: CategoryDefinition[] = [
  {
    key: 'environment',
    domain: 'tool',
    label: '环境与温湿度',
    description: '露点、温湿度与凝结条件计算',
    order: 40,
  },
  {
    key: 'dc-dc-topology',
    domain: 'knowledge',
    label: 'DC-DC 变换器拓扑',
    description: '隔离与非隔离直流变换拓扑稳态推导、工作模式与关键波形原理',
    order: 10,
  },
  {
    key: 'dc-ac-inverter',
    domain: 'knowledge',
    label: '逆变与调制理论',
    description: '单相/三相逆变拓扑、SPWM/SVPWM 调制与谐波特性基础知识',
    order: 20,
  },
  {
    key: 'filter-design',
    domain: 'tool',
    label: '滤波器与陷波器设计',
    description: '无源 LC/LCL 功率滤波器、数字双二阶（Biquad）陷波器参数综合与频域评估',
    order: 10,
  },
  {
    key: 'control-loop',
    domain: 'tool',
    label: '控制环路与补偿器',
    description: 'Type II/III 补偿网络、PID 离散化及环路稳定裕度辅助设计工具',
    order: 20,
  },
  {
    key: 'magnetics-thermal',
    domain: 'tool',
    label: '磁性元件与损耗估算',
    description: '高频电感/变压器 AP 法选型与开关器件损耗评估工具',
    order: 30,
  },
]
