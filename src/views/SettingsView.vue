<template>
  <div class="settings-view">
    <div class="settings-header">
      <el-page-header @back="$router.push('/')">
        <template #content>
          <span class="page-title">设置</span>
        </template>
      </el-page-header>
    </div>

    <div class="settings-content">
      <el-tabs v-model="activeTab" class="settings-tabs">
        <!-- Account Tab -->
        <el-tab-pane label="账户" name="account">
          <div class="account-section">
            <div class="user-info" v-if="userStore.currentUser">
              <el-avatar :size="64" icon="UserFilled" />
              <div class="user-details">
                <h3>{{ userStore.currentUser.username }}</h3>
                <el-tag v-if="userStore.currentUser?.id === 'guest'" type="warning" size="small">游客模式</el-tag>
                <el-tag v-else type="success" size="small">已登录</el-tag>
              </div>
            </div>

            <div class="account-actions" v-if="userStore.currentUser">
              <el-button v-if="userStore.currentUser?.id !== 'guest'" @click="switchAccount">
                切换账户
              </el-button>
              <el-button @click="handleLogout">
                {{ userStore.currentUser?.id === 'guest' ? '返回登录' : '退出登录' }}
              </el-button>
            </div>

            <el-divider />

            <div class="account-info">
              <h4>账户说明</h4>
              <ul>
                <li>登录后您的 API 配置、会话记录和提示词模板将保存在本地</li>
                <li>数据仅存储在当前浏览器和设备</li>
                <li>建议定期使用导出功能备份数据</li>
              </ul>
            </div>
          </div>
        </el-tab-pane>

        <!-- API Config Tab -->
        <el-tab-pane label="API 配置" name="api">
          <ApiConfig />
        </el-tab-pane>

        <!-- Data Management Tab -->
        <el-tab-pane label="数据管理" name="data">
          <div class="data-management">
            <h3>导入导出</h3>

            <div class="data-section">
              <div class="data-item">
                <div class="data-info">
                  <h4>导出全部数据</h4>
                  <p>将所有配置、会话和消息导出为 JSON 文件</p>
                </div>
                <el-button @click="exportAllData">导出</el-button>
              </div>

              <div class="data-item">
                <div class="data-info">
                  <h4>导入数据</h4>
                  <p>从 JSON 文件导入数据（会合并而非覆盖）</p>
                </div>
                <el-button @click="importData">导入</el-button>
                <input
                  type="file"
                  ref="fileInput"
                  accept=".json"
                  style="display: none"
                  @change="onFileSelected"
                />
              </div>

              <div class="data-item danger">
                <div class="data-info">
                  <h4>清除当前用户数据</h4>
                  <p>删除当前账户的所有本地数据（无法恢复）</p>
                </div>
                <el-button type="danger" @click="clearUserData">清除</el-button>
              </div>
            </div>

            <h3>数据统计</h3>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="当前用户">
                {{ userStore.currentUser?.username || (userStore.isLoggedIn ? '已登录' : '未登录') }}
              </el-descriptions-item>
              <el-descriptions-item label="API 配置数">
                {{ apiStore.configs.length }}
              </el-descriptions-item>
              <el-descriptions-item label="会话数">
                {{ sessionStore.sessions.length }}
              </el-descriptions-item>
              <el-descriptions-item label="存储使用">
                {{ storageUsage }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </el-tab-pane>

        <!-- About Tab -->
        <el-tab-pane label="关于" name="about">
          <div class="about-section">
            <div class="app-info">
              <el-icon :size="64"><ChatDotRound /></el-icon>
              <h2>Model API Visualizer</h2>
              <p>版本 1.0.0</p>
            </div>

            <div class="about-content">
              <p>一个通用的 AI 模型 API 可视化管理网页应用，让用户无需编程即可配置和使用各种 AI 模型 API。</p>

              <h3>支持的功能</h3>
              <ul>
                <li>多平台 API 支持（OpenAI、Anthropic Claude、Google Gemini 等）</li>
                <li>实时对话和流式响应</li>
                <li>Markdown 渲染和代码高亮</li>
                <li>会话管理和历史记录</li>
                <li>自定义提示词模板</li>
                <li>本地数据存储，保护隐私</li>
              </ul>

              <h3>技术栈</h3>
              <ul>
                <li>Vue 3 - 前端框架</li>
                <li>Vite - 构建工具</li>
                <li>Pinia - 状态管理</li>
                <li>Element Plus - UI 组件库</li>
              </ul>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ChatDotRound, UserFilled } from '@element-plus/icons-vue'
import { useApiStore } from '@/stores/api'
import { useSessionStore } from '@/stores/session'
import { useChatStore } from '@/stores/chat'
import { useUserStore } from '@/stores/user'
import ApiConfig from '@/components/ApiConfig.vue'

const router = useRouter()
const apiStore = useApiStore()
const sessionStore = useSessionStore()
const chatStore = useChatStore()
const userStore = useUserStore()

const activeTab = ref('account')
const fileInput = ref(null)

const storageUsage = computed(() => {
  let total = 0
  for (const key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      total += localStorage[key].length * 2 // UTF-16
    }
  }
  if (total < 1024) return total + ' B'
  if (total < 1024 * 1024) return (total / 1024).toFixed(2) + ' KB'
  return (total / (1024 * 1024)).toFixed(2) + ' MB'
})

