<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import {
  ElForm,
  ElFormItem,
  ElInput,
  ElTable,
  ElCol,
  ElRow,
  ElTableColumn,
  ElButton,
  ElMessage,
  ElDialog,
  ElTag,
  ElSelect,
  ElOption,
  ElIcon,
  ElPagination,
  ElMessageBox,
  ElTreeSelect,
  FormRules,
  FormInstance,
  ElPopconfirm
} from 'element-plus'

import { Search, Plus } from '@element-plus/icons-vue'
import {
  getUserListApi,
  getUserRoleListApi,
  addUserApi,
  updateUserApi,
  delUserApi,
  resetUserPasswordApi
} from '@/api/systemman/userman'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import { getRoleSimpleListApi } from '@/api/systemman/roleman'
import { SearchUserType, ResetUserPasswordType } from '@/api/systemman/userman/types'

import { extend, pick } from 'lodash'
const userInfo = reactive({
  userId: 0,
  userName: '',
  password: '',
  nickName: '',
  userType: 1,
  email: '',
  mobile: '',
  status: 0,
  deptId: undefined,
  remark: '',
  roleList: []
})
const tableUserDataList = ref()
const totalCount = ref(0)
const userInfoDialogShow = ref(false)
const userInfoDialogMode = ref(1) // 1-新增 2-修改

const deptListDataDialog = ref()
const deptListDataSearch = reactive([])
const defaultProps = {
  children: 'children',
  label: 'deptName',
  value: 'deptId'
}

const roleList = ref()

const searchFilters = reactive({
  nickName: '',
  deptId: undefined,
  pageIndex: 1,
  pageSize: 20
})
const ruleFormRef = ref<FormInstance>()
const userRules = reactive<FormRules>({
  userName: [
    { required: true, message: '请输入用户账号', trigger: 'blur' },
    { min: 1, max: 30, message: '账号长度1到30', trigger: 'blur' }
  ],
  nickName: [
    { required: true, message: '请输入用户名称', trigger: 'blur' },
    { min: 1, max: 30, message: '账号长度1到30', trigger: 'blur' }
  ]
})

onMounted(() => {
  console.log(`the component is now mounted.`)
  searchFilters.pageIndex = 1
  getUserList()
  getDeptSimpleList()
})

const handleNodeClick = (data: any) => {
  console.log('nodeclick', data)
}

const searchUserList = async () => {
  searchFilters.pageIndex = 1
  getUserList()
}

