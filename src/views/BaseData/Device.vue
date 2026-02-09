<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import {
  ElForm,
  ElFormItem,
  ElInput,
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElTreeSelect,
  ElSelect,
  ElOption,
  ElIcon,
  ElPagination,
  ElMessage,
  ElMessageBox,
  FormRules,
  FormInstance,
  ElDialog,
  ElPopconfirm,
  ElRadioGroup,
  ElRadio
} from 'element-plus'
import { Search, Plus, Delete, Edit } from '@element-plus/icons-vue'
import {
  getDeviceListApi,
  updateDeviceApi,
  delDeviceApi,
  addDeviceApi,
  batchdeleteDeviceApi,
  batchUpdateDeptDeviceApi
} from '@/api/basedata/device'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import { SearchDeviceType } from '@/api/basedata/device/types'
import { extend, pick } from 'lodash'
import { relative } from 'path'
const searchFilters = reactive({
  deptId: undefined,
  deviceNo: '',
  deviceModel: '',
  pageIndex: 1,
  pageSize: 20
})
const tabs = reactive([
  { type: 'success', text: '未分配' },
  { type: 'danger', text: '故障' },
  { type: 'warning', text: '已分配' }
])
const deviceInfoDialogShow = ref(false)
const deviceDialogTitle = ref('')
const deviceInfoDialogMode = ref(1) // 1-新增 2-修改
const deptListDataDialog = ref()
const deptListDataSearch = reactive([])
const loading = ref(false)
const batchData = ref([])
const deviceInfo = reactive({
  deptId: undefined,
  deviceNo: '',
  deviceModel: '',
  status: 0,
  deviceId: undefined
})
const dialogDeptVisible = ref(false)
const deviceDeptInfo = reactive({
  deviceIds: [],
  deptId: ''
})
const tableDeviceDataList = ref()
const totalCount = ref(0)

const ruleFormRef = ref<FormInstance>()
const deviceRules = reactive<FormRules>({
  deptId: [{ required: true, message: '请选择部门', trigger: 'change' }],
  deviceNo: [
    { required: true, message: '请输入设备号', trigger: 'change' },
    { min: 1, max: 30, message: '账号长度1到30', trigger: 'change' }
  ]
})
const defaultProps = {
  children: 'children',
  label: 'deptName',
  value: 'deptId'
}
onMounted(() => {
  console.log(`the component is now mounted.`)

  getDeviceList()
  getDeptSimpleList()
})

function searchDeviceList() {
  if (!searchFilters.deptId) {
    searchFilters.deptId = undefined
  }
  searchFilters.pageIndex = 1
  getDeviceList()
}
function reset() {
  searchFilters.deviceNo = ''
  searchFilters.deviceModel = ''
  searchFilters.deptId = undefined
}
const getDeviceList = async () => {
  loading.value = true
  await getDeviceListApi(searchFilters as SearchDeviceType)
    .then((res) => {
      tableDeviceDataList.value = res.data.dataList
      totalCount.value = res.data.totalCount
      loading.value = false
    })
    .catch((err) => {
      console.log(err)
    })
}
function handleEdit(type, row) {
  console.log(type, row)
  deviceDialogTitle.value = type == 'add' ? '添加设备' : '编辑设备'
  deviceInfoDialogMode.value = type == 'add' ? 1 : 2
  deviceInfo.deviceNo = row.deviceNo
  deviceInfo.status = row.status
  deviceInfo.deviceModel = row.deviceModel
  deviceInfo.deptId = row.deptId
  deviceInfo.deviceId = row.deviceId
  deviceInfoDialogShow.value = true
}
function handleDelete(row) {
  extend(deviceInfo, pick(row, 'deviceNo', 'status', 'deviceModel', 'deviceId'))
  delDeviceInfo()
}
const handleSaveDeviceInfo = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate((valid, fields) => {
    if (valid) {
      console.log('submit!--保存', deviceInfoDialogMode.value)
      if (deviceInfoDialogMode.value === 1) {
        addDeviceInfo()
      } else {
        updateDeviceInfo()
      }
    } else {
      console.log('error submit!', fields)
    }
  })
  formEl.resetFields()
}

const updateDeviceInfo = async () => {
  await updateDeviceApi(deviceInfo)
    .then((res) => {
      ElMessage({
        message: '修改成功',
        type: 'success'
      })
      getDeviceList()
    })
    .catch((err) => {
      console.log(err)
    })

  deviceInfoDialogShow.value = false
}

