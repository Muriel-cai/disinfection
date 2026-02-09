<script setup lang="ts">
import { reactive, ref, unref, watch } from 'vue'
import { Form } from '@/components/Form'
import { ElButton, ElCheckbox, ElLink, ElMessage } from 'element-plus'
import { useForm } from '@/hooks/web/useForm'
import { loginApi, getUserMenulist } from '@/api/user'
import { useCache } from '@/hooks/web/useCache'
import { useAppStore } from '@/store/modules/app'
import { usePermissionStore } from '@/store/modules/permission'
import { useRouter } from 'vue-router'
import type { RouteLocationNormalizedLoaded, RouteRecordRaw } from 'vue-router'
import { UserType } from '@/api/user/types'
import { useValidator } from '@/hooks/web/useValidator'

// import md5 from '@/utils/md5.js'

const { required } = useValidator()

const appStore = useAppStore()

const permissionStore = usePermissionStore()

const { currentRoute, addRoute, push } = useRouter()

const { wsCache } = useCache()

const rules = {
  username: [required()],
  password: [required()]
}

const schema = reactive<FormSchema[]>([
  {
    field: 'username',
    label: '用户名',
    value: '',
    component: 'Input',
    colProps: {
      span: 24
    },
    componentProps: {
      placeholder: '请输入用户名',
      style: {
        height: '32px'
      }
    }
  },
  {
    field: 'password',
    label: '密码',
    value: '',
    component: 'InputPassword',
    colProps: {
      span: 24
    },
    componentProps: {
      style: {
        width: '100%',
        height: '32px'
      },
      placeholder: '请输入密码'
    }
  },
  {
    field: 'tool',
    colProps: {
      span: 24
    }
  },
  {
    field: 'login',
    colProps: {
      span: 24
    }
  }
])

const remember = ref(false)

const { register, elFormRef, methods } = useForm()

const loading = ref(false)

const redirect = ref<string>('')

watch(
  () => currentRoute.value,
  (route: RouteLocationNormalizedLoaded) => {
    redirect.value = route?.query?.redirect as string
  },
  {
    immediate: true
  }
)

// 登录
const signIn = async () => {
  const formRef = unref(elFormRef)
  await formRef?.validate(async (isValid) => {
    if (isValid) {
      loading.value = true
      const { getFormData } = methods
      const formData = await getFormData<UserType>()
      let paramdata: UserType = {
        username: formData.username,
        password: formData.password,
        role: '',
        roleId: '',
        permissions: ''
      }
      console.log('paramdata', paramdata)
      try {
        const res = await loginApi(paramdata)
        if (res.code !== 0) {
          return
        }
        console.log('userInfo', res)
        wsCache.set('dynamicRouter', true)
        if (res) {
          wsCache.set(appStore.getUserInfo, res.data)
          wsCache.set('token', res.data.token)
          // 是否使用动态路由
          getMenulist()
        }
      } finally {
        loading.value = false
      }
    }
  })
}

// 获取角色信息
const getMenulist = async () => {
  const res = await getUserMenulist()
  console.log('menudata', res)

  if (res) {
    const { wsCache } = useCache()
    const routers = res.data || []

    if (res.data.length === 0) {
      ElMessage('用户没有配置系统模块')
      wsCache.clear()
      //location.href = '/login'
      return
    }

    wsCache.set('roleRouters', routers)
    console.log('routers', res.data)
    // formData.username === 'admin'
    await permissionStore.generateRoutes('admin', routers).catch(() => {})
    //   : await permissionStore.generateRoutes('test', routers).catch(() => {})

    permissionStore.getAddRouters.forEach((route) => {
      addRoute(route as RouteRecordRaw) // 动态添加可访问路由表
    })
    permissionStore.setIsAddRouters(true)
    console.log('redirect path', redirect.value)
    console.log('permissionStore.addRouters[0].path------', permissionStore.addRouters[0].path)
    push({ path: redirect.value || '/' })
  }
}
</script>

<template>
  <Form
    :schema="schema"
    :rules="rules"
    label-position="top"
    hide-required-asterisk
    size="default"
    class="dark:(border-1 border-[var(--el-border-color)] border-solid)"
    @register="register"
  >
    <template #tool>
      <div class="flex justify-between items-center w-[100%]">
        <ElCheckbox v-model="remember" label="记住我" size="small" />
        <ElLink type="primary" class="color-" :underline="false">忘记密码</ElLink>
      </div>
    </template>

    <template #login>
      <div class="w-[100%]">
        <ElButton
          :loading="loading"
          type="primary"
          size="large"
          class="w-[100%] login-btn"
          @click="signIn"
        >
          登录
        </ElButton>
      </div>
    </template>
  </Form>
</template>

<style lang="less" scoped>
// :deep(.anticon) {
//   &:hover {
//     color: var(--el-color-primary) !important;
//   }
// }

:deep(.login-btn) {
  border: none;
  border-radius: 8px;
}

:deep(.login-input) {
  height: 32px;
  border-radius: 8px;
}

.el-input {
  :deep(input) {
    &:-webkit-autofill {
      box-shadow: '0 0 0px 1000px white inset !important';
      // -webkit-text-fill-color: $cursor !important;
    }
  }
}
</style>
