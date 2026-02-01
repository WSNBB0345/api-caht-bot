<template>
  <div class="home-view">
    <div class="home-container">
      <div class="home-header">
        <div class="logo">
          <el-icon :size="64"><ChatDotRound /></el-icon>
          <h1>Model API Visualizer</h1>
          <p>通用 AI 模型 API 可视化管理工具</p>
        </div>
      </div>

      <div class="quick-start" v-if="apiStore.activeConfig">
        <el-card class="start-card" @click="$router.push('/chat')">
          <el-icon :size="48"><ChatDotRound /></el-icon>
          <h3>开始聊天</h3>
          <p>使用当前配置的 API 开始对话</p>
        </el-card>
        <el-card class="start-card" @click="$router.push('/settings')">
          <el-icon :size="48"><Setting /></el-icon>
          <h3>API 配置</h3>
          <p>管理您的 API 配置和模型参数</p>
        </el-card>
      </div>

      <div class="setup-guide" v-else>
        <el-empty description="尚未配置 API">
          <el-button type="primary" @click="$router.push('/settings')">去配置</el-button>
        </el-empty>
      </div>

      <div class="features">
        <h2>功能特性</h2>
        <div class="feature-grid">
          <div class="feature-item">
            <el-icon><Connection /></el-icon>
            <h4>多平台支持</h4>
            <p>支持 OpenAI、Anthropic Claude、Google Gemini 等主流 AI 模型</p>
          </div>
          <div class="feature-item">
            <el-icon><ChatDotRound /></el-icon>
            <h4>实时对话</h4>
            <p>流畅的流式响应体验，支持 Markdown 渲染和代码高亮</p>
          </div>
          <div class="feature-item">
            <el-icon><FolderOpened /></el-icon>
            <h4>会话管理</h4>
            <p>创建、编辑、删除会话，记录聊天历史</p>
          </div>
          <div class="feature-item">
            <el-icon><Document /></el-icon>
            <h4>提示词模板</h4>
            <p>预设常用提示词，支持自定义模板</p>
          </div>
        </div>
      </div>

      <div class="footer">
        <p>数据存储在本地，保护您的隐私安全</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { ChatDotRound, Setting, Connection, FolderOpened, Document } from '@element-plus/icons-vue'
import { useApiStore } from '@/stores/api'

const apiStore = useApiStore()

onMounted(async () => {
  await apiStore.loadConfigs()
})
</script>

<style scoped>
.home-view {
  height: 100%;
  overflow-y: auto;
  background: linear-gradient(135deg, #0d0d1a 0%, #1a1a2e 100%);
}

.home-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 40px 20px;
}

.home-header {
  text-align: center;
  margin-bottom: 60px;
}

.logo {
  margin-bottom: 40px;
}

.logo .el-icon {
  color: #6366f1;
  margin-bottom: 16px;
}

.logo h1 {
  font-size: 36px;
  font-weight: 700;
  margin-bottom: 8px;
  background: linear-gradient(135deg, #6366f1, #a855f7);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.logo p {
  color: #888;
  font-size: 16px;
}

.quick-start {
  display: flex;
  gap: 24px;
  justify-content: center;
  margin-bottom: 60px;
}

.start-card {
  width: 200px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  background: #1a1a2e;
  border-color: #3a3a5e;
}

.start-card:hover {
  transform: translateY(-8px);
  border-color: #6366f1;
  box-shadow: 0 10px 40px rgba(99, 102, 241, 0.2);
}

.start-card .el-icon {
  color: #6366f1;
  margin-bottom: 16px;
}

.start-card h3 {
  margin: 8px 0;
  color: #e0e0e0;
}

.start-card p {
  font-size: 12px;
  color: #888;
}

.features {
  margin-bottom: 40px;
}

.features h2 {
  text-align: center;
  margin-bottom: 32px;
  font-size: 24px;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 24px;
}

.feature-item {
  text-align: center;
  padding: 24px;
  background: #1a1a2e;
  border-radius: 12px;
  border: 1px solid #3a3a5e;
}

.feature-item .el-icon {
  font-size: 32px;
  color: #6366f1;
  margin-bottom: 12px;
}

.feature-item h4 {
  margin: 8px 0;
  color: #e0e0e0;
}

.feature-item p {
  font-size: 13px;
  color: #888;
  line-height: 1.6;
}

.footer {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #3a3a5e;
}

.footer p {
  color: #666;
  font-size: 13px;
}

.setup-guide {
  margin-bottom: 60px;
}
</style>
