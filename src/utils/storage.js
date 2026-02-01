// Local storage utilities with encryption support
const STORAGE_KEYS = {
  API_CONFIGS: 'api-configs',
  SESSIONS: 'sessions',
  MESSAGES: 'messages',
  PROMPTS: 'prompt-templates',
  SETTINGS: 'app-settings'
}

// Safe localStorage operations
const safeLocalStorage = {
  get: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key)
      if (item === null) return defaultValue
      return JSON.parse(item)
    } catch (error) {
      console.error(`Failed to get ${key} from localStorage:`, error)
      return defaultValue
    }
  },
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      return true
    } catch (error) {
      console.error(`Failed to set ${key} to localStorage:`, error)
      return false
    }
  },
  remove: (key) => {
    try {
      localStorage.removeItem(key)
      return true
    } catch (error) {
      console.error(`Failed to remove ${key} from localStorage:`, error)
      return false
    }
  }
}

// Storage operations using Electron API
export async function readStorageData(key) {
  try {
    const result = await window.electronAPI.readData(`${key}.json`)
    if (result.success && result.data) {
      return JSON.parse(result.data)
    }
    return null
  } catch (error) {
    console.error(`Failed to read ${key}:`, error)
    return null
  }
}

export async function writeStorageData(key, data) {
  try {
    await window.electronAPI.writeData(`${key}.json`, JSON.stringify(data, null, 2))
    return true
  } catch (error) {
    console.error(`Failed to write ${key}:`, error)
    return false
  }
}

// API Configs
export const apiStorage = {
  getAll: () => readStorageData('api-configs'),
  save: (configs) => writeStorageData('api-configs', configs)
}

// Sessions
export const sessionStorage = {
  getAll: () => readStorageData('sessions'),
  save: (sessions) => writeStorageData('sessions', sessions)
}

// Messages
export const messageStorage = {
  get: (sessionId) => readStorageData(`messages-${sessionId}`),
  save: (sessionId, messages) => writeStorageData(`messages-${sessionId}`, messages),
  delete: async (sessionId) => {
    try {
      await window.electronAPI.deleteData(`messages-${sessionId}.json`)
      return true
    } catch (error) {
      console.error(`Failed to delete messages for ${sessionId}:`, error)
      return false
    }
  }
}

// Settings
export const settingsStorage = {
  get: () => {
    const defaults = {
      theme: 'dark',
      fontSize: 14,
      autoSave: true,
      autoSaveInterval: 30000,
      showTimestamp: false,
      enterToSend: true,
      markdownEnabled: true
    }
    const stored = safeLocalStorage.get('settings')
    return stored ? { ...defaults, ...stored } : defaults
  },
  save: (settings) => safeLocalStorage.set('settings', settings)
}

// Prompt Templates
export const promptStorage = {
  getAll: () => {
    const defaults = [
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
    ]
    const stored = safeLocalStorage.get('prompts', defaults)
    return stored
  },
  save: (prompts) => safeLocalStorage.set('prompts', prompts)
}

// Clear all data
export async function clearAllData() {
  const keys = Object.values(STORAGE_KEYS)
  for (const key of keys) {
    await window.electronAPI.deleteData(`${key}.json`)
  }
  localStorage.clear()
}

// Export all data
export async function exportAllData() {
  const data = {
    exportDate: new Date().toISOString(),
    version: '1.0'
  }

  // Read all data
  try {
    data.apiConfigs = await readStorageData('api-configs') || { configs: [], activeConfigId: null }
    data.sessions = await readStorageData('sessions') || { sessions: [], activeSessionId: null }
    data.settings = settingsStorage.get()
    data.prompts = promptStorage.getAll()

    return data
  } catch (error) {
    console.error('Failed to export data:', error)
    return null
  }
}

// Import data
export async function importData(data) {
  const results = { success: true, errors: [] }

  try {
    if (data.apiConfigs) {
      await writeStorageData('api-configs', data.apiConfigs)
    }
    if (data.sessions) {
      await writeStorageData('sessions', data.sessions)
    }
    if (data.settings) {
      settingsStorage.save(data.settings)
    }
    if (data.prompts) {
      promptStorage.save(data.prompts)
    }
  } catch (error) {
    results.success = false
    results.errors.push(error.message)
  }

  return results
}
