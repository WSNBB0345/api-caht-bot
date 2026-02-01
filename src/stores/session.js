import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useUserStore } from './user'

export const useSessionStore = defineStore('session', () => {
  // State
  const sessions = ref([])
  const activeSessionId = ref(null)

  // Getters
  const activeSession = computed(() => {
    return sessions.value.find(s => s.id === activeSessionId.value) || null
  })

  const sortedSessions = computed(() => {
    return [...sessions.value].sort((a, b) =>
      new Date(b.updatedAt) - new Date(a.updatedAt)
    )
  })

  // Get storage key for current user
  const getStorageKey = () => {
    const userStore = useUserStore()
    if (userStore.isLoggedIn) {
      return `sessions-${userStore.currentUser.id}`
    }
    return 'sessions-guest'
  }

  // Actions
  const loadSessions = () => {
    try {
      const key = getStorageKey()
      const saved = localStorage.getItem(key)
      if (saved) {
        const parsed = JSON.parse(saved)
        sessions.value = parsed.sessions || []
        activeSessionId.value = parsed.activeSessionId || null
      }
    } catch (error) {
      console.error('Failed to load sessions:', error)
    }
  }

  const saveSessions = () => {
    try {
      const key = getStorageKey()
      const data = JSON.stringify({
        sessions: sessions.value,
        activeSessionId: activeSessionId.value
      }, null, 2)
      localStorage.setItem(key, data)
    } catch (error) {
      console.error('Failed to save sessions:', error)
    }
  }

  const createSession = (name = null) => {
    const session = {
      id: Date.now().toString(),
      name: name || `新会话 ${sessions.value.length + 1}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messageCount: 0
    }
    sessions.value.push(session)
    activeSessionId.value = session.id
    saveSessions()
    return session
  }

  const updateSession = (id, updates) => {
    const index = sessions.value.findIndex(s => s.id === id)
    if (index !== -1) {
      sessions.value[index] = {
        ...sessions.value[index],
        ...updates,
        updatedAt: new Date().toISOString()
      }
      saveSessions()
    }
  }

  const deleteSession = (id) => {
    const index = sessions.value.findIndex(s => s.id === id)
    if (index !== -1) {
      sessions.value.splice(index, 1)
      // Also delete messages for this session
      localStorage.removeItem(`messages-${id}`)
      if (activeSessionId.value === id) {
        activeSessionId.value = sessions.value[0]?.id || null
      }
      saveSessions()
    }
  }

  const setActiveSession = (id) => {
    activeSessionId.value = id
    saveSessions()
  }

  const renameSession = (id, newName) => {
    updateSession(id, { name: newName })
  }

  const duplicateSession = (id) => {
    const original = sessions.value.find(s => s.id === id)
    if (original) {
      return createSession(`${original.name} (副本)`)
    }
    return null
  }

  const incrementMessageCount = (id) => {
    const session = sessions.value.find(s => s.id === id)
    if (session) {
      session.messageCount++
      session.updatedAt = new Date().toISOString()
      saveSessions()
    }
  }

  const exportData = () => {
    return {
      sessions: sessions.value,
      activeSessionId: activeSessionId.value
    }
  }

  const importData = (data) => {
    try {
      if (data.sessions) {
        sessions.value = data.sessions
        activeSessionId.value = data.activeSessionId || null
        saveSessions()
      }
      return { success: true }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }

  return {
    sessions,
    activeSessionId,
    activeSession,
    sortedSessions,
    loadSessions,
    saveSessions,
    createSession,
    updateSession,
    deleteSession,
    setActiveSession,
    renameSession,
    duplicateSession,
    incrementMessageCount,
    exportData,
    importData
  }
})