const getUserList = async () => {
  await getUserListApi(searchFilters as SearchUserType)
    .then((res) => {
      console.log('res', res.data)
      totalCount.value = res.data.totalCount
      tableUserDataList.value = res.data.dataList
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}

function HandleAdd() {
  console.log('add')
  userInfo.userId = 0
  userInfo.userName = ''
  userInfo.deptId = undefined
  userInfo.email = ''
  userInfo.mobile = ''
  userInfo.nickName = ''
  userInfo.remark = ''
  userInfo.status = 0
  userInfo.userType = 1
  userInfo.password = ''
  userInfo.roleList = []
  userInfoDialogMode.value = 1
  getRoleSimpleList()
  userInfoDialogShow.value = true
}
function handleEdit(row) {
  console.log(row)
  extend(
    userInfo,
    pick(
      row,
      'userId',
      'userName',
      'deptId',
      'email',
      'mobile',
      'nickName',
      'remark',
      'status',
      'userType',
      'password'
    )
  )
  getRoleSimpleList()
  getUserRoleList()
  // userInfo.roleList = row.roleList

  userInfoDialogMode.value = 2
  userInfoDialogShow.value = true
}
function handleDelete(row) {
  extend(userInfo, pick(row, 'userId', 'userName', 'deptId', 'email', 'mobile'))
  delUserInfo()
    .then(() => {
      ElMessage('删除成功！')
    })
    .catch((err) => {
      console.log(err)
    })
}
function handleResetPassword() {
  let param: ResetUserPasswordType = {
    userId: userInfo.userId,
    password: userInfo.password
  }
  resetUserPassword(param)
}
const resetUserPassword = async (data: ResetUserPasswordType) => {
  await resetUserPasswordApi(data)
    .then((res) => {
      console.log('res', res.data)
      ElMessage('重置成功')
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}
const saveUserInfo = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate((valid, fields) => {
    if (valid) {
      console.log('submit!')
      if (userInfoDialogMode.value === 1) {
        addUserInfo()
      } else {
        updateUserInfo()
      }
    } else {
      console.log('error submit!', fields)
    }
  })
}
const updateUserInfo = async () => {
  await updateUserApi(userInfo)
    .then((res) => {
      console.log('res', res.data)
      ElMessage('修改成功')
      getUserList()
      userInfoDialogShow.value = false
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}

const addUserInfo = async () => {
  await addUserApi(userInfo)
    .then((res) => {
      console.log('res', res.data)
      ElMessage('添加成功')
      getUserList()
      userInfoDialogShow.value = false
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}

const delUserInfo = async () => {
  await delUserApi(userInfo)
    .then((res) => {
      console.log('res', res.data)
      ElMessage('删除成功')
      getUserList()
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}

const getDeptSimpleList = async () => {
  await getDeptSimpleLisApi()
    .then((res) => {
      deptListDataSearch.push(...res.data)
      deptListDataDialog.value = res.data
    })
    .catch((err) => {
      console.log(err)
    })
}

const getRoleSimpleList = async () => {
  await getRoleSimpleListApi()
    .then((res) => {
      roleList.value = res.data
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}

const getUserRoleList = async () => {
  let param = {
    userId: userInfo.userId
  }
  await getUserRoleListApi(param)
    .then((res) => {
      if (res.code === 0) {
        userInfo.roleList = res.data
      }
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}

const handleSizeChange = (val: number) => {
  console.log(`${val} items per page`)
  searchFilters.pageSize = val
  getUserList()
}
const handleCurrentChange = (val: number) => {
  console.log(`current page: ${val}`)
  searchFilters.pageIndex = val
  getUserList()
}
</script>

<template>
  <div>
    <!--工具栏-->
    <div class="toolbar bg-[var(--el-color-white)] mb-20px p-16px pt-12px pb-0px">
      <ElForm :inline="true" :model="searchFilters">
        <ElFormItem label="所属机构" v-model="searchFilters.deptId">
          <ElTreeSelect
            v-model="searchFilters.deptId"
            :data="deptListDataSearch"
            check-strictly
            :props="defaultProps"
            @node-click="handleNodeClick"
            :render-after-expand="false"
          />
        </ElFormItem>
        <ElFormItem label="用户名称">
          <ElInput v-model="searchFilters.nickName" />
        </ElFormItem>
        <ElFormItem>
          <ElButton perms="sys:menu:view" type="primary" @click="searchUserList"
            ><ElIcon><Search /></ElIcon>查询</ElButton
          >
        </ElFormItem>
      </ElForm>
    </div>
    <!--表格树内容栏-->
    <div class="bg-[var(--el-color-white)] p-16px pb-50px relative">
      <div class="mb-10px">
        <ElButton type="primary" size="" @click="HandleAdd"
          ><i class="iconfont mr-10px icon-jiahao"> </i>新增</ElButton
        >
      </div>
      <div class="border-1 border-solid border-[var(--table-border-color)]">
        <ElTable
          :data="tableUserDataList"
          style="width: 100%"
          rowKey="id"
          element-loading-text="加载中"
          class="listTable"
          :header-cell-style="{
            background: 'var(--table-header-bg-color)',
            color: 'var(--el-text-color-primary)'
          }"
          ref="multipleTable"
          v-setTableHei
        >
          <ElTableColumn
            prop="id"
            header-align="center"
            align="center"
            width="80"
            label="序号"
            type="index"
          />
          <!-- <ElTableColumn
            prop="userId"
            label="用户编"
            minWidth="120"
            show-overflow-tooltip
            header-align="center"
            align="center"
          /> -->
          <ElTableColumn
            prop="userName"
            label="用户账号"
            minWidth="150"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="nickName"
            label="用户名称"
            minWidth="120"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="deptName"
            label="所属部门"
            minWidth="120"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="status"
            header-align="center"
            align="center"
            width="120"
            label="状态"
          >
            <template #default="scope">
              <ElTag :type="scope.row.status === 0 ? 'success' : 'warning'" size="small">{{
                scope.row.status === 0 ? '正常' : '停用'
              }}</ElTag>
            </template>
          </ElTableColumn>

          <ElTableColumn
            prop="createTime"
            label="创建时间"
            minWidth="120"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />

          <ElTableColumn
            fixed="right"
            header-align="center"
            align="center"
            width="185"
            label="操作"
          >
            <template #default="scope">
              <ElButton
                link
                size="small"
                label="编辑"
                type="primary"
                perms="sys:menu:edit"
                @click="handleEdit(scope.row)"
                >编辑</ElButton
              >
              <el-popconfirm
                width="200"
                title="删除此用户，是否继续？"
                @confirm="handleDelete(scope.row)"
              >
                <template #reference>
                  <el-button type="primary" link @click.stop="" perms="sys:menu:delete"
                    >删除
                  </el-button>
                </template>
              </el-popconfirm>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
      <div class="mb-10px mt-5px flex justify-end paginationBox">
        <ElPagination
          v-model:current-page="searchFilters.pageIndex"
          v-model:page-size="searchFilters.pageSize"
          :page-sizes="[20, 100, 200, 500, 1000]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="totalCount"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
    <ElDialog v-model="userInfoDialogShow" width="30em" draggable>
      <template #header>
        <span>用户信息</span>
      </template>
      <ElForm
        ref="ruleFormRef"
        :rules="userRules"
        size="default"
        class="demo-ruleForm"
        :model="userInfo"
        label-width="100px"
        label-position="right"
      >
        <ElFormItem v-if="userInfoDialogMode == 2" label="用户编码" prop="userId">
          <ElInput v-model="userInfo.userId" readonly />
        </ElFormItem>
        <ElFormItem label="用户名称" prop="nickName">
          <ElInput v-model="userInfo.nickName" />
        </ElFormItem>
        <ElFormItem label="用户账号" prop="userName">
          <ElInput v-model="userInfo.userName" />
        </ElFormItem>
        <ElFormItem label="用户密码" prop="password" flex-direction="" justify="space-between">
          <ElRow>
            <ElCol :span="19">
              <ElInput v-model="userInfo.password" type="password" />
            </ElCol>
            <ElCol v-if="userInfoDialogMode == 2" :span="4" :offset="1">
              <ElButton label="" type="primary" @click="handleResetPassword">重置密码</ElButton>
            </ElCol>
          </ElRow>
        </ElFormItem>

        <ElFormItem label="状态" prop="status">
          <ElSelect v-model.number="userInfo.status">
            <ElOption label="正常" :value="0" />
            <ElOption label="停用" :value="1" />
          </ElSelect>
        </ElFormItem>

        <ElFormItem label="所属机构" prop="deptId">
          <ElTreeSelect
            v-model="userInfo.deptId"
            :data="deptListDataDialog"
            check-strictly
            :props="defaultProps"
            @node-click="handleNodeClick"
            :render-after-expand="false"
          />
        </ElFormItem>
        <ElFormItem label="用户角色" prop="roleList">
          <ElSelect v-model="userInfo.roleList" multiple placeholder="选择角色">
            <el-option
              v-for="item in roleList"
              :key="item.roleId"
              :label="item.roleName"
              :value="item.roleId"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="手机号" prop="mobile">
          <ElInput v-model="userInfo.mobile" />
        </ElFormItem>
        <ElFormItem label="email" prop="email">
          <ElInput v-model="userInfo.email" />
        </ElFormItem>
        <ElFormItem label="备注" prop="remark">
          <ElInput v-model="userInfo.remark" type="textarea" />
        </ElFormItem>
      </ElForm>

      <template #footer>
        <span class="dialog-footer text-center">
          <el-button @click="userInfoDialogShow = false">关闭</el-button>
          <el-button type="primary" @click="saveUserInfo(ruleFormRef)"> 保存 </el-button>
        </span>
      </template>
    </ElDialog>
  </div>
</template>

<style lang="less" scoped></style>