const addDeviceInfo = async () => {
  await addDeviceApi(deviceInfo)
    .then((res) => {
      // console.log('res', res.data)
      ElMessage({
        message: '修改成功',
        type: 'success'
      })
      getDeviceList()
      resetForm()
    })
    .catch((err) => {
      console.log(err)
    })
  deviceInfoDialogShow.value = false
}
const delDeviceInfo = async () => {
  await delDeviceApi(deviceInfo)
    .then((res) => {
      // console.log('res', res.data)
      ElMessage({
        message: '删除成功',
        type: 'success'
      })
      getDeviceList()
    })
    .catch((err) => {
      console.log(err)
    })
}

const handleSizeChange = (val: number) => {
  console.log(`${val} items per page`)
  searchFilters.pageSize = val
  getDeviceList()
}
const handleCurrentChange = (val: number) => {
  console.log(`current page: ${val}`)
  searchFilters.pageIndex = val
  getDeviceList()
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
// 重置固定格式
const resetForm = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.resetFields()
}
const handleNodeClick = () => {}
// 多选
function handleSelectionChange(val) {
  console.log(val, '多选结果')
  let arr = []
  val.forEach((item) => {
    arr.push(item.deviceId)
  })
  arr = new Set(arr)
  batchData.value = [...arr]
}
// 批量删除
const batchDelet = () => {
  if (batchData.value.length < 1) {
    ElMessage({
      message: '请先选择设备',
      type: 'warning'
    })
    return
  }
  let total = batchData.value.length
  ElMessageBox.confirm(`共计 ${total} 条数据`, '提示', {
    confirmButtonText: '确认删除',
    type: 'warning'
  }).then(async () => {
    let param = {
      deviceIds: batchData.value
    }
    await batchdeleteDeviceApi(param)
      .then((res) => {
        if (res.code == 0) {
          getDeviceList()
          ElMessage({
            message: '删除成功',
            type: 'success'
          })
        } else {
          ElMessage({
            message: res.message,
            type: 'error'
          })
        }
      })
      .catch((err) => {
        console.log(err)
      })
  })
}
// 批量修改部门
const batchRevise = async () => {
  if (batchData.value && batchData.value.length > 0) {
    dialogDeptVisible.value = true
    deviceDeptInfo.deviceIds = batchData.value
  } else {
    ElMessage({
      message: '请先选择要修改的设备',
      type: 'warning'
    })
  }
}
const updataDept = async () => {
  // console.log(deviceDeptInfo, '=---deviceDeptInfo')
  await batchUpdateDeptDeviceApi(deviceDeptInfo)
    .then((res) => {
      if (res.code == 0) {
        ElMessage({
          message: '修改成功',
          type: 'success'
        })
        dialogDeptVisible.value = false
        getDeviceList()
      } else {
        ElMessage({
          message: res.message,
          type: 'error'
        })
      }
    })
    .catch((err) => {
      console.log(err)
    })
}
</script>

