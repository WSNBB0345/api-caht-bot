<template>
  <div class="chat-view">
    <!-- Sidebar -->
    <div class="sidebar">
      <div class="sidebar-header">
        <el-button :icon="House" circle @click="$router.push('/')" />
        <el-button :icon="Setting" circle @click="$router.push('/settings')" />
      </div>

      <div class="sidebar-content">
        <SessionList @session-change="onSessionChange" />
      </div>

      <div class="sidebar-footer">
        <PromptTemplates @use-template="onUseTemplate" />
      </div>
    </div>

    <!-- Main Content -->
    <div class="main-content">
      <ModelSelector />

      <div class="chat-area">
        <ChatWindow
          :session-id="currentSessionId"
          @send="onSendMessage"
        />

        <div class="connection-status" v-if="!apiStore.activeConfig">
          <el-alert
            title="请先配置 API"
            type="warning"
            description="前往设置页面添加 API 配置"
            show-icon
            :closable="false"
          >
            <template #default>
              <el-button type="primary" size="small" @click="$router.push('/settings')">
                去配置
              </el-button>
            </template>
          </el-alert>
        </div>
      </div>
    </div>

    <!-- Template Insert Dialog -->
    <el-dialog
      v-model="templateDialogVisible"
      title="使用提示词模板"
      width="500px"
    >
      <el-form :model="templateData" label-width="80px">
        <el-form-item
          v-for="placeholder in placeholders"
          :key="placeholder"
          :label="placeholder"
        >
          <el-input v-model="templateData[placeholder]" :placeholder="`输入${placeholder}`" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="templateDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="insertTemplate">插入</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { House, Setting } from '@element-plus/icons-vue'
import { useChatStore } from '@/stores/chat'
import { useSessionStore } from '@/stores/session'
import { useApiStore } from '@/stores/api'
import SessionList from '@/components/SessionList.vue'
import ChatWindow from '@/components/ChatWindow.vue'
import ModelSelector from '@/components/ModelSelector.vue'
import PromptTemplates from '@/components/PromptTemplates.vue'

const chatStore = useChatStore()
const sessionStore = useSessionStore()
const apiStore = useApiStore()

const currentSessionId = ref(null)
const templateDialogVisible = ref(false)
const currentTemplate = ref(null)
const templateData = ref({})

const placeholders = computed(() => {
  if (!currentTemplate.value) return []
  const matches = currentTemplate.value.content.match(/\{([^}]+)\}/g) || []
  return matches.map(m => m.slice(1, -1))
})

onMounted(async () => {
  await apiStore.loadConfigs()
  await sessionStore.loadSessions()

  // Ensure there's an active session
  if (sessionStore.activeSessionId) {
    currentSessionId.value = sessionStore.activeSessionId
    chatStore.setCurrentSession(currentSessionId.value)
  } else if (sessionStore.sessions.length === 0) {
    const session = sessionStore.createSession()
    currentSessionId.value = session.id
    chatStore.setCurrentSession(currentSessionId.value)
  }
})

watch(() => sessionStore.activeSessionId, (newId) => {
  if (newId) {
    currentSessionId.value = newId
    chatStore.setCurrentSession(newId)
  }
})

function onSessionChange(sessionId) {
  currentSessionId.value = sessionId
  chatStore.setCurrentSession(sessionId)
}

async function onSendMessage(content) {
  if (!apiStore.activeConfig) {
    ElMessage.warning('请先配置 API')
    return
  }

  if (!currentSessionId.value) {
    const session = sessionStore.createSession()
    currentSessionId.value = session.id
    chatStore.setCurrentSession(currentSessionId.value)
  }

  try {
    await chatStore.sendMessage(currentSessionId.value, content)
    sessionStore.incrementMessageCount(currentSessionId.value)
  } catch (error) {
    ElMessage.error(error.message || '发送失败')
  }
}

function onUseTemplate(template) {
  if (placeholders.value.length > 0) {
    currentTemplate.value = template
    templateData.value = {}
    placeholders.value.forEach(p => {
      templateData.value[p] = ''
    })
    templateDialogVisible.value = true
  } else {
    // No placeholders, insert directly
    onSendMessage(template.content)
  }
}

function insertTemplate() {
  let content = currentTemplate.value.content
  Object.entries(templateData.value).forEach(([key, value]) => {
    content = content.replace(new RegExp(`\\{${key}\\}`, 'g'), value || key)
  })
  onSendMessage(content)
  templateDialogVisible.value = false
}
</script>

<style scoped>
.chat-view {
  display: flex;
  height: 100%;
  background: #0d0d1a;
}

.sidebar {
  width: 280px;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #3a3a5e;
  background: #1a1a2e;
}

.sidebar-header {
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border-bottom: 1px solid #3a3a5e;
}

.sidebar-content {
  flex: 1;
  overflow: hidden;
}

.sidebar-footer {
  height: 250px;
  border-top: 1px solid #3a3a5e;
  overflow: hidden;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.chat-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative;
}

.chat-area .chat-window {
  flex: 1;
}

.connection-status {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
}
</style>
