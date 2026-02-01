<template>
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

onMounted(() => {
  userStore.init()
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  width: 100%;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background-color: #0d0d1a;
  color: #e0e0e0;
  overflow: hidden;
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #1a1a2e;
}

::-webkit-scrollbar-thumb {
  background: #3a3a5e;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #4a4a7e;
}

/* Element Plus overrides */
.el-button--primary {
  --el-button-bg-color: #6366f1;
  --el-button-border-color: #6366f1;
  --el-button-hover-bg-color: #818cf8;
  --el-button-hover-border-color: #818cf8;
}

.el-input__wrapper {
  background-color: #1a1a2e !important;
  box-shadow: none !important;
  border: 1px solid #3a3a5e !important;
}

.el-input__wrapper:hover,
.el-input__wrapper:focus {
  border-color: #6366f1 !important;
}

.el-textarea__inner {
  background-color: #1a1a2e !important;
  border: 1px solid #3a3a5e !important;
  color: #e0e0e0 !important;
}

.el-textarea__inner:focus {
  border-color: #6366f1 !important;
}

.el-select .el-input__wrapper {
  background-color: #1a1a2e !important;
}

.el-dialog {
  background-color: #1a1a2e !important;
  border: 1px solid #3a3a5e !important;
}

.el-dialog__header {
  border-bottom: 1px solid #3a3a5e !important;
}

.el-dialog__title {
  color: #e0e0e0 !important;
}

.el-message-box {
  background-color: #1a1a2e !important;
  border: 1px solid #3a3a5e !important;
}

.el-message-box__title {
  color: #e0e0e0 !important;
}

.el-message-box__content {
  color: #e0e0e0 !important;
}

.el-notification {
  background-color: #1a1a2e !important;
  border: 1px solid #3a3a5e !important;
}

.el-notification__title {
  color: #e0e0e0 !important;
}

.el-notification__content {
  color: #b0b0b0 !important;
}

/* Markdown styles */
.markdown-body {
  line-height: 1.6;
}

.markdown-body p {
  margin-bottom: 1em;
}

.markdown-body code {
  background-color: #2a2a4e;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Fira Code', 'Consolas', monospace;
  font-size: 0.9em;
}

.markdown-body pre {
  background-color: #1e1e3f;
  padding: 16px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 1em 0;
}

.markdown-body pre code {
  background-color: transparent;
  padding: 0;
}

.markdown-body blockquote {
  border-left: 4px solid #6366f1;
  margin: 1em 0;
  padding-left: 16px;
  color: #a0a0a0;
}

.markdown-body ul, .markdown-body ol {
  padding-left: 24px;
  margin-bottom: 1em;
}

.markdown-body table {
  border-collapse: collapse;
  width: 100%;
  margin: 1em 0;
}

.markdown-body th, .markdown-body td {
  border: 1px solid #3a3a5e;
  padding: 8px 12px;
  text-align: left;
}

.markdown-body th {
  background-color: #2a2a4e;
}

/* Animations */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideIn {
  from { transform: translateY(10px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.fade-in {
  animation: fadeIn 0.3s ease;
}

.slide-in {
  animation: slideIn 0.3s ease;
}
</style>
