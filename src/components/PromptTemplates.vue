<template>
  <div class="prompt-templates">
    <div class="templates-header">
      <h3>快捷提示词</h3>
      <el-button :icon="Plus" size="small" @click="showAddDialog">添加</el-button>
    </div>

    <div class="templates-list" v-if="templates.length > 0">
      <el-input
        v-model="searchQuery"
        placeholder="搜索提示词..."
        size="small"
        :prefix-icon="Search"
        clearable
        class="search-input"
      />

      <div class="template-items">
        <div
          v-for="template in filteredTemplates"
          :key="template.id"
          class="template-item"
          draggable="true"
          @dragstart="onDragStart($event, template)"
          @click="useTemplate(template)"
        >
          <div class="template-name">{{ template.name }}</div>
          <div class="template-preview">
            {{ truncate(template.content, 50) }}
          </div>
          <div class="template-tags" v-if="template.tags?.length">
            <el-tag
              v-for="tag in template.tags"
              :key="tag"
              size="small"
              type="info"
            >
              {{ tag }}
            </el-tag>
          </div>
          <div class="template-actions" @click.stop>
            <el-button :icon="Edit" size="small" circle @click="editTemplate(template)" />
            <el-button :icon="Delete" size="small" type="danger" circle @click="deleteTemplate(template.id)" />
          </div>
        </div>
      </div>
    </div>

    <el-empty v-else description="暂无提示词" />

    <!-- Add/Edit Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditing ? '编辑提示词' : '添加提示词'"
      width="500px"
    >
      <el-form :model="formData" label-width="80px" ref="formRef">
        <el-form-item label="名称" prop="name">
          <el-input v-model="formData.name" placeholder="提示词名称" />
        </el-form-item>

        <el-form-item label="内容" prop="content">
          <el-input
            v-model="formData.content"
            type="textarea"
            :rows="6"
            placeholder="使用 {placeholder} 表示可替换变量"
          />
        </el-form-item>

        <el-form-item label="标签">
          <el-select
            v-model="formData.tags"
            multiple
            filterable
            allow-create
            default-first-option
            placeholder="添加标签"
            style="width: 100%"
          >
            <el-option
              v-for="tag in commonTags"
              :key="tag"
              :label="tag"
              :value="tag"
            />
          </el-select>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveTemplate">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, Search } from '@element-plus/icons-vue'
import { promptStorage } from '@/utils/storage'
import { truncate } from '@/utils/api'

const emit = defineEmits(['use-template'])

const dialogVisible = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const formRef = ref(null)
const searchQuery = ref('')
const draggedTemplate = ref(null)

const templates = ref([])
const formData = ref({
  name: '',
  content: '',
  tags: []
})

const commonTags = ['代码', '翻译', '写作', '分析', '总结', '优化', '代码审查', '创意']

const filteredTemplates = computed(() => {
  if (!searchQuery.value.trim()) return templates.value
  const query = searchQuery.value.toLowerCase()
  return templates.value.filter(t =>
    t.name.toLowerCase().includes(query) ||
    t.content.toLowerCase().includes(query) ||
    t.tags?.some(tag => tag.toLowerCase().includes(query))
  )
})

onMounted(() => {
  loadTemplates()
})

function loadTemplates() {
  templates.value = promptStorage.getAll()
}

function showAddDialog() {
  isEditing.value = false
  editingId.value = null
  formData.value = {
    name: '',
    content: '',
    tags: []
  }
  dialogVisible.value = true
}

function editTemplate(template) {
  isEditing.value = true
  editingId.value = template.id
  formData.value = {
    name: template.name,
    content: template.content,
    tags: template.tags || []
  }
  dialogVisible.value = true
}

function useTemplate(template) {
  emit('use-template', template)
}

async function saveTemplate() {
  try {
    if (!formData.value.name.trim() || !formData.value.content.trim()) {
      ElMessage.warning('请填写名称和内容')
      return
    }

    if (isEditing.value) {
      const index = templates.value.findIndex(t => t.id === editingId.value)
      if (index !== -1) {
        templates.value[index] = {
          ...templates.value[index],
          name: formData.value.name,
          content: formData.value.content,
          tags: formData.value.tags
        }
      }
      ElMessage.success('提示词已更新')
    } else {
      templates.value.push({
        id: Date.now().toString(),
        name: formData.value.name,
        content: formData.value.content,
        tags: formData.value.tags,
        createdAt: new Date().toISOString()
      })
      ElMessage.success('提示词已添加')
    }

    promptStorage.save(templates.value)
    dialogVisible.value = false
  } catch (error) {
    console.error('Failed to save template:', error)
  }
}

async function deleteTemplate(id) {
  try {
    await ElMessageBox.confirm('确定要删除此提示词吗？', '确认删除', { type: 'warning' })
    const index = templates.value.findIndex(t => t.id === id)
    if (index !== -1) {
      templates.value.splice(index, 1)
      promptStorage.save(templates.value)
      ElMessage.success('提示词已删除')
    }
  } catch {
    // User cancelled
  }
}

function onDragStart(event, template) {
  draggedTemplate.value = template
  event.dataTransfer.effectAllowed = 'copy'
}
</script>

<style scoped>
.prompt-templates {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #1a1a2e;
}

.templates-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #3a3a5e;
}

.templates-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.templates-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.search-input {
  margin-bottom: 12px;
}

.template-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.template-item {
  padding: 12px;
  background: #252545;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid transparent;
}

.template-item:hover {
  border-color: #6366f1;
  background: #2a2a5e;
}

.template-name {
  font-weight: 500;
  margin-bottom: 4px;
}

.template-preview {
  font-size: 12px;
  color: #888;
  margin-bottom: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.template-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 8px;
}

.template-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s;
}

.template-item:hover .template-actions {
  opacity: 1;
}
</style>
