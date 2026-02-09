<script setup lang="ts">
import {
  ElForm,
  ElFormItem,
  ElInput,
  ElTable,
  ElTableColumn,
  ElButton,
  ElDialog,
  ElIcon,
  ElSelect,
  ElOption,
  ElTreeSelect,
  ElMessage,
  ElMessageBox,
  ElTag,
  ElPopconfirm
} from 'element-plus'
import { Search, Plus } from '@element-plus/icons-vue'
import { reactive, ref, onMounted } from 'vue'
import { getDeptListApi, addDeptApi, delDeptApi, updateDeptApi } from '@/api/systemman/deptman'
import { SearchDeptType, DeptType } from '@/api/systemman/deptman/types'
import { extend, pick } from 'lodash'
const deptInfoDialogShow = ref(false)
const deptDialogTitle = ref('')
const deptDialogMode = ref(1) //1-新增 2-编辑
const tabledeptInfoTreeData = ref()

const deptInfo = reactive({
  deptId: 0,
  parentId: 0,
  parentName: '',
  ancetors: '',
  level: 0,
  deptName: '',
  orderNum: 0,
  leader: '',
  phone: '',
  email: '',
  status: 0,
  delFlag: 0,
  createBy: '',
  createTime: '',
  updateBy: '',
  updateTime: ''
})

const deptListDataDialog = ref()
const parentIdDialog = ref()

const searchFilter = reactive({
  deptName: ''
})

const defaultProps = {
  children: 'children',
  label: 'deptName',
  value: 'deptId'
}

const handleNodeClick = (data: any) => {
  console.log('nodeclick', data)
  deptInfo.level = data.level
  deptInfo.ancetors = data.ancetors
}
function AddAction() {
  console.log('add')
  deptDialogMode.value = 1
  deptDialogTitle.value = '添加机构'
  emptyDeptInfo()
  deptInfoDialogShow.value = true
}
function handleEdit(row) {
  deptDialogMode.value = 2
  deptDialogTitle.value = '修改机构'
  initDeptInfoData(row)
  parentIdDialog.value = deptInfo.parentId
  deptInfoDialogShow.value = true
  console.log('handleedit', row)
}
function handleAppendChild(row) {
  console.log('append child', row)
  emptyDeptInfo()
  parentIdDialog.value = row.deptId
  deptInfo.level = row.level + 1
  if (row.ancetors === '') {
    deptInfo.ancetors = row.deptId + ''
  } else {
    deptInfo.ancetors = row.ancetors + ',' + row.deptId
  }
  deptDialogMode.value = 1
  deptInfoDialogShow.value = true
}
// const disinfectionDeviceDel = async (data: any) => {
//   let param = {
//     Id: data.id
//   }
//   console.log('del data', data)
//   let res = await disinfectionDeviceDelApi(param)
//   console.log(res)
//   if (res.code === 0) {
//     ElMessage.success('删除成功')
//     getVechicleDevicelist()
//   }
// }
function handleDelete(row) {
  console.log(row)
  delDeptInfo(row as DeptType)
    .then(() => {
      ElMessage('删除成功！')
    })
    .catch((err) => {
      console.log(err)
    })
}

function savedeptInfoDialogShow() {
  console.log('saveDeptInfo')
  if (deptDialogMode.value === 1) {
    addDeptInfo()
  } else {
    updateDeptInfo()
  }
}
onMounted(() => {
  console.log(`the component is now mounted.`)
  getDeptlist()
})

