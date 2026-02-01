<template>
  <div class="model-selector">
    <div class="model-info" v-if="config">
      <el-tag type="success" size="small">{{ getProviderName(config.type) }}</el-tag>
      <span class="model-name">{{ config.model }}</span>
      <el-dropdown trigger="click" @command="changeModel">
        <el-button :icon="ArrowDown" size="small" circle />
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              v-for="model in availableModels"
              :key="model"
              :command="model"
              :disabled="model === config.model"
            >
              {{ model }}
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
    <el-empty v-else description="请先配置API" :image-size="60" />

    <div class="model-params" v-if="config">
      <div class="param-item">
        <span class="param-label">温度</span>
        <el-slider
          v-model="config.temperature"
          :min="0"
          :max="2"
          :step="0.1"
          :show-tooltip="true"
          @change="saveConfig"
        />
      </div>
      <div class="param-item">
        <span class="param-label">最大Token</span>
        <el-input-number
          v-model="config.maxTokens"
          :min="100"
          :max="128000"
          :step="100"
          size="small"
          @change="saveConfig"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ArrowDown } from '@element-plus/icons-vue'
import { useApiStore } from '@/stores/api'

const apiStore = useApiStore()

const config = computed(() => apiStore.activeConfig)

const availableModels = computed(() => {
  if (!config.value) return []
  const preset = apiStore.defaultPresets.find(p => p.id === config.value.type)
  return preset?.models || []
})

function getProviderName(type) {
  const preset = apiStore.defaultPresets.find(p => p.id === type)
  return preset?.name || type
}

function changeModel(model) {
  if (config.value) {
    apiStore.updateConfig(config.value.id, { model })
  }
}

function saveConfig() {
  if (config.value) {
    apiStore.updateConfig(config.value.id, {
      temperature: config.value.temperature,
      maxTokens: config.value.maxTokens
    })
  }
}
</script>

<style scoped>
.model-selector {
  padding: 12px 16px;
  background: #1a1a2e;
  border-bottom: 1px solid #3a3a5e;
}

.model-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.model-name {
  font-weight: 500;
  flex: 1;
}

.model-params {
  display: flex;
  gap: 20px;
}

.param-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.param-label {
  font-size: 12px;
  color: #888;
  white-space: nowrap;
}

.param-item .el-slider {
  width: 100px;
}
</style>
