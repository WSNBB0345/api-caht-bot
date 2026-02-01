import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useUserStore } from './user'

export const useApiStore = defineStore('api', () => {
  // State
  const configs = ref([])
  const activeConfigId = ref(null)
  const defaultPresets = ref([
    {
      id: 'openai',
      name: 'OpenAI',
      type: 'openai',
      baseUrl: 'https://api.openai.com/v1',
      models: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo']
    },
    {
      id: 'anthropic',
      name: 'Anthropic Claude',
      type: 'anthropic',
      baseUrl: 'https://api.anthropic.com/v1',
      models: ['claude-3-opus-20240229', 'claude-3-sonnet-20240229', 'claude-3-haiku-20240307']
    },
    {
      id: 'minimax',
      name: 'MiniMax (Claude兼容)',
      type: 'anthropic',
      baseUrl: '/minimax/anthropic',
      models: ['MiniMax-M2']
    },
    {
      id: 'google',
      name: 'Google Gemini',
      type: 'google',
      baseUrl: 'https://generativelanguage.googleapis.com/v1',
      models: ['gemini-pro', 'gemini-ultra']
    },
    {
      id: 'custom',
      name: '自定义/OpenAI兼容',
      type: 'custom',
      baseUrl: '',
      models: []
    }
  ])

  // Getters
  const activeConfig = computed(() => {
    return configs.value.find(c => c.id === activeConfigId.value) || null
  })

  // Get storage key for current user
  const getStorageKey = () => {
    const userStore = useUserStore()
    if (userStore.isLoggedIn) {
      return `api-configs-${userStore.currentUser.id}`
    }
    return 'api-configs-guest'
  }

  // Actions
  const loadConfigs = () => {
    try {
      const key = getStorageKey()
      const saved = localStorage.getItem(key)
      if (saved) {
        const parsed = JSON.parse(saved)
        configs.value = parsed.configs || []
        activeConfigId.value = parsed.activeConfigId || null
      }
    } catch (error) {
      console.error('Failed to load configs:', error)
    }
  }

  const saveConfigs = () => {
    try {
      const key = getStorageKey()
      const data = JSON.stringify({
        configs: configs.value,
        activeConfigId: activeConfigId.value
      }, null, 2)
      localStorage.setItem(key, data)
    } catch (error) {
      console.error('Failed to save configs:', error)
    }
  }

  const addConfig = (config) => {
    const newConfig = {
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      ...config
    }
    configs.value.push(newConfig)
    saveConfigs()
    return newConfig
  }

  const updateConfig = (id, updates) => {
    const index = configs.value.findIndex(c => c.id === id)
    if (index !== -1) {
      configs.value[index] = { ...configs.value[index], ...updates }
      saveConfigs()
    }
  }

  const deleteConfig = (id) => {
    const index = configs.value.findIndex(c => c.id === id)
    if (index !== -1) {
      configs.value.splice(index, 1)
      if (activeConfigId.value === id) {
        activeConfigId.value = configs.value[0]?.id || null
      }
      saveConfigs()
    }
  }

  const setActiveConfig = (id) => {
    activeConfigId.value = id
    saveConfigs()
  }

  const getPreset = (type) => {
    return defaultPresets.value.find(p => p.id === type) || defaultPresets.value[3]
  }

  const exportConfigs = () => {
    const exportData = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      configs: configs.value
    }

    // Create blob and download
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `api-configs-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)

    return { success: true }
  }

  const importConfigs = (fileContent) => {
    try {
      const imported = JSON.parse(fileContent)
      if (imported.configs && Array.isArray(imported.configs)) {
        // Merge imported configs, avoiding duplicates by name
        const existingNames = new Set(configs.value.map(c => c.name))
        const newConfigs = imported.configs.filter(c => !existingNames.has(c.name))
        configs.value = [...configs.value, ...newConfigs]
        saveConfigs()
        return { success: true, imported: newConfigs.length }
      }
    } catch (error) {
      console.error('Failed to import configs:', error)
    }
    return { success: false }
  }

  return {
    configs,
    activeConfigId,
    activeConfig,
    defaultPresets,
    loadConfigs,
    saveConfigs,
    addConfig,
    updateConfig,
    deleteConfig,
    setActiveConfig,
    getPreset,
    exportConfigs,
    importConfigs
  }
})