<template>
  <div>
    <!--工具栏-->
    <div class="toolbar bg-[var(--el-color-white)] mb-20px p-16px pt-12px pb-0px">
      <ElForm :inline="true" :model="searchFilters">
        <!-- deptName -->
        <ElFormItem label="所属机构" prop="deptId" style="width: 230px">
          <ElTreeSelect
            v-model="searchFilters.deptId"
            :data="deptListDataSearch"
            check-strictly
            :props="defaultProps"
            @node-click="handleNodeClick"
            :render-after-expand="false"
            clearable
            filterable
          />
        </ElFormItem>
        <ElFormItem label="设备号">
          <ElInput
            v-model="searchFilters.deviceNo"
            clearable
            style="width: 160px"
            @keyup.enter="getDeviceList"
          />
        </ElFormItem>
        <ElFormItem label="设备型号">
          <ElInput
            v-model="searchFilters.deviceModel"
            clearable
            style="width: 160px"
            @keyup.enter="getDeviceList"
          />
        </ElFormItem>
        <ElFormItem>
          <ElButton label="查询" perms="sys:menu:view" type="primary" @click="searchDeviceList"
            ><ElIcon><Search /></ElIcon>查询</ElButton
          >
          <el-button @click="reset">重置</el-button>
        </ElFormItem>
      </ElForm>
    </div>
    <!--表格树内容栏-->
    <div class="bg-[var(--el-color-white)] p-16px pb-50px relative">
      <div class="mb-10px">
        <ElButton type="primary" size="" @click="handleEdit('add', '')"
          ><i class="iconfont mr-10px icon-jiahao"> </i>新增</ElButton
        >
        <ElButton type="primary" :icon="Delete" @click="batchDelet()">批量删除</ElButton>
        <ElButton type="primary" :icon="Edit" @click="batchRevise()">批量修改部门</ElButton>
      </div>
      <div class="border-1 border-solid border-[var(--table-border-color)]">
        <ElTable
          :data="tableDeviceDataList"
          v-loading="loading"
          rowKey="id"
          height="100%"
          element-loading-text="加载中"
          class="listTable"
          @selection-change="handleSelectionChange"
          :header-cell-style="{
            background: 'var(--table-header-bg-color)',
            color: 'var(--el-text-color-primary)'
          }"
          ref="multipleTable"
          v-setTableHei
        >
          <ElTableColumn type="selection" width="40" />
          <!-- <ElTableColumn
            prop="id"
            label="序号"
            type="index"
            header-align="center"
            align="center"
            width="80"
          /> -->
          <ElTableColumn
            prop="deptName"
            label="所属机构"
            minWidth="160"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="deviceNo"
            label="设备号"
            minWidth="160"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="deviceModel"
            label="设备型号"
            minWidth="120"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="status"
            width="100"
            label="状态"
            header-align="center"
            align="center"
          >
            <template #default="scope">
              <ElTag
                :key="tabs[scope.row.status].text"
                :type="tabs[scope.row.status].type"
                size="small"
              >
                {{ tabs[scope.row.status].text }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="createTime"
            minWidth="120"
            show-overflow-tooltip
            label="创建时间"
            header-align="center"
            align="center"
          />
          <ElTableColumn
            fixed="right"
            header-align="center"
            align="center"
            width="125"
            label="操作"
          >
            <template #default="scope">
              <el-button
                type="primary"
                link
                perms="sys:menu:edit"
                size="small"
                @click="handleEdit('edit', scope.row)"
                class="editBtn"
              >
                编辑
              </el-button>
              <el-popconfirm
                width="200"
                title="删除此设备，是否继续？"
                @confirm="handleDelete(scope.row)"
              >
                <template #reference>
                  <el-button type="primary" size="small" link @click.stop="" perms="sys:menu:delete"
                    >删除
                  </el-button>
                </template>
              </el-popconfirm>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
      <div class="mb-10px mt-15px flex justify-end paginationBox">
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

    <ElDialog v-model="deviceInfoDialogShow" width="30em" draggable>
      <template #header>
        <span>{{ deviceDialogTitle }}</span>
      </template>
      <ElForm
        ref="ruleFormRef"
        :rules="deviceRules"
        :model="deviceInfo"
        label-width="100px"
        class="demo-ruleForm"
        size="default"
        status-icon
      >
        <ElFormItem label="所属机构" prop="deptId">
          <ElTreeSelect
            v-model="deviceInfo.deptId"
            :data="deptListDataDialog"
            check-strictly
            clearable
            :props="defaultProps"
            @node-click="handleNodeClick"
            :render-after-expand="false"
            style="width: 100%"
          />
        </ElFormItem>
        <ElFormItem label="设备号" prop="deviceNo">
          <ElInput v-model="deviceInfo.deviceNo" />
          <!-- <ElInput v-if="deviceInfoDialogMode == 2" v-model="deviceInfo.deviceNo" readonly /> -->
        </ElFormItem>
        <ElFormItem label="设备型号" prop="deviceModel">
          <ElInput v-model="deviceInfo.deviceModel" />
        </ElFormItem>
        <ElFormItem label="状态" prop="status">
          <el-radio-group v-model="deviceInfo.status">
            <el-radio :label="0">未分配</el-radio>
            <el-radio :label="2">已分配</el-radio>
            <el-radio :label="1">故障</el-radio>
          </el-radio-group>
        </ElFormItem>
      </ElForm>

      <template #footer>
        <span class="dialog-footer text-center">
          <el-button @click="deviceInfoDialogShow = false">关闭</el-button>
          <el-button type="primary" @click="handleSaveDeviceInfo(ruleFormRef)"> 保存 </el-button>
        </span>
      </template>
    </ElDialog>

    <!--批量修改部门信息-->
    <el-dialog v-model="dialogDeptVisible" title="批量修改部门" width="30em">
      <ElForm
        ref="ruleFormRef"
        :model="deviceDeptInfo"
        label-width="100px"
        class="demo-ruleForm"
        size="default"
        status-icon
      >
        <ElFormItem label="所属机构" prop="deptId">
          <ElTreeSelect
            v-model="deviceDeptInfo.deptId"
            :data="deptListDataDialog"
            check-strictly
            clearable
            :props="defaultProps"
            @node-click="handleNodeClick"
            :render-after-expand="false"
            style="width: 100%"
          />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogDeptVisible = false">取消</el-button>
          <el-button type="primary" @click="updataDept(deviceDeptInfo)"> 保存 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="less" scoped>
.toolbar {
  width: 100%;
}

.demo-pagination-block + .demo-pagination-block {
  margin-top: 10px;
}

.demo-pagination-block .demonstration {
  margin-bottom: 16px;
}
</style>
