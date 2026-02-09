<script setup lang="ts">
import { reactive, ref, onMounted, nextTick } from 'vue'
import {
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
  ElPopconfirm,
  ElMessageBox
} from 'element-plus'
import { Search, Plus, Delete, Upload } from '@element-plus/icons-vue'
import {
  getDriverListApi,
  delDriverApi,
  resetPasswordApi,
  batchdeleteDriverApi
} from '@/api/basedata/driver'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import { SearchDriverType } from '@/api/basedata/driver/types'
import { extend, pick } from 'lodash'
import DialogEditDriver from './DialogDriver/DialogEditDriver.vue'
import DialogImportInfo from './DialogDriver/DialogImportInfo.vue'
import DialogDriveVehicle from './DialogDriver/DialogDriveVehicle.vue'
import { downloadTemplate } from '@/assets/excel/xlsxUtil'

// import listMixin from '@/hooks/mixin/listMixin'

const searchFilters = reactive({
  deptId: undefined,
  drivername: '',
  phone: '',
  staffNo: '', //员工编号
  pageIndex: 1,
  pageSize: 20
})
const paramData = reactive({
  driverId: undefined,
  driverName: '',
  sex: '',
  deptId: undefined,
  staffNo: '',
  phone: '',
  loginAcct: '',
  loginPwd: '',
  status: 0,
  remark: ''
})
const editType = ref('1') // 1-新增 2-修改
const deptListDataDialog = ref()
const deptListDataSearch = reactive([])
const loading = ref(false)

const tableDataList = ref()
const totalCount = ref(0)
const RefEditDriver = ref(null)
const RefImportInfo = ref(null)
const RefdriveVehicle = ref(null)
const DriveVehicleId = ref()
const DriveDeptId = ref()
const defaultProps = {
  children: 'children',
  label: 'deptName',
  value: 'deptId'
}
const batchData = ref([])
onMounted(() => {
  console.log(`the component is now mounted.`)

  getList()
  getDeptSimpleList()
})

