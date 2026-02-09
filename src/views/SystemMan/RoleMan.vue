<script setup lang="ts">
import { reactive, ref, watch, onMounted } from 'vue'
import {
  ElForm,
  ElFormItem,
  ElInput,
  ElTable,
  ElTableColumn,
  ElButton,
  ElDialog,
  ElTag,
  ElTree,
  ElSelect,
  ElOption,
  ElIcon,
  ElPagination,
  ElMessage,
  ElMessageBox,
  ElPopconfirm
} from 'element-plus'
import { Search, Plus } from '@element-plus/icons-vue'
import {
  getRoleListApi,
  getRoleRightListApi,
  addRoleApi,
  updateRoleApi,
  delRoleApi,
  saveRoleRightApi
} from '@/api/systemman/roleman'
import { SearchRoleType, RoleRightType, RightType } from '@/api/systemman/roleman/types'
import { TreeKey } from 'element-plus/es/components/tree/src/tree.type'
import { extend, pick } from 'lodash'
const searchFilters = reactive({
  roleName: '',
  pageIndex: 1,
  pageSize: 20
})

const roleInfo = reactive({
  roleId: 0,
  roleName: '',
  status: 0
})
const tableRoleDataList = ref()
const totalCount = ref(0)
const roleInfoDialogShow = ref(false)
const roleRightListDialogShow = ref(false)
let roleInfoDialogMode = 1 // 1-新增 2-修改

const roleRightTreeRef = ref<InstanceType<typeof ElTree>>()
const roleRightTreeData = ref()
const roleRightFilter = ref('')

const defaultProps = {
  children: 'children',
  label: 'menuName',
  id: 'menuId'
}

interface RoleTree {
  menuId: number
  menuName: string
  children?: RoleTree[]
}

onMounted(() => {
  console.log(`the component is now mounted.`)
  searchFilters.pageIndex = 1
  getRoleList()
})

watch(roleRightFilter, (val) => {
  roleRightTreeRef.value!.filter(val)
})

function AddAction() {
  console.log('add')
  roleInfo.roleId = 0
  roleInfo.roleName = ''
  roleInfo.status = 0
  roleInfoDialogMode = 1
  roleInfoDialogShow.value = true
}
function handleEdit(row) {
  console.log(row)
  roleInfo.roleId = row.roleId
  roleInfo.roleName = row.roleName
  roleInfo.status = row.status
  roleInfoDialogMode = 2
  roleInfoDialogShow.value = true
}
function handleDelete(row) {
  console.log(row)
  extend(roleInfo, pick(row, 'roleId', 'roleName', 'status'))
  delRoleInfo()
    .then(() => {
      ElMessage('删除成功！')
      getRoleList()
    })
    .catch((err) => {
      console.log(err)
    })
}
function handleRoleRight(row) {
  roleInfo.roleId = row.roleId
  roleInfo.roleName = row.roleName
  roleInfo.status = row.status
  getRoleRightList(row.roleId)
  roleRightListDialogShow.value = true
  console.log(row)
}

function saveRoleInfo() {
  if (roleInfoDialogMode === 1) {
    addRoleInfo()
  } else {
    updateRoleInfo()
  }
}

function hangldeSaveRoleRightList() {
  let rightlist = roleRightTreeRef.value!.getHalfCheckedKeys()
  let rightlist2 = roleRightTreeRef.value!.getCheckedKeys(false)
  rightlist.push(...rightlist2)
  console.log(rightlist)
  saveRoleRightList(roleInfo.roleId, rightlist)
}
function searchRolelist() {
  searchFilters.pageIndex = 1
  getRoleList()
}