const getDeptlist = async () => {
  await getDeptListApi(searchFilter as SearchDeptType)
    .then((res) => {
      console.log('getDeptlist', res)
      tabledeptInfoTreeData.value = res.data
      let datalist = [
        {
          deptId: 0,
          deptName: '根部',
          children: []
        }
      ]
      datalist.push(...res.data)
      deptListDataDialog.value = datalist
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}
const addDeptInfo = async () => {
  let addInfo: DeptType = {
    deptId: deptInfo.deptId,
    parentId: parentIdDialog.value,
    parentName: deptInfo.parentName,
    ancetors: deptInfo.ancetors,
    level: deptInfo.level,
    deptName: deptInfo.deptName,
    orderNum: deptInfo.orderNum,
    leader: deptInfo.leader,
    phone: deptInfo.phone,
    email: deptInfo.email,
    status: deptInfo.status,
    delFlag: 0,
    createBy: '',
    createTime: '',
    updateBy: '',
    updateTime: ''
  }
  await addDeptApi(addInfo)
    .then((res) => {
      if (res.code === 0) {
        deptInfoDialogShow.value = false
        ElMessage('添加成功')
        getDeptlist()
      }
    })
    .catch((err) => {
      console.log('err', err)
    })
}
const updateDeptInfo = async () => {
  let addInfo: DeptType = {
    deptId: deptInfo.deptId,
    parentId: parentIdDialog.value,
    ancetors: deptInfo.ancetors,
    deptName: deptInfo.deptName,
    level: deptInfo.level,
    orderNum: deptInfo.orderNum,
    leader: deptInfo.leader,
    phone: deptInfo.phone,
    email: deptInfo.email,
    status: deptInfo.status,
    delFlag: 0,
    createBy: '',
    createTime: '',
    updateBy: '',
    updateTime: ''
  }
  await updateDeptApi(addInfo)
    .then((res) => {
      if (res.code === 0) {
        deptInfoDialogShow.value = false
        ElMessage('修改成功')
        getDeptlist()
      }
    })
    .catch((err) => {
      console.log('err', err)
    })
}
const delDeptInfo = async (data: DeptType) => {
  await delDeptApi(data)
    .then((res) => {
      if (res.code === 0) {
        deptInfoDialogShow.value = false
        ElMessage('删除成功')
        getDeptlist()
      }
    })
    .catch((err) => {
      console.log('err', err)
    })
}
const initDeptInfoData = (data: any) => {
  deptInfo.deptId = data.deptId
  deptInfo.parentId = data.parentId
  deptInfo.parentName = data.parentName
  deptInfo.ancetors = data.ancetors
  deptInfo.deptName = data.deptName
  deptInfo.level = data.level
  deptInfo.leader = data.leader
  deptInfo.phone = data.phone
  deptInfo.email = data.email
  deptInfo.status = data.status
}
function emptyDeptInfo() {
  deptInfo.deptId = 0
  deptInfo.parentId = 0
  deptInfo.parentName = ''
  deptInfo.ancetors = ''
  deptInfo.deptName = ''
  deptInfo.level = 0
  deptInfo.leader = ''
  deptInfo.phone = ''
  deptInfo.email = ''
  deptInfo.status = 0
}
function SearchDeptList() {
  getDeptlist()
}
</script>

<template>
  <div>
    <!--工具栏-->
    <div class="toolbar bg-[var(--el-color-white)] mb-20px p-16px pt-12px pb-0px">
      <ElForm :inline="true" :model="searchFilter">
        <ElFormItem label="名称">
          <ElInput v-model="searchFilter.deptName" @keyup.enter="SearchDeptList" />
        </ElFormItem>
        <ElFormItem>
          <ElButton label="查询" perms="sys:menu:view" type="primary" @click="SearchDeptList"
            ><ElIcon><Search /></ElIcon>查询</ElButton
          >
        </ElFormItem>
      </ElForm>
    </div>
    <!--表格树内容栏-->
    <div class="bg-[var(--el-color-white)] p-16px">
      <div class="mb-10px">
        <ElButton type="primary" size="" @click="AddAction"
          ><i class="iconfont mr-10px icon-jiahao"> </i>新增</ElButton
        >
      </div>
      <div class="border-1 border-solid border-[var(--table-border-color)]">
        <ElTable
          style="width: 100%"
          rowKey="deptId"
          :lazy="true"
          :data="tabledeptInfoTreeData"
          element-loading-text="加载中"
          class="listTable"
          :header-cell-style="{
            background: 'var(--table-header-bg-color)',
            color: 'var(--el-text-color-primary)'
          }"
        >
          <ElTableColumn
            prop="deptId"
            label="机构编码"
            minWidth="150"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="deptName"
            label="机构名称"
            minWidth="150"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="parentName"
            label="上级部门"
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
              <ElTag v-if="scope.row.status === 0" type="success" size="small">正常</ElTag>
              <ElTag v-else-if="scope.row.status === 1" size="small" type="warning">停用</ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="leader"
            label="负责人"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="phone"
            label="联系电话"
            minWidth="150"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="createTime"
            label="创建时间"
            minWidth="150"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />

          <ElTableColumn
            fixed="right"
            header-align="center"
            align="center"
            width="255"
            label="操作"
          >
            <template #default="scope">
              <ElButton
                link
                size="small"
                label="编辑"
                perms="sys:menu:edit"
                type="primary"
                @click="handleAppendChild(scope.row)"
                >添加子机构</ElButton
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
                title="删除此机构，是否继续？"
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
    </div>

    <ElDialog v-model="deptInfoDialogShow" draggable width="500px">
      <template #header>
        <span>{{ deptDialogTitle }}</span>
      </template>
      <ElForm
        ref="ruleFormRef"
        label-width="100px"
        class="demo-ruleForm"
        size="default"
        status-icon
      >
        <ElFormItem v-if="deptDialogMode === 2" label="机构编码" prop="deptId">
          <ElInput v-model="deptInfo.deptId" readonly />
        </ElFormItem>

        <ElFormItem label="机构名称" prop="deptName">
          <ElInput v-model="deptInfo.deptName" />
        </ElFormItem>

        <ElFormItem label="父级机构" prop="">
          <ElTreeSelect
            v-model="parentIdDialog"
            :data="deptListDataDialog"
            check-strictly
            :props="defaultProps"
            @node-click="handleNodeClick"
            :render-after-expand="false"
            style="width: 100%"
          />
        </ElFormItem>
        <ElFormItem label="负责人" prop="">
          <ElInput v-model="deptInfo.leader" />
        </ElFormItem>
        <ElFormItem label="联系电话" prop="">
          <ElInput v-model="deptInfo.phone" />
        </ElFormItem>
        <ElFormItem label="状态" prop="">
          <ElSelect v-model.number="deptInfo.status" style="width: 100%">
            <ElOption label="正常" :value="0" />
            <ElOption label="停用" :value="1" />
          </ElSelect>
        </ElFormItem>
      </ElForm>

      <template #footer>
        <span class="dialog-footer text-center">
          <el-button @click="deptInfoDialogShow = false">关闭</el-button>
          <el-button type="primary" @click="savedeptInfoDialogShow"> 保存 </el-button>
        </span>
      </template>
    </ElDialog>
  </div>
</template>

<style lang="less" scoped></style>
