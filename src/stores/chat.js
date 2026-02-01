import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { useApiStore } from './api'
import { useUserStore } from './user'

export const useChatStore = defineStore('chat', () => {
  const apiStore = useApiStore()
  const userStore = useUserStore()

  // State
  const currentSessionId = ref(null)
  const messages = ref({})
  const isStreaming = ref(false)
  const abortController = ref(null)

  // Getters
  const currentMessages = computed(() => {
    return messages.value[currentSessionId.value] || []
  })

  const lastMessage = computed(() => {
    const msgs = currentMessages.value
    return msgs.length > 0 ? msgs[msgs.length - 1] : null
  })

  // Get storage key prefix for current user
  const getStorageKeyPrefix = () => {
    if (userStore.isLoggedIn) {
      return `messages-${userStore.currentUser.id}`
    }
    return 'messages-guest'
  }

  // Load messages from localStorage
  const loadAllMessages = () => {
    try {
      const prefix = getStorageKeyPrefix()
      const keys = Object.keys(localStorage)
        .filter(k => k.startsWith(prefix) && k !== prefix)

      for (const key of keys) {
        const sessionId = key.replace(prefix + '-', '')
        const saved = localStorage.getItem(key)
        if (saved) {
          messages.value[sessionId] = JSON.parse(saved)
        }
      }
    } catch (error) {
      console.error('Failed to load messages:', error)
    }
  }

  // Save messages for a session
  const saveSessionMessages = (sessionId) => {
    try {
      const prefix = getStorageKeyPrefix()
      localStorage.setItem(`${prefix}-${sessionId}`, JSON.stringify(messages.value[sessionId] || []))
    } catch (error) {
      console.error('Failed to save messages:', error)
    }
  }

  // Actions
  const createMessage = (role, content) => {
    return {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      role,
      content,
      timestamp: new Date().toISOString()
    }
  }

  const sendMessage = async (sessionId, userMessage) => {
    const config = apiStore.activeConfig
    if (!config) {
      throw new Error('请先配置API')
    }

    // Initialize session messages if needed
    if (!messages.value[sessionId]) {
      messages.value[sessionId] = []
    }

    // Add user message
    const userMsg = createMessage('user', userMessage)
    messages.value[sessionId].push(userMsg)

    // Add assistant message placeholder
    const assistantMsg = createMessage('assistant', '')
    messages.value[sessionId].push(assistantMsg)

    // Save messages
    saveSessionMessages(sessionId)

    isStreaming.value = true
    abortController.value = new AbortController()

    // Determine API endpoint based on provider type
    const isAnthropicType = config.type === 'anthropic'
    const endpoint = isAnthropicType ? '/v1/messages' : '/chat/completions'
    const url = `${config.baseUrl}${endpoint}`

    // Build messages for API (separate system message)
    const msgs = messages.value[sessionId]
    const systemMsg = msgs.find(m => m.role === 'system')
    const conversationMsgs = msgs.filter(m => m.role !== 'system')

    try {
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`
      }

      if (isAnthropicType) {
        headers['anthropic-version'] = '2023-06-01'
        headers['anthropic-dangerous-direct-browser-access'] = 'true'
      }

      const body = {
        model: config.model,
        messages: conversationMsgs.map(m => ({
          role: m.role,
          content: m.content
        })),
        temperature: config.temperature || 0.7,
        stream: true
      }

      if (isAnthropicType) {
        body.max_tokens = config.maxTokens || 4096
        if (systemMsg) {
          body.system = systemMsg.content
        }
      } else {
        body.max_tokens = config.maxTokens || 4096
      }

      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: abortController.value.signal
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({}))
        throw new Error(error.error?.message || error.message || `HTTP ${response.status}`)
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          // Handle both OpenAI and Anthropic streaming formats
          if (isAnthropicType) {
            // Anthropic format: "data: {"type":"content_block_delta",...}"
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6))
                if (data.type === 'content_block_delta' && data.delta?.type === 'text_delta') {
                  const content = data.delta.text
                  if (content) {
                    const msgIndex = messages.value[sessionId].length - 1
                    messages.value[sessionId][msgIndex].content += content
                    saveSessionMessages(sessionId)
                  }
                }
              } catch (e) {
                // Ignore parse errors
              }
            }
          } else {
            // OpenAI format: "data: {"choices":[{"delta":{...}}]}"
            if (line.startsWith('data: ')) {
              const data = line.slice(6)
              if (data === '[DONE]') continue

              try {
                const parsed = JSON.parse(data)
                const content = parsed.choices?.[0]?.delta?.content ||
                  parsed.choices?.[0]?.message?.content || ''

                if (content) {
                  const msgIndex = messages.value[sessionId].length - 1
                  messages.value[sessionId][msgIndex].content += content
                  saveSessionMessages(sessionId)
                }
              } catch (e) {
                // Ignore parsing errors for partial chunks
              }
            }
          }
        }
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('已取消')
      }

      // Detect CORS error
      if (error.message === 'Failed to fetch' || error.message.includes('NetworkError')) {
        throw new Error('网络请求失败，可能是CORS跨域限制。请尝试通过代理服务器访问，或联系API提供商开通浏览器直接访问权限。')
      }

      // Remove the empty assistant message on error
      messages.value[sessionId].pop()
      throw error
    } finally {
      isStreaming.value = false
      abortController.value = null
      // Final save
      saveSessionMessages(sessionId)
    }
  }

  const abort = () => {
    if (abortController.value) {
      abortController.value.abort()
      abortController.value = null
    }
    isStreaming.value = false
  }

  const clearMessages = (sessionId) => {
    messages.value[sessionId] = []
    saveSessionMessages(sessionId)
  }

  const updateMessage = (sessionId, messageId, updates) => {
    const msgs = messages.value[sessionId]
    if (msgs) {
      const msg = msgs.find(m => m.id === messageId)
      if (msg) {
        Object.assign(msg, updates)
        saveSessionMessages(sessionId)
      }
    }
  }

  const setCurrentSession = (sessionId) => {
    currentSessionId.value = sessionId
  }

  const loadSessionMessages = (sessionId, sessionMessages) => {
    messages.value[sessionId] = sessionMessages
    saveSessionMessages(sessionId)
  }

  const deleteSessionMessages = (sessionId) => {
    delete messages.value[sessionId]
    const prefix = getStorageKeyPrefix()
    localStorage.removeItem(`${prefix}-${sessionId}`)
  }

  const exportData = () => {
    return messages.value
  }

  const importData = (data) => {
    try {
      if (data && typeof data === 'object') {
        messages.value = data
        // Save all imported messages
        for (const [sessionId, msgs] of Object.entries(data)) {
          saveSessionMessages(sessionId)
        }
      }
      return { success: true }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }

  return {
    currentSessionId,
    messages,
    isStreaming,
    currentMessages,
    lastMessage,
    loadAllMessages,
    sendMessage,
    abort,
    clearMessages,
    updateMessage,
    setCurrentSession,
    loadSessionMessages,
    deleteSessionMessages,
    exportData,
    importData
  }
})
