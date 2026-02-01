<template>
  <div class="chat-window">
    <div class="chat-messages" ref="messagesContainer">
      <div
        v-for="(message, index) in messages"
        :key="message.id"
        class="message-wrapper"
        :class="{ assistant: message.role === 'assistant' }"
      >
        <div class="message-avatar">
          <el-avatar :size="36" :style="{ backgroundColor: getAvatarColor(message.role) }">
            <el-icon v-if="message.role === 'user'"><User /></el-icon>
            <el-icon v-else><ChatDotRound /></el-icon>
          </el-avatar>
        </div>
        <div class="message-content">
          <div class="message-header">
            <span class="message-role">{{ getRoleName(message.role) }}</span>
            <span class="message-time">{{ formatTime(message.timestamp) }}</span>
          </div>
          <div class="message-body" v-html="renderMarkdown(message.content)" ref="messageRefs"></div>
          <div class="message-actions">
            <el-button
              v-if="message.content"
              size="small"
              :icon="CopyDocument"
              @click="copyMessage(message.content)"
            >
              复制
            </el-button>
            <el-button
              v-if="message.role === 'assistant'"
              size="small"
              :icon="Refresh"
              @click="regenerateMessage(index)"
            >
              重新生成
            </el-button>
          </div>
        </div>
      </div>

      <div v-if="isStreaming" class="streaming-indicator">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>AI正在思考...</span>
      </div>
    </div>

    <div class="chat-input">
      <div class="input-container">
        <el-input
          v-model="userInput"
          type="textarea"
          :rows="3"
          placeholder="输入消息，按Enter发送，Shift+Enter换行"
          @keydown.enter.exact.prevent="sendMessage"
          @keydown.shift.enter.prevent="userInput += '\n'"
        />
        <div class="input-actions">
          <div class="input-hints">
            <el-tag size="small" type="info" effect="plain">Enter 发送</el-tag>
            <el-tag size="small" type="info" effect="plain">Shift+Enter 换行</el-tag>
          </div>
          <el-button
            type="primary"
            :icon="Position"
            :disabled="!userInput.trim() || isStreaming"
            @click="sendMessage"
          >
            发送
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, watch, onMounted, getCurrentInstance } from 'vue'
import { ElMessage } from 'element-plus'
import {
  User,
  ChatDotRound,
  CopyDocument,
  Refresh,
  Position,
  Loading
} from '@element-plus/icons-vue'
import { useChatStore } from '@/stores/chat'
import { formatTime, copyToClipboard } from '@/utils/api'

const props = defineProps({
  sessionId: {
    type: String,
    default: null
  }
})

const emit = defineEmits(['send'])

const chatStore = useChatStore()

const userInput = ref('')
const messagesContainer = ref(null)
const messageRefs = ref([])

const messages = computed(() => chatStore.currentMessages)
const isStreaming = computed(() => chatStore.isStreaming)

onMounted(() => {
  scrollToBottom()
})

watch(messages, () => {
  nextTick(() => scrollToBottom())
}, { deep: true })

function scrollToBottom() {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

function getAvatarColor(role) {
  return role === 'user' ? '#6366f1' : '#10b981'
}

function getRoleName(role) {
  const names = {
    user: '你',
    assistant: 'AI',
    system: '系统'
  }
  return names[role] || role
}

function formatTimeISO(timestamp) {
  return formatTime(timestamp)
}

function renderMarkdown(content) {
  if (!content) return ''
  const app = getCurrentInstance()
  if (app && app.appContext.app.config.globalProperties.$md) {
    return app.appContext.app.config.globalProperties.$md.render(content || '')
  }
  return content
}

async function sendMessage() {
  const content = userInput.value.trim()
  if (!content || isStreaming.value) return

  userInput.value = ''
  emit('send', content)
}

async function copyMessage(content) {
  const success = await copyToClipboard(content)
  if (success) {
    ElMessage.success('已复制到剪贴板')
  } else {
    ElMessage.error('复制失败')
  }
}

function regenerateMessage(index) {
  // Find the last user message
  const userMessages = messages.value.filter((m, i) => m.role === 'user' && i < index)
  if (userMessages.length > 0) {
    const lastUserMessage = userMessages[userMessages.length - 1]
    emit('send', lastUserMessage.content)
  }
}
</script>

<script>
// Additional watch for formatTime
export default {
  methods: {
    formatTime(timestamp) {
      return formatTime(timestamp)
    },
    renderMarkdown(content) {
      if (!content) return ''
      return this.$md.render(content || '')
    }
  }
}
</script>

<style scoped>
.chat-window {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #0d0d1a;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.message-wrapper {
  display: flex;
  gap: 12px;
  animation: fadeIn 0.3s ease;
}

.message-content {
  flex: 1;
  min-width: 0;
}

.message-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.message-role {
  font-weight: 600;
  font-size: 14px;
}

.message-time {
  font-size: 12px;
  color: #666;
}

.message-body {
  background: #1a1a2e;
  padding: 16px;
  border-radius: 12px;
  line-height: 1.7;
  word-break: break-word;
}

.message-wrapper.assistant .message-body {
  background: #1e1e3f;
}

.message-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
  opacity: 0;
  transition: opacity 0.2s;
}

.message-wrapper:hover .message-actions {
  opacity: 1;
}

.chat-input {
  padding: 16px 20px;
  background: #1a1a2e;
  border-top: 1px solid #3a3a5e;
}

.input-container {
  max-width: 900px;
  margin: 0 auto;
}

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.input-hints {
  display: flex;
  gap: 8px;
}

.streaming-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  color: #888;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
