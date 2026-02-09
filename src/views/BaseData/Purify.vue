<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import {
  ElContainer,
  ElHeader,
  ElMain,
  ElScrollbar,
  ElForm,
  ElFormItem,
  ElInput,
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElTreeSelect,
  ElIcon,
  ElPagination,
  ElMessage,
  FormRules,
  FormInstance,
  ElDialog,
  ElPopconfirm,
  ElMessageBox,
  ElRadioGroup,
  ElRadio
} from 'element-plus'
import { Search, Plus, Delete } from '@element-plus/icons-vue'
import {
  getPurifListApi,
  updatePurifApi,
  delPurifApi,
  addPurifApi,
  batchdeletepurifyApi
} from '@/api/basedata/purify'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import { SearchType } from '@/api/basedata/purify/types'
import { extend, pick } from 'lodash'
const searchFilters = reactive({
  deptId: undefined,
  deviceNo: '',
  deviceModel: '',
  pageIndex: 1,
  pageSize: 20
})
const tabs = reactive([])
const infoDialogShow = ref(false)
const dialogTitle = ref('')
const deviceInfoDialogMode = ref(1) // 1-新增 2-修改
const deptListDataDialog = ref()
const deptListDataSearch: Array<String> = reactive([])
const loading = ref(false)

const deviceInfo = reactive({
  id: undefined,
  deptId: undefined,
  deviceNo: '',
  deviceModel: '',
  status: 0,
  deviceId: undefined
})

const tableData = ref()
const totalCount = ref(0)
const batchData = ref([])
const ruleFormRef = ref<FormInstance>()
const deviceRules = reactive<FormRules>({
  deptId: [{ required: true, message: '请选择部门', trigger: 'blur' }],
  deviceNo: [
    { required: true, message: '请输入设备号', trigger: 'blur' },
    { min: 1, max: 30, message: '账号长度1到30', trigger: 'blur' }
  ]
})
const defaultProps = {
  children: 'children',
  label: 'deptName',
  value: 'deptId'
}
onMounted(() => {
  console.log(`the component is now mounted.--`)
  getList()
  getDeptSimpleList()
})

function searchDeviceList() {
  if (!searchFilters.deptId) {
    searchFilters.deptId = undefined
  }
  searchFilters.pageIndex = 1
  getList()
}
function reset() {
  searchFilters.deviceNo = ''
  searchFilters.deviceModel = ''
  searchFilters.deptId = undefined
}
/**获取设备列表 */
const getList = async () => {
  loading.value = true
  await getPurifListApi(searchFilters as SearchType)
    .then((res) => {
      tableData.value = res.data.dataList
      totalCount.value = res.data.totalCount
      loading.value = false
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}
function handleEdit(type, row) {
  console.log(type, row)
  dialogTitle.value = type == 'add' ? '添加设备' : '编辑设备'
  deviceInfoDialogMode.value = type == 'add' ? 1 : 2
  if (type == 'add') {
    deviceInfo.id = undefined
    deviceInfo.deptId = undefined
    deviceInfo.deviceNo = ''
    deviceInfo.deviceModel = ''
    deviceInfo.status = 0
    deviceInfo.deviceId = undefined
  } else {
    extend(deviceInfo, pick(row, 'deviceNo', 'status', 'deviceModel', 'deptId', 'deviceId', 'id'))
  }
  infoDialogShow.value = true
}
function handleDelete(row) {
  extend(deviceInfo, pick(row, 'id'))
  delInfo()
}

const handleSave = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate((valid, fields) => {
    if (valid) {
      console.log('submit!-', deviceInfo)
      if (deviceInfoDialogMode.value === 1) {
        addInfo(formEl)
      } else {
        updateInfo(formEl)
      }
      formEl.resetFields()
    } else {
      console.log('error submit!', fields)
    }
  })
}

const updateInfo = async (formEl) => {
  await updatePurifApi(deviceInfo)
    .then((res) => {
      ElMessage({
        message: '修改成功',
        type: 'success'
      })
      getList()
      resetForm(formEl)
    })
    .catch((err) => {
      console.log(err, '===error!')
    })

  infoDialogShow.value = false
}

const addInfo = async (formEl) => {
  await addPurifApi(deviceInfo)
    .then((res) => {
      // console.log('res', res.data)
      ElMessage({
        message: '新增成功',
        type: 'success'
      })
      resetForm(formEl)
      getList()
    })
    .catch((err) => {
      console.log(err, 'error')
    })
  infoDialogShow.value = false
}
const delInfo = async () => {
  await delPurifApi(deviceInfo)
    .then((res) => {
      // console.log('res', res.data)
      ElMessage({
        message: '删除成功',
        type: 'success'
      })
      getList()
    })
    .catch((err) => {
      console.log(err)
    })
}

const handleSizeChange = (val: number) => {
  console.log(`${val} items per page`)
  searchFilters.pageSize = val
  getList()
}
const handleCurrentChange = (val: number) => {
  console.log(`current page: ${val}`)
  searchFilters.pageIndex = val
  getList()
}
/** 获取部门信息--  */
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
// 重置固定格式 去掉表单验证
const resetForm = (formEl: FormInstance | undefined) => {
  // console.log(formEl, '===formEl')
  if (!formEl) return
  formEl.clearValidate()
  formEl.resetFields()
}
const handleNodeClick = () => {}
// 多选
function handleSelectionChange(val) {
  console.log(val, '多选结果')
  let arr = []
  val.forEach((item) => {
    arr.push(item.id)
  })
  arr = new Set(arr)
  batchData.value = [...arr]
}
const batchdelete = async () => {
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
    console.log(param, '===444')
    await batchdeletepurifyApi(param)
      .then((res) => {
        if (res.code == 0) {
          getList()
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
        <ElButton type="primary" size="" @click="handleEdit('add', deviceInfo)"
          ><i class="iconfont mr-10px icon-jiahao"> </i>新增</ElButton
        >
        <ElButton type="primary" :icon="Delete" @click="batchdelete()">批量删除</ElButton>
      </div>
      <div class="border-1 border-solid border-[var(--table-border-color)]">
        <ElTable
          :data="tableData"
          v-loading="loading"
          rowKey="id"
          height="100%"
          element-loading-text="加载中"
          class="multipleTable"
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
          <!-- <ElTableColumn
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
          </ElTableColumn> -->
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
    </div>
    ><div class="mb-10px mt-15px flex justify-end paginationBox">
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

    <ElDialog v-model="infoDialogShow" width="30em" draggable>
      <template #header>
        <span>{{ dialogTitle }}</span>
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
          <ElInput
            v-model="deviceInfo.deviceNo"
            :readonly="deviceInfoDialogMode == 1 ? false : true"
          />
          <!-- <ElInput v-if="deviceInfoDialogMode == 2" v-model="deviceInfo.deviceNo" readonly /> -->
        </ElFormItem>
        <ElFormItem label="设备型号" prop="deviceModel">
          <ElInput v-model="deviceInfo.deviceModel" />
        </ElFormItem>
        <!-- <ElFormItem label="状态" prop="status">
          <el-radio-group v-model="deviceInfo.status">
            <el-radio :label="0">未分配</el-radio>
            <el-radio :label="2">已分配</el-radio>
            <el-radio :label="1">故障</el-radio>
          </el-radio-group>
        </ElFormItem> -->
      </ElForm>

      <template #footer>
        <span class="dialog-footer text-center">
          <el-button @click="infoDialogShow = false">关闭</el-button>
          <el-button type="primary" @click="handleSave(ruleFormRef)"> 保存 </el-button>
        </span>
      </template>
    </ElDialog>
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
