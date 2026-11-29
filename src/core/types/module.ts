import type { Component } from 'vue'

/**
 * 平台一级功能域分类
 * - knowledge: 电力电子理论与拓扑知识库（如 Buck/Boost 原理、控制建模）
 * - tool: 在线交互式工程设计工具（如 LC/LCL 滤波器、陷波器、磁性元件设计）
 */
export type ModuleDomain = 'knowledge' | 'tool'

/**
 * 二级业务分组分类（可扩展）
 */
export type ModuleCategory =
  | 'dc-dc-topology' // DC-DC 变换器拓扑
  | 'dc-ac-inverter' // 逆变器与调制技术
  | 'filter-design' // 无源/有源滤波器与陷波器设计
  | 'control-loop' // 环路补偿与离散控制设计
  | 'magnetics-thermal' // 磁性元件与热损耗设计
  | 'environment' // 环境温湿度计算

/**
 * 模块成熟度状态（内部维护元数据，不展示开发状态徽标）
 */
export type ModuleStatus = 'ready' | 'demo' | 'skeleton' | 'planned'

/**
 * 模块间松耦合联动引用（不产生代码级 import 依赖，仅通过 ID 寻址）
 */
export interface RelatedModuleLink {
  /** 目标模块的唯一 ID */
  targetId: string
  /** 关联说明（例如：“配套输出 LC 滤波器参数计算”） */
  relationLabel: string
}

/**
 * 平台统一功能模块注册清单（Manifest 契约）
 * 任何新增的知识条目或设计工具，只需在自身目录下导出符合此接口的 manifest.ts 即可自动挂载，
 * 无需修改主路由、顶部导航或首页目录代码。
 */
export interface FeatureModuleManifest {
  /** 全局唯一标识符，推荐格式：<domain>:<slug>，如 'knowledge:buck-converter' */
  id: string
  /** URL 路由短路径（不含前缀），如 'buck-converter' */
  slug: string
  /** 一级功能域 */
  domain: ModuleDomain
  /** 二级专业分类 */
  category: ModuleCategory
  /** 模块主标题 */
  title: string
  /** 简短副标题或英文名 */
  subtitle: string
  /** 模块简介（展示于首页卡片、搜索面板与页头） */
  summary: string
  /** Lucide 图标名称标识 */
  icon: string
  /** 检索关键词（支持中文、英文缩写如 CCM/DCM/Bode/Notch） */
  tags: string[]
  /** 目录中的排序权重（越小越靠前） */
  order: number
  /** 当前模块开发状态 */
  status: ModuleStatus
  /** 可选首页推荐。多个工具配置时，按 order 选取第一个；省略则不推荐。 */
  featured?: {
    actionLabel: string
    description: string
    highlights: string[]
  }
  /** 关联的知识或工具模块（通过 ID 松耦合互跳） */
  relatedModules?: RelatedModuleLink[]
  /** 异步加载页面，路由通过 module prop 传入当前清单。 */
  component: () => Promise<{ default: Component }>
}

/**
 * 分类元数据定义（用于导航树分组渲染）
 */
export interface CategoryDefinition {
  key: ModuleCategory
  domain: ModuleDomain
  label: string
  description: string
  order: number
}
