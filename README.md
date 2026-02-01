# Model API Visualizer

一个通用的 AI 模型 API 可视化管理网页应用，让用户无需编程即可配置和使用各种 AI 模型 API。

## 功能特性

- **多平台 API 支持**：OpenAI、Anthropic Claude、Google Gemini、MiniMax 等
- **实时对话**：支持流式响应，Markdown 渲染，代码高亮
- **会话管理**：创建、编辑、删除会话，保存历史记录
- **数据持久化**：本地存储，保护隐私
- **用户系统**：注册登录，多用户数据隔离
- **导入导出**：备份和恢复配置数据

## 技术栈

- Vue 3 - 前端框架
- Vite - 构建工具
- Pinia - 状态管理
- Element Plus - UI 组件库
- marked - Markdown 渲染
- highlight.js - 代码高亮

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173

### 构建生产版本

```bash
npm run build
```

## 使用说明

### 1. 注册/登录

- 首次使用需要注册账号
- 也可选择游客模式体验功能（数据不会保存）

### 2. 配置 API

1. 进入「设置」-「API 配置」
2. 点击「添加配置」
3. 选择服务提供商，填写 API 地址和密钥
4. 保存后即可使用

### 3. 开始对话

1. 在首页选择或创建会话
2. 选择已配置的 API 模型
3. 输入消息开始对话

## 支持的 API 提供商

| 提供商 | 类型 | API 地址 | 模型 |
|--------|------|----------|------|
| OpenAI | openai | https://api.openai.com/v1 | GPT-4, GPT-3.5-turbo |
| Anthropic Claude | anthropic | https://api.anthropic.com/v1 | Claude 3 系列 |
| MiniMax (Claude兼容) | anthropic | /minimax/anthropic (代理) | MiniMax-M2 |
| Google Gemini | google | https://generativelanguage.googleapis.com/v1 | Gemini Pro/Ultra |
| 自定义 | custom | 自定义 | 自定义 |

### MiniMax 配置说明

MiniMax 使用与 Anthropic Claude 兼容的 API 格式。在开发环境下，应用通过 Vite 代理转发请求：

- 预设 API 地址：`/minimax/anthropic`
- 代理目标：`https://api.minimaxi.com`
- 请求路径：`/minimax/anthropic/v1/messages`

**注意**：生产环境部署时需要自行配置代理服务器。

## 数据存储

所有数据存储在浏览器本地 storage 中：
- `api-configs-{userId}` - API 配置
- `sessions-{userId}` - 会话列表
- `messages-{userId}-{sessionId}` - 聊天记录

## 项目结构

```
model-api-visualizer/
├── src/
│   ├── components/     # 公共组件
│   ├── views/          # 页面视图
│   ├── stores/         # Pinia 状态管理
│   ├── router/         # 路由配置
│   ├── App.vue         # 根组件
│   └── main.js         # 入口文件
├── index.html
├── vite.config.js      # Vite 配置
└── package.json
```

## 许可证

MIT
