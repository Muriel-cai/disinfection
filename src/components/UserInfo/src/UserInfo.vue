<script setup lang="ts">
import {
  ElDropdown,
  ElDropdownMenu,
  ElDropdownItem,
  ElMessageBox,
  ElDialog,
  ElForm,
  ElFormItem,
  FormInstance,
  FormRules,
  ElInput,
  ElButton,
  ElMessage
} from 'element-plus'
import { useI18n } from '@/hooks/web/useI18n'
import { useCache } from '@/hooks/web/useCache'
import { resetRouter } from '@/router'
import { useRouter } from 'vue-router'
import { loginOutApi } from '@/api/login'
import { useDesign } from '@/hooks/web/useDesign'
import { useTagsViewStore } from '@/store/modules/tagsView'
import { reactive, ref } from 'vue'
import { onMounted } from 'vue'
import { updateUserPasswordApi } from '@/api/systemman/userman'

const changePasswordDialogShow = ref(false)

const userInfo = reactive({
  userName: ''
})
const userPassword = reactive({
  newPwd: '',
  oldPwd: '',
  confirmPwd: ''
})
const tagsViewStore = useTagsViewStore()

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('user-info')

const { t } = useI18n()

const { wsCache } = useCache()

const { replace } = useRouter()

const ruleFormRef = ref<FormInstance>()
const userRules = reactive<FormRules>({
  oldPwd: [
    { required: true, message: '请输入原密码', trigger: 'blur' },
    { min: 3, max: 30, message: '密码长度3到30', trigger: 'blur' }
  ],
  newPwd: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 30, message: '密码长度6到30', trigger: 'blur' }
  ],
  confirmPwd: [
    { required: true, message: '请输入确认密码', trigger: 'blur' },
    { min: 6, max: 30, message: '密码长度6到30', trigger: 'blur' }
  ]
})

onMounted(() => {
  let user = wsCache.get('userInfo')
  console.log('user', user)
  userInfo.userName = user.nickname
})

const loginOut = () => {
  ElMessageBox.confirm(t('common.loginOutMessage'), t('common.reminder'), {
    confirmButtonText: t('common.ok'),
    cancelButtonText: t('common.cancel'),
    type: 'warning'
  })
    .then(async () => {
      const res = await loginOutApi().catch(() => {})
      if (res) {
        wsCache.clear()
        tagsViewStore.delAllViews()
        resetRouter() // 重置静态路由表
        replace('/login')
      }
    })
    .catch(() => {})
}
const updateUserPassword = async () => {
  console.log('updatepassword')
  await updateUserPasswordApi(userPassword)
    .then((res) => {
      console.log(res)
      ElMessage.success('修改成功')
      changePasswordDialogShow.value = false
    })
    .catch(() => {})
}

const handleChangePassword = () => {
  console.log('changepassword')
  userPassword.confirmPwd = ''
  userPassword.newPwd = ''
  userPassword.oldPwd = ''
  changePasswordDialogShow.value = true
}
const changePassword = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate((valid, fields) => {
    if (valid) {
      console.log('submit!')
      if (userPassword.confirmPwd !== userPassword.newPwd) {
        ElMessage.error('新密码和确认密码不一致！')
        return
      }
      updateUserPassword()
    } else {
      console.log('error submit!', fields)
    }
  })
}
</script>

<template>
  <ElDropdown :class="prefixCls" trigger="click">
    <div class="flex items-center">
      <i class="iconfont mr-5px icon-touxiang" style="font-size: 22px"> </i>
      <!-- <img
        src="@/assets/imgs/avatar.jpg"
        alt=""
        class="w-[calc(var(--logo-height)-5px)] rounded-[50%]"
      /> -->
      <span
        class="<lg:hidden text-14px pl-[5px] text-[var(--top-header-text-color)]"
        style="margin-right: 20px"
        >{{ userInfo.userName }}</span
      >
    </div>
    <template #dropdown>
      <ElDropdownMenu>
        <!-- <ElDropdownItem>
          <div @click="toDocument">{{ t('common.document') }}</div>
        </ElDropdownItem> -->
        <ElDropdownItem divided>
          <div @click="handleChangePassword">修改密码</div>
        </ElDropdownItem>
        <ElDropdownItem divided>
          <div @click="loginOut">{{ t('common.loginOut') }}</div>
        </ElDropdownItem>
      </ElDropdownMenu>
    </template>
  </ElDropdown>
  <ElDialog v-model="changePasswordDialogShow" width="30em">
    <ElForm
      ref="ruleFormRef"
      :rules="userRules"
      :model="userPassword"
      label-width="100px"
      class="demo-ruleForm"
      size="default"
      status-icon
    >
      <ElFormItem label="旧密码" prop="oldPwd">
        <ElInput v-model="userPassword.oldPwd" />
      </ElFormItem>
      <ElFormItem label="新密码" prop="newPwd">
        <ElInput v-model="userPassword.newPwd" />
      </ElFormItem>
      <ElFormItem label="确认密码" prop="confirmPwd">
        <ElInput v-model="userPassword.confirmPwd" />
      </ElFormItem>
    </ElForm>

    <template #footer>
      <span class="dialog-footer text-center">
        <ElButton @click="changePasswordDialogShow = false">关闭</ElButton>
        <ElButton type="primary" @click="changePassword(ruleFormRef)"> 确认修改 </ElButton>
      </span>
    </template>
  </ElDialog>
</template>