const getRoleList = async () => {
  await getRoleListApi(searchFilters as SearchRoleType)
    .then((res) => {
      console.log('res', res.data)
      totalCount.value = res.data.totalCount
      tableRoleDataList.value = res.data.dataList
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}

const updateRoleInfo = async () => {
  await updateRoleApi(roleInfo)
    .then((res) => {
      console.log('res', res.data)
      ElMessage('修改成功')
      getRoleList()
      roleInfoDialogShow.value = false
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}

const addRoleInfo = async () => {
  await addRoleApi(roleInfo)
    .then((res) => {
      console.log('res', res.data)
      ElMessage('添加成功')
      getRoleList()
      roleInfoDialogShow.value = false
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}

const delRoleInfo = async () => {
  delRoleApi(roleInfo)
    .then(() => {
      ElMessage('删除成功！')
      getRoleList()
    })
    .catch((err) => {
      console.log(err)
    })
}

const getRoleRightList = async (roleId: number) => {
  let role = {
    roleId: roleId
  }
  await getRoleRightListApi(role)
    .then((res) => {
      console.log('res', res.data)
      roleRightTreeData.value = res.data.sysList
      roleRightTreeRef.value!.setCheckedKeys(res.data.rightList, true)
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}

const saveRoleRightList = async (roleid: number, rightlist: TreeKey[]) => {
  let rolerightlist: Array<RightType> = []
  for (let r of rightlist) {
    let data: RightType = {
      roleId: roleid,
      menuId: Number(r)
    }
    rolerightlist.push(data)
  }
  let roleRight: RoleRightType = {
    roleId: roleid,
    rightList: rolerightlist
  }

  await saveRoleRightApi(roleRight)
    .then((res) => {
      console.log('res', res.data)
      ElMessage('保存成功')
      roleRightListDialogShow.value = false
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}
const roleRightTreefilterNode = (value: string, data: RoleTree) => {
  if (!value) return true
  console.log('roleRightTreefilterNode', value, data)
  return data.menuName.includes(value)
}

const handleSizeChange = (val: number) => {
  console.log(`${val} items per page`)
  searchFilters.pageSize = val
  getRoleList()
}
const handleCurrentChange = (val: number) => {
  console.log(`current page: ${val}`)
  searchFilters.pageIndex = val
  getRoleList()
}
</script>

<template>
  <div>
    <!--工具栏-->
    <div class="toolbar bg-[var(--el-color-white)] mb-20px p-16px pt-12px pb-0px">
      <ElForm :inline="true">
        <ElFormItem label="名称">
          <ElInput v-model="searchFilters.roleName" @keyup.enter="getRoleList" />
        </ElFormItem>
        <ElFormItem>
          <ElButton label="查询" perms="sys:menu:view" type="primary" @click="searchRolelist"
            ><ElIcon><Search /></ElIcon>查询</ElButton
          >
        </ElFormItem>
      </ElForm>
    </div>
    <!--表格树内容栏-->
    <div class="bg-[var(--el-color-white)] p-16px pb-50px relative">
      <div class="mb-10px">
        <ElButton type="primary" size="" @click="AddAction"
          ><i class="iconfont mr-10px icon-jiahao"> </i>新增</ElButton
        >
      </div>
      <div class="border-1 border-solid border-[var(--table-border-color)]">
        <ElTable
          style="width: 100%"
          rowKey="roleId"
          :data="tableRoleDataList"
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
          <ElTableColumn
            prop="roleId"
            label="角色编码"
            minWidth="120"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="roleName"
            width="150"
            label="角色名称"
            minWidth="150"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="status"
            header-align="center"
            align="center"
            width="150"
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
            width="285"
            label="操作"
          >
            <template #default="scope">
              <ElButton
                link
                size="small"
                perms="sys:menu:edit"
                type="primary"
                @click="handleRoleRight(scope.row)"
                >角色权限</ElButton
              >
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
                title="删除此角色，是否继续？"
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
    <ElDialog v-model="roleInfoDialogShow" width="30em" draggable>
      <template #header>
        <span>角色信息</span>
      </template>
      <ElForm
        ref="ruleFormRef"
        size="default"
        class="demo-ruleForm"
        label-width="100px"
        label-position="right"
      >
        <ElFormItem v-if="roleInfoDialogMode == 2" label="角色编码" prop="roleId">
          <ElInput v-model="roleInfo.roleId" readonly />
        </ElFormItem>

        <ElFormItem label="角色名称" prop="roleName">
          <ElInput v-model="roleInfo.roleName" />
        </ElFormItem>

        <ElFormItem label="状态" prop="status">
          <ElSelect v-model.number="roleInfo.status">
            <ElOption label="正常" :value="0" />
            <ElOption label="停用" :value="1" />
          </ElSelect>
        </ElFormItem>
      </ElForm>

      <template #footer>
        <span class="dialog-footer text-center">
          <el-button @click="roleInfoDialogShow = false">关闭</el-button>
          <el-button type="primary" @click="saveRoleInfo"> 保存 </el-button>
        </span>
      </template>
    </ElDialog>
    <ElDialog v-model="roleRightListDialogShow" draggable>
      <template #header>
        <span>角色权限信息</span>
      </template>
      <ElInput v-model="roleRightFilter" placeholder="Filter keyword" />
      <div style="height: 30em; overflow: auto">
        <ElTree
          ref="roleRightTreeRef"
          :data="roleRightTreeData"
          show-checkbox
          node-key="menuId"
          :check-strictly="true"
          default-expand-all
          :props="defaultProps"
          :filter-node-method="roleRightTreefilterNode"
          :expand-on-click-node="false"
        />
      </div>
      <template #footer>
        <span class="dialog-footer text-center">
          <el-button @click="roleRightListDialogShow = false">关闭</el-button>
          <el-button type="primary" @click="hangldeSaveRoleRightList"> 保存 </el-button>
        </span>
      </template>
    </ElDialog>
  </div>
</template>

<style lang="less" scoped></style>
