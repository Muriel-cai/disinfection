<script setup>
import { ref } from 'vue'
import { ElButton } from 'element-plus'

// import { hasPermission } from '@/permission/index.js'
const props = defineProps({
  label: String,
  size: String,
  type: String,
  icon: String,
  loading: Boolean,
  disabled: Boolean,
  perms: String
})
const emit = defineEmits(['click'])

function handleClick() {
  console.log('handleClick', props.icon)
  // 按钮操作处理函数
  emit('click', {})
}
function hasPerms(perms) {
  // 根据权限标识和外部指示状态进行权限判断
  return true
  // return hasPermission(perms) & !this.disabled
}
</script>
<template>
  <ElButton
    :size="size"
    :type="type"
    :icon="icon"
    :loading="loading"
    :disabled="!hasPerms(perms)"
    @click="handleClick"
  >
    {{ label }}
  </ElButton>
</template>

<style scoped></style>