onMounted(() => {
  apiStore.loadConfigs()
  sessionStore.loadSessions()
  chatStore.loadAllMessages()
})

function handleLogout() {
  userStore.logout()
  router.push('/login')
}

function switchAccount() {
  userStore.logout()
  router.push('/login')
}

function exportAllData() {
  const exportData = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    user: userStore.currentUser || { id: 'guest', username: '游客' },
    apiConfigs: {
      configs: apiStore.configs,
      activeConfigId: apiStore.activeConfigId
    },
    sessions: sessionStore.exportData(),
    messages: chatStore.exportData()
  }

  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `model-api-visualizer-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)

  ElMessage.success('数据已导出')
}

function importData() {
  fileInput.value.click()
}

function onFileSelected(event) {
  const file = event.target.files[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = async (e) => {
    try {
      const data = JSON.parse(e.target.result)

      // Import each type of data
      if (data.apiConfigs) {
        const currentConfigs = apiStore.configs.map(c => c.name)
        const newConfigs = (data.apiConfigs.configs || []).filter(c => !currentConfigs.includes(c.name))
        apiStore.configs = [...apiStore.configs, ...newConfigs]
        apiStore.saveConfigs()
      }

      if (data.sessions) {
        sessionStore.importData(data.sessions)
      }

      if (data.messages) {
        chatStore.importData(data.messages)
      }

      ElMessage.success('数据导入成功')
    } catch (error) {
      ElMessage.error('导入失败：' + error.message)
    }
  }
  reader.readAsText(file)
  event.target.value = '' // Reset input
}

async function clearUserData() {
  try {
    await ElMessageBox.confirm(
      '此操作将删除当前用户的所有本地数据，包括 API 配置、会话记录和消息，且无法恢复。确定继续吗？',
      '危险操作',
      {
        type: 'error',
        confirmButtonText: '确定删除',
        cancelButtonText: '取消'
      }
    )

    const prefix = (userStore.currentUser?.id) || 'guest'

    // Clear localStorage keys for this user
    const keys = Object.keys(localStorage).filter(k =>
      k.startsWith(`api-configs-${prefix}`) ||
      k.startsWith(`sessions-${prefix}`) ||
      k.startsWith(`messages-${prefix}-`) ||
      k === `prompts-${prefix}`
    )

    for (const key of keys) {
      localStorage.removeItem(key)
    }

    // Reset stores
    apiStore.configs = []
    apiStore.activeConfigId = null
    sessionStore.sessions = []
    sessionStore.activeSessionId = null
    chatStore.messages = {}

    ElMessage.success('当前用户数据已清除')
  } catch {
    // User cancelled
  }
}
</script>

<style scoped>
.settings-view {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #0d0d1a;
}

.settings-header {
  padding: 16px 24px;
  border-bottom: 1px solid #3a3a5e;
  background: #1a1a2e;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
}

.settings-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.settings-tabs {
  max-width: 800px;
  margin: 0 auto;
}

.account-section {
  background: #1a1a2e;
  border-radius: 8px;
  padding: 24px;
  border: 1px solid #3a3a5e;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 24px;
}

.user-info .el-avatar {
  background: #6366f1;
}

.user-details h3 {
  margin: 0 0 8px;
  font-size: 20px;
}

.account-actions {
  display: flex;
  gap: 12px;
}

.account-info {
  margin-top: 16px;
}

.account-info h4 {
  margin: 0 0 12px;
  font-size: 14px;
}

.account-info ul {
  padding-left: 20px;
  color: #888;
  font-size: 13px;
}

.account-info li {
  margin-bottom: 8px;
}

.data-management h3 {
  margin: 24px 0 16px;
  font-size: 16px;
}

.data-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.data-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #1a1a2e;
  border-radius: 8px;
  border: 1px solid #3a3a5e;
}

.data-item.danger {
  border-color: #f56c6c;
}

.data-info h4 {
  margin: 0 0 4px;
  font-size: 14px;
}

.data-info p {
  margin: 0;
  font-size: 12px;
  color: #888;
}

.about-section {
  text-align: center;
  padding: 40px 20px;
}

.app-info {
  margin-bottom: 40px;
}

.app-info .el-icon {
  color: #6366f1;
  margin-bottom: 16px;
}

.app-info h2 {
  margin: 0 0 8px;
  font-size: 24px;
}

.app-info p {
  color: #888;
}

.about-content {
  text-align: left;
  max-width: 600px;
  margin: 0 auto;
}

.about-content p {
  line-height: 1.8;
  color: #b0b0b0;
}

.about-content h3 {
  margin: 24px 0 12px;
  font-size: 16px;
}

.about-content ul {
  padding-left: 20px;
  color: #b0b0b0;
}

.about-content li {
  margin-bottom: 8px;
  line-height: 1.6;
}

:deep(.el-tabs__item) {
  color: #b0b0b0;
}

:deep(.el-tabs__item.is-active) {
  color: #6366f1;
}

:deep(.el-tabs__active-bar) {
  background-color: #6366f1;
}
</style>
