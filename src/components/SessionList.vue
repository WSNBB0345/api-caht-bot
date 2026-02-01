<template>
  <div class="session-list">
    <div class="session-header">
      <h3>会话列表</h3>
      <el-button type="primary" :icon="Plus" circle size="small" @click="createSession" />
    </div>

    <div class="session-items" v-if="sessions.length > 0">
      <div
        v-for="session in sortedSessions"
        :key="session.id"
        class="session-item"
        :class="{ active: session.id === activeSessionId }"
        @click="selectSession(session.id)"
      >
        <div class="session-info">
          <el-input
            v-if="editingId === session.id"
            v-model="editName"
            size="small"
            @keydown.enter="saveRename(session.id)"
            @blur="saveRename(session.id)"
            @click.stop
            ref="editInput"
          />
          <template v-else>
            <div class="session-name">{{ session.name }}</div>
            <div class="session-meta">
              <span>{{ session.messageCount }} 条消息</span>
              <span class="separator">·</span>
              <span>{{ formatTime(session.updatedAt) }}</span>
            </div>
          </template>
        </div>
        <div class="session-actions" v-if="editingId !== session.id">
          <el-button :icon="Edit" size="small" circle @click.stop="startRename(session)" />
          <el-button :icon="Delete" size="small" type="danger" circle @click.stop="deleteSession(session.id)" />
        </div>
      </div>
    </div>

    <el-empty v-else description="暂无会话" />
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { useSessionStore } from '@/stores/session'
import { formatTime } from '@/utils/api'

const emit = defineEmits(['session-change'])

const sessionStore = useSessionStore()

const editingId = ref(null)
const editName = ref('')
const editInput = ref(null)

const sessions = computed(() => sessionStore.sessions)
const sortedSessions = computed(() => sessionStore.sortedSessions)
const activeSessionId = computed(() => sessionStore.activeSessionId)

onMounted(async () => {
  await sessionStore.loadSessions()
  if (sessions.value.length === 0) {
    sessionStore.createSession()
  }
})

function selectSession(id) {
  sessionStore.setActiveSession(id)
  emit('session-change', id)
}

function createSession() {
  const session = sessionStore.createSession()
  emit('session-change', session.id)
}

async function deleteSession(id) {
  try {
    await ElMessageBox.confirm(
      '确定要删除此会话吗？此操作不可恢复。',
      '确认删除',
      { type: 'warning' }
    )
    sessionStore.deleteSession(id)
    ElMessage.success('会话已删除')
  } catch {
    // User cancelled
  }
}

function startRename(session) {
  editingId.value = session.id
  editName.value = session.name
  nextTick(() => {
    editInput.value?.focus()
  })
}

function saveRename(id) {
  if (editName.value.trim()) {
    sessionStore.renameSession(id, editName.value.trim())
  }
  editingId.value = null
  editName.value = ''
}
</script>

<style scoped>
.session-list {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #1a1a2e;
}

.session-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #3a3a5e;
}

.session-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.session-items {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.session-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  margin-bottom: 4px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.session-item:hover {
  background: #252545;
}

.session-item.active {
  background: #252545;
  border-left: 3px solid #6366f1;
}

.session-info {
  flex: 1;
  min-width: 0;
}

.session-name {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 4px;
}

.session-meta {
  font-size: 12px;
  color: #888;
}

.separator {
  margin: 0 4px;
}

.session-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s;
}

.session-item:hover .session-actions {
  opacity: 1;
}
</style>
