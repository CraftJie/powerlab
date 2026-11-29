# PowerLab · 电力电子工作台

Vue 3 + TypeScript + Vite 的本地网站。知识与工具按模块独立维护，平台统一负责导航、目录、搜索、主题与路由。

主页按工具与知识分组展示所有功能，支持即时搜索。原工具箱与知识库目录地址重定向到主页，具体功能页面地址保持可访问。当前功能名称显示在网站顶栏，子页直接展示操作区；开发状态仅作为内部元数据维护。

露点计算器位于 `src/modules/tools/dew-point/`，使用 Magnus 液态水近似公式；输入空气温度（−40～60 °C）和相对湿度（大于 0% 且不超过 100%）后自动更新，无需点击计算。零下露点不等同于霜点。

PID 参数仿真器位于 `src/modules/tools/pid/`，用于一阶对象的闭环阶跃响应参数探索。它支持 Kp、Ki、Kd、采样时间、仿真时长、对象增益、时间常数、输出限幅和阶跃扰动，实时绘制过程输出、设定值与控制量，并显示上升时间、超调量、稳定时间和稳态误差。仿真采用 `G(s) = K / (τs + 1)`，控制器为并联 PID，并包含输出饱和与条件积分抗饱和处理；结果用于参数趋势判断，不替代实际系统的离散化、延迟、噪声和执行器验证。

## 本次需求与问题记录

本次新增需求是“增加一个 PID 控制器参数工具模拟”。实现要求如下：

- 作为独立工具模块自动注册到首页、搜索和 `/tools/pid-simulator` 路由。
- 参数修改后立即更新仿真，不增加“计算”按钮；提供常用 PID 快捷配置和重置。
- 页面使用现有工作台的卡片、配色和顶部导航规范。PID 页面不单独显示大标题，直接进入参数区，与露点和滤波器工具的内容密度保持一致。
- 对极端输入做保护：参数非有限值回退、仿真时长限制为 1～120 秒、采样点数量受限，避免浏览器因超长仿真卡顿。

验证过程中遇到过两类环境问题：pnpm 首次执行时因无交互终端拒绝清理 `node_modules`，随后旧的虚拟依赖链接导致 `estree-walker` 报 `ERR_PACKAGE_PATH_NOT_EXPORTED`。这属于本地依赖目录问题，不是业务代码错误。重新链接依赖后，类型检查、PID 数值边界检查、现有 14 项测试、ESLint 和生产构建均通过。若再次遇到同类错误，先在项目目录执行 `CI=true pnpm install --force`，再重试检查命令。

## 打开网站

双击本目录的 **打开网站.cmd**，保持启动窗口开启。浏览器未自动打开时，访问窗口中显示的 Local 地址，通常为 `http://127.0.0.1:5173/`。

首次在新电脑运行，需要安装 Node.js 与 pnpm，并在本目录执行 `pnpm install`。启动脚本优先使用系统 Node.js，也兼容当前电脑已有的 Codex 运行时。

## 从哪里修改内容

| 想修改什么                             | 文件或目录                                                                 |
| -------------------------------------- | -------------------------------------------------------------------------- |
| Buck 知识                              | [src/modules/knowledge/buck/](src/modules/knowledge/buck/)                 |
| Boost 知识                             | [src/modules/knowledge/boost/](src/modules/knowledge/boost/)               |
| 滤波器工具                             | [src/modules/tools/filter/](src/modules/tools/filter/)                     |
| 露点计算器                             | [src/modules/tools/dew-point/](src/modules/tools/dew-point/)               |
| PID 参数仿真器                         | [src/modules/tools/pid/](src/modules/tools/pid/)                           |
| 模块名称、分类、排序、状态、推荐与关联 | 对应目录的 `manifest.ts`                                                   |
| 所有模块的自动发现和查询               | [src/core/registry/moduleRegistry.ts](src/core/registry/moduleRegistry.ts) |
| 分类名称和顺序                         | [src/core/registry/categories.ts](src/core/registry/categories.ts)         |
| 统一页面外壳                           | [src/app/AppShell.vue](src/app/AppShell.vue)                               |
| 全站配色                               | [src/assets/styles/tokens.css](src/assets/styles/tokens.css)               |

新增模块的方法、依赖边界与维护约定统一见 **[模块管理指南](docs/MODULES.md)**。

## 目录怎么分

```text
src/
├─ modules/                知识与工具的实际内容，只在这里新增业务
│  ├─ knowledge/
│  │  ├─ buck/             清单 + Buck 独立页面
│  │  └─ boost/            清单 + Boost 独立页面
│  └─ tools/
│     ├─ filter/           清单 + Vue 入口 + 滤波器交互文档
│     ├─ dew-point/        清单 + 露点计算器 + 计算与测试
│     └─ pid/              清单 + PID 仿真页面 + 一阶对象仿真模型
├─ core/                   模块契约、注册表、分类、路由和主题状态
├─ shared/                 通用卡片、搜索、图标和页面外壳
├─ app/                    顶部导航与应用装配
├─ views/                  首页和 404
└─ assets/styles/          全站样式
```

滤波器是理想传递函数的交互演示（`demo`），包含陷波、频域、时域、系数与代码导出；未做硬件非理想效应和工程设计验证。独立陷波器占位已删除，原地址转向滤波器工作台。Buck、Boost 目前仍是占位（`skeleton`），各自已有独立页面，不能当作已完成的知识。

## 哪些文件不能随便删除

- `node_modules/`：运行依赖，文件最多；删除后网站不能启动，需重新安装。
- `package.json`、`pnpm-lock.yaml`、`pnpm-workspace.yaml`：依赖、版本与安装脚本规则。
- `index.html`、`vite.config.ts`、`tsconfig.json`、Tailwind/PostCSS 配置：入口和构建配置。
- ESLint/Prettier 配置、注册表测试：检查代码质量和模块边界。

`dist/` 仅是 `pnpm build` 生成的发布产物，可删除；双击启动使用源码，不依赖它。依赖目录中的缓存由工具自行管理，日常维护只需要关注 `src/modules/`。

## 开发与检查

```powershell
pnpm dev
pnpm typecheck
pnpm lint
pnpm test
pnpm format:check
pnpm build
```

部署时上传构建生成的 `dist/`。服务器需要将 `/tools/*`、`/knowledge/*` 等页面请求回退到 `index.html`，静态资源仍返回真实文件或 404。子路径部署还需配置 Vite `base`。
