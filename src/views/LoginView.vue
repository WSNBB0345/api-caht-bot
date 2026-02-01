<template>
  <div class="login-view">
    <div class="login-container">
      <div class="login-header">
        <el-icon :size="48"><ChatDotRound /></el-icon>
        <h1>Model API Visualizer</h1>
        <p>登录以保存您的配置和会话</p>
      </div>

      <el-card class="login-card">
        <el-tabs v-model="activeTab" class="login-tabs">
          <!-- Login Tab -->
          <el-tab-pane label="登录" name="login">
            <el-form :model="loginForm" label-position="top" @submit.prevent="handleLogin">
              <el-form-item label="用户名">
                <el-input v-model="loginForm.username" placeholder="请输入用户名" />
              </el-form-item>
              <el-form-item label="密码">
                <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" show-password />
              </el-form-item>
              <el-button type="primary" native-type="submit" :loading="loading" class="login-btn">
                登录
              </el-button>
            </el-form>
          </el-tab-pane>

          <!-- Register Tab -->
          <el-tab-pane label="注册" name="register">
            <el-form :model="registerForm" label-position="top" @submit.prevent="handleRegister">
              <el-form-item label="用户名">
                <el-input v-model="registerForm.username" placeholder="请输入用户名 (3-20位)" />
              </el-form-item>
              <el-form-item label="密码">
                <el-input v-model="registerForm.password" type="password" placeholder="请输入密码 (6-20位)" show-password />
              </el-form-item>
              <el-form-item label="确认密码">
                <el-input v-model="registerForm.confirmPassword" type="password" placeholder="请再次输入密码" show-password />
              </el-form-item>
              <el-button type="primary" native-type="submit" :loading="loading" class="login-btn">
                注册
              </el-button>
            </el-form>
          </el-tab-pane>
        </el-tabs>

        <el-divider>或</el-divider>

        <div class="guest-mode">
          <el-button @click="useAsGuest">以游客模式使用</el-button>
          <p class="guest-tip">游客模式下数据仅保存在当前浏览器，可能无法跨设备同步</p>
        </div>
      </el-card>

      <div class="login-footer">
        <p>登录后您的数据将安全保存在本地</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ChatDotRound } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('login')
const loading = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: ''
})

async function handleLogin() {
  if (!loginForm.username || !loginForm.password) {
    ElMessage.warning('请填写用户名和密码')
    return
  }

  loading.value = true
  try {
    const result = userStore.login(loginForm.username, loginForm.password)
    if (result.success) {
      ElMessage.success(`欢迎回来，${loginForm.username}！`)
      router.push('/')
    } else {
      ElMessage.error(result.message)
    }
  } catch (error) {
    ElMessage.error('登录失败，请重试')
  } finally {
    loading.value = false
  }
}

async function handleRegister() {
  if (!registerForm.username || !registerForm.password || !registerForm.confirmPassword) {
    ElMessage.warning('请填写所有字段')
    return
  }

  if (registerForm.username.length < 3 || registerForm.username.length > 20) {
    ElMessage.warning('用户名需为3-20位')
    return
  }

  if (registerForm.password.length < 6 || registerForm.password.length > 20) {
    ElMessage.warning('密码需为6-20位')
    return
  }

  if (registerForm.password !== registerForm.confirmPassword) {
    ElMessage.warning('两次输入的密码不一致')
    return
  }

  loading.value = true
  try {
    const result = userStore.register(registerForm.username, registerForm.password)
    if (result.success) {
      ElMessage.success(`注册成功，欢迎 ${registerForm.username}！`)
      router.push('/')
    } else {
      ElMessage.error(result.message)
    }
  } catch (error) {
    ElMessage.error('注册失败，请重试')
  } finally {
    loading.value = false
  }
}

function useAsGuest() {
  // Create a temporary guest user
  localStorage.setItem('guestMode', 'true')
  localStorage.setItem('currentUser', JSON.stringify({
    id: 'guest',
    username: '游客'
  }))
  router.push('/')
}
</script>

<style scoped>
.login-view {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0d0d1a 0%, #1a1a2e 100%);
  padding: 20px;
}

.login-container {
  width: 100%;
  max-width: 420px;
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-header .el-icon {
  color: #6366f1;
  margin-bottom: 16px;
}

.login-header h1 {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 8px;
  background: linear-gradient(135deg, #6366f1, #a855f7);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.login-header p {
  color: #888;
  font-size: 14px;
}

.login-card {
  background: #1a1a2e;
  border: 1px solid #3a3a5e;
}

.login-tabs {
  margin-bottom: 20px;
}

.login-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  margin-top: 8px;
}

.guest-mode {
  text-align: center;
}

.guest-mode .el-button {
  width: 100%;
}

.guest-tip {
  font-size: 12px;
  color: #888;
  margin-top: 12px;
}

.login-footer {
  text-align: center;
  margin-top: 24px;
}

.login-footer p {
  font-size: 13px;
  color: #666;
}

:deep(.el-tabs__item) {
  color: #888;
}

:deep(.el-tabs__item.is-active) {
  color: #6366f1;
}

:deep(.el-tabs__active-bar) {
  background-color: #6366f1;
}

:deep(.el-card) {
  background: #1a1a2e;
  border: 1px solid #3a3a5e;
}
</style>
