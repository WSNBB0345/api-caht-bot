<template>
  <div class="api-config">
    <div class="config-header">
      <h3>API配置</h3>
      <el-button type="primary" :icon="Plus" @click="showAddDialog">添加配置</el-button>
    </div>

    <div class="config-list" v-if="apiStore.configs.length > 0">
      <div
        v-for="config in apiStore.configs"
        :key="config.id"
        class="config-item"
        :class="{ active: config.id === apiStore.activeConfigId }"
        @click="selectConfig(config.id)"
      >
        <div class="config-info">
          <div class="config-name">
            <el-tag size="small" :type="getProviderType(config.type)">
              {{ getProviderName(config.type) }}
            </el-tag>
            <span>{{ config.name }}</span>
          </div>
          <div class="config-model">{{ config.model }}</div>
        </div>
        <div class="config-actions">
          <el-button :icon="Edit" size="small" @click.stop="editConfig(config)" />
          <el-button :icon="Delete" size="small" type="danger" @click.stop="deleteConfig(config.id)" />
        </div>
      </div>
    </div>

    <el-empty v-else description="暂无API配置" />

    <!-- Add/Edit Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditing ? '编辑配置' : '添加配置'"
      width="500px"
    >
      <el-form :model="formData" label-width="100px" :rules="rules" ref="formRef">
        <el-form-item label="配置名称" prop="name">
          <el-input v-model="formData.name" placeholder="给配置起个名字" />
        </el-form-item>

        <el-form-item label="服务提供商" prop="type">
          <el-select v-model="formData.type" @change="onProviderChange" style="width: 100%">
            <el-option
              v-for="preset in apiStore.defaultPresets"
              :key="preset.id"
              :label="preset.name"
              :value="preset.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="API地址" prop="baseUrl">
          <el-input v-model="formData.baseUrl" placeholder="https://api.example.com/v1" />
        </el-form-item>

        <el-form-item label="API密钥" prop="apiKey">
          <el-input v-model="formData.apiKey" type="password" show-password placeholder="sk-..." />
        </el-form-item>

        <el-form-item label="模型名称" prop="model">
          <el-select
            v-model="formData.model"
            allow-create
            filterable
            default-first-option
            style="width: 100%"
          >
            <el-option
              v-for="model in availableModels"
              :key="model"
              :label="model"
              :value="model"
            />
          </el-select>
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="温度" prop="temperature">
              <el-slider v-model="formData.temperature" :min="0" :max="2" :step="0.1" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最大Token" prop="maxTokens">
              <el-input-number v-model="formData.maxTokens" :min="100" :max="128000" :step="100" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveConfig">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { useApiStore } from '@/stores/api'

const apiStore = useApiStore()

const dialogVisible = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const formRef = ref(null)

const formData = ref({
  name: '',
  type: 'custom',
  baseUrl: '',
  apiKey: '',
  model: '',
  temperature: 0.7,
  maxTokens: 4096
})

const rules = {
  name: [{ required: true, message: '请输入配置名称', trigger: 'blur' }],
  baseUrl: [{ required: true, message: '请输入API地址', trigger: 'blur' }],
  apiKey: [{ required: true, message: '请输入API密钥', trigger: 'blur' }],
  model: [{ required: true, message: '请输入模型名称', trigger: 'blur' }]
}

const availableModels = computed(() => {
  const preset = apiStore.defaultPresets.find(p => p.id === formData.value.type)
  return preset?.models || []
})

onMounted(async () => {
  await apiStore.loadConfigs()
})

watch(() => formData.value.type, () => {
  const preset = apiStore.getPreset(formData.value.type)
  if (preset && !isEditing.value) {
    formData.value.baseUrl = preset.baseUrl
  }
})

function getProviderType(type) {
  const types = {
    openai: 'success',
    anthropic: 'warning',
    google: 'primary',
    custom: 'info'
  }
  return types[type] || 'info'
}

function getProviderName(type) {
  const preset = apiStore.defaultPresets.find(p => p.id === type)
  return preset?.name || type
}

function showAddDialog() {
  isEditing.value = false
  editingId.value = null
  formData.value = {
    name: '',
    type: 'custom',
    baseUrl: '',
    apiKey: '',
    model: '',
    temperature: 0.7,
    maxTokens: 4096
  }
  dialogVisible.value = true
}

function editConfig(config) {
  isEditing.value = true
  editingId.value = config.id
  formData.value = { ...config }
  dialogVisible.value = true
}

function selectConfig(id) {
  apiStore.setActiveConfig(id)
}

async function saveConfig() {
  try {
    await formRef.value.validate()

    if (isEditing.value) {
      apiStore.updateConfig(editingId.value, formData.value)
      ElMessage.success('配置已更新')
    } else {
      apiStore.addConfig(formData.value)
      ElMessage.success('配置已添加')
    }

    dialogVisible.value = false
  } catch (error) {
    console.error('Validation failed:', error)
  }
}

async function deleteConfig(id) {
  try {
    await ElMessageBox.confirm(
      '确定要删除此配置吗？',
      '确认删除',
      { type: 'warning' }
    )
    apiStore.deleteConfig(id)
    ElMessage.success('配置已删除')
  } catch {
    // User cancelled
  }
}

function onProviderChange(type) {
  const preset = apiStore.getPreset(type)
  if (preset) {
    formData.value.baseUrl = preset.baseUrl
  }
}
</script>

<style scoped>
.api-config {
  padding: 16px;
}

.config-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.config-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.config-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.config-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #1a1a2e;
  border: 1px solid #3a3a5e;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.config-item:hover {
  border-color: #6366f1;
}

.config-item.active {
  border-color: #6366f1;
  background: #252545;
}

.config-info {
  flex: 1;
}

.config-name {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.config-name span {
  font-weight: 500;
}

.config-model {
  font-size: 12px;
  color: #888;
}

.config-actions {
  display: flex;
  gap: 4px;
}
</style>
