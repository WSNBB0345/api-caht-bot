import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiStorage, sessionStorage as sessionStorageUtil, promptStorage } from '@/utils/storage'

export const useUserStore = defineStore('user', () => {
  // State
  const currentUser = ref(null)
  const isLoggedIn = computed(() => !!currentUser.value)

  // Initialize - load user from localStorage
  function init() {
    const savedUser = localStorage.getItem('currentUser')
    if (savedUser) {
      currentUser.value = JSON.parse(savedUser)
      loadUserData()
    }
  }

  // Register new user
  function register(username, password) {
    const users = getUsers()

    if (users.find(u => u.username === username)) {
      return { success: false, message: '用户名已存在' }
    }

    const newUser = {
      id: Date.now().toString(),
      username,
      password: hashPassword(password),
      createdAt: new Date().toISOString()
    }

    users.push(newUser)
    saveUsers(users)

    // Auto login
    currentUser.value = { id: newUser.id, username: newUser.username }
    localStorage.setItem('currentUser', JSON.stringify(currentUser.value))
    initUserData()

    return { success: true }
  }

  // Login
  function login(username, password) {
    const users = getUsers()
    const user = users.find(u => u.username === username && u.password === hashPassword(password))

    if (!user) {
      return { success: false, message: '用户名或密码错误' }
    }

    currentUser.value = { id: user.id, username: user.username }
    localStorage.setItem('currentUser', JSON.stringify(currentUser.value))
    loadUserData()

    return { success: true }
  }

  // Logout
  function logout() {
    currentUser.value = null
    localStorage.removeItem('currentUser')
  }

  // Get all users
  function getUsers() {
    const users = localStorage.getItem('users')
    return users ? JSON.parse(users) : []
  }

  // Save users
  function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users))
  }

  // Initialize user data folder
  function initUserData() {
    if (!currentUser.value) return

    const userId = currentUser.value.id

    // Initialize empty data if not exists
    localStorage.setItem(`api-configs-${userId}`, JSON.stringify({ configs: [], activeConfigId: null }))
    localStorage.setItem(`sessions-${userId}`, JSON.stringify({ sessions: [], activeSessionId: null }))
    localStorage.setItem(`prompts-${userId}`, JSON.stringify([
      {
        id: '1',
        name: '代码解释',
        content: '请解释以下代码的功能和工作原理：\n\n```{language}\n{code}\n```\n\n请详细说明每个部分的作用。',
        tags: ['代码', '解释'],
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        name: '翻译',
        content: '请将以下内容翻译成{target_language}，保持原文的风格和语气：\n\n{content}',
        tags: ['翻译'],
        createdAt: new Date().toISOString()
      },
      {
        id: '3',
        name: '代码审查',
        content: '请对以下代码进行审查，指出潜在的问题、性能优化建议和最佳实践改进：\n\n```{language}\n{code}\n```',
        tags: ['代码', '审查'],
        createdAt: new Date().toISOString()
      },
      {
        id: '4',
        name: '写作优化',
        content: '请帮我优化以下文本，使其更加清晰、简洁、专业：\n\n{content}',
        tags: ['写作', '优化'],
        createdAt: new Date().toISOString()
      }
    ]))
  }

  // Load user data
  async function loadUserData() {
    if (!currentUser.value) return

    // User data will be loaded by respective stores
    console.log('Loaded user data for:', currentUser.value.username)
  }

  // Get data key for current user
  function getDataKey(key) {
    if (!currentUser.value) return key
    return `${key}-${currentUser.value.id}`
  }

  // Export user data
  function exportData() {
    if (!currentUser.value) return null

    const userId = currentUser.value.id
    return {
      username: currentUser.value.username,
      exportDate: new Date().toISOString(),
      apiConfigs: JSON.parse(localStorage.getItem(`api-configs-${userId}`) || '{"configs":[],"activeConfigId":null}'),
      sessions: JSON.parse(localStorage.getItem(`sessions-${userId}`) || '{"sessions":[],"activeSessionId":null}'),
      prompts: JSON.parse(localStorage.getItem(`prompts-${userId}`) || '[]')
    }
  }

  // Import user data
  function importData(data) {
    if (!currentUser.value) return { success: false, message: '请先登录' }

    const userId = currentUser.value.id

    try {
      if (data.apiConfigs) {
        localStorage.setItem(`api-configs-${userId}`, JSON.stringify(data.apiConfigs))
      }
      if (data.sessions) {
        localStorage.setItem(`sessions-${userId}`, JSON.stringify(data.sessions))
      }
      if (data.prompts) {
        localStorage.setItem(`prompts-${userId}`, JSON.stringify(data.prompts))
      }
      return { success: true }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }

  // Simple hash function (not secure, just for basic protection)
  function hashPassword(password) {
    let hash = 0
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash
    }
    return hash.toString(16)
  }

  return {
    currentUser,
    isLoggedIn,
    init,
    register,
    login,
    logout,
    getDataKey,
    exportData,
    importData
  }
})