function searchList() {
  searchFilters.pageIndex = 1
  getList()
}
function reset() {
  searchFilters.deptId = undefined
  searchFilters.drivername = ''
  searchFilters.phone = ''
  searchFilters.staffNo = '' //员工编号
}
const getList = async () => {
  loading.value = true
  if (!searchFilters.deptId) {
    searchFilters.deptId = undefined
  }
  await getDriverListApi(searchFilters as SearchDriverType)
    .then((res) => {
      tableDataList.value = res.data.dataList
      totalCount.value = res.data.totalCount
      loading.value = false
    })
    .catch((err) => {
      console.log(err)
    })
}
function handleEdit(type, row) {
  console.log(type, '====hanfd', row)
  editType.value = type
  extend(
    paramData,
    pick(
      row,
      'driverId',
      'driverName',
      'sex',
      'deptId',
      'staffNo',
      'phone',
      'loginAcct',
      'posFlag',
      'loginPwd',
      'remark'
    )
  )
  nextTick(() => {
    RefEditDriver.value.setDialog()
  })
}
const handleDelete = async (driverId) => {
  let data = {
    driverId: driverId
  }
  await delDriverApi(data)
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
const handleNodeClick = () => {}
const downloadExcle = async () => {
  await downloadTemplate('export/driverExcle.xls', '司机信息表格.xls')
}
const importInfo = () => {
  nextTick(() => {
    RefImportInfo.value.setDialog()
  })
}
const associated = (row) => {
  console.log(row, '=-===deptId', row.deptId)
  DriveVehicleId.value = row.driverId
  DriveDeptId.value = row.deptId
  nextTick(() => {
    RefdriveVehicle.value.setDialog()
  })
}
// 多选
function handleSelectionChange(val) {
  console.log(val, '多选结果')
  let arr = []
  val.forEach((item) => {
    arr.push(item.driverId)
  })
  arr = new Set(arr)
  batchData.value = [...arr]
}
const batchdelete = async () => {
  if (batchData.value.length < 1) {
    ElMessage({
      message: '请先选择车辆',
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
      driverList: batchData.value
    }
    await batchdeleteDriverApi(param)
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
            clearable
            :props="defaultProps"
            @node-click="handleNodeClick"
            :render-after-expand="false"
            filterable
          />
        </ElFormItem>
        <ElFormItem label="姓名">
          <ElInput
            v-model="searchFilters.drivername"
            clearable
            style="width: 160px"
            @keyup.enter="getList"
          />
        </ElFormItem>
        <ElFormItem label="手机号">
          <ElInput
            v-model="searchFilters.phone"
            clearable
            style="width: 160px"
            @keyup.enter="getList"
          />
        </ElFormItem>
        <ElFormItem label="员工编号">
          <ElInput
            v-model="searchFilters.staffNo"
            clearable
            style="width: 160px"
            @keyup.enter="getList"
          />
        </ElFormItem>
        <ElFormItem>
          <ElButton label="查询" perms="sys:menu:view" type="primary" @click="searchList"
            ><ElIcon><Search /></ElIcon>查询</ElButton
          >
          <el-button @click="reset">重置</el-button>
        </ElFormItem>
      </ElForm>
    </div>
    <!--表格树内容栏-->
    <div class="bg-[var(--el-color-white)] p-16px pb-50px relative">
      <div class="mb-10px">
        <ElButton type="primary" size="" @click="handleEdit('1', paramData)"
          ><i class="iconfont mr-10px icon-jiahao"> </i>新增
        </ElButton>
        <ElButton type="primary" size="" :icon="Delete" @click="batchdelete">批量删除 </ElButton>
        <ElButton type="primary" size="" @click="downloadExcle()"
          ><i class="iconfont mr-10px icon-download-1-copy"> </i>下载模板
        </ElButton>
        <ElButton type="primary" size="" @click="importInfo()"
          ><i class="iconfont mr-10px icon-daoru1"> </i>导入人员信息
        </ElButton>
      </div>
      <div class="border-1 border-solid border-[var(--table-border-color)]">
        <ElTable
          :data="tableDataList"
          v-loading="loading"
          rowKey="id"
          height="100%"
          element-loading-text="加载中"
          @selection-change="handleSelectionChange"
          class="listTable"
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
            minWidth="200"
            show-overflow-tooltip
            label="所属部门"
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="loginAcct"
            label="登录名称"
            minWidth="160"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="driverName"
            label="用户名"
            minWidth="160"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="phone"
            label="电话号码"
            minWidth="120"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="sex"
            label="性别"
            minWidth="80"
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
              <ElTag :type="scope.row.status === 0 ? 'success' : 'warning'" size="small">{{
                scope.row.status === 0 ? '在职' : '离职'
              }}</ElTag>
            </template>
          </ElTableColumn>

          <ElTableColumn
            fixed="right"
            header-align="center"
            align="center"
            width="200"
            label="操作"
          >
            <template #default="scope">
              <el-button
                type="primary"
                link
                size="small"
                perms="sys:menu:edit"
                @click="handleEdit('2', scope.row)"
                class="editBtn"
              >
                编辑
              </el-button>
              <el-button
                type="primary"
                link
                size="small"
                perms="sys:menu:edit"
                @click="associated(scope.row)"
                class="editBtn"
              >
                关联车辆
              </el-button>
              <el-popconfirm
                width="200"
                size="small"
                title="删除此设备，是否继续？"
                @confirm="handleDelete(scope.row.driverId)"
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
    <DialogEditDriver
      ref="RefEditDriver"
      :paramData="paramData"
      :editType="editType"
      @save="getList"
    />
    <DialogImportInfo ref="RefImportInfo" @save="getList" />
    <DialogDriveVehicle ref="RefdriveVehicle" :driverId="DriveVehicleId" :deptId="DriveDeptId" />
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

:deep(.editBtn) {
  padding-right: 13px !important;
  margin-right: 0;
  border-right: 1px solid var(--table-border-color);
}
</style>
