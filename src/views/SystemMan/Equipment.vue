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
  ElTooltip,
  ElMessage,
  ElMessageBox,
  FormRules
} from 'element-plus'
import { Search, Plus, Edit, Check, Close } from '@element-plus/icons-vue'
import { getStatusListApi, setPlanApi, upGradeApi } from '@/api/basedata/device'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import { SearchDeviceType } from '@/api/basedata/device/types'
import { extend, pick } from 'lodash'
import DialogEquipInfo from './Dialog/DialogEquipInfo.vue'
// import DialogEqipPlan from './Dialog/DialogEqipPlan.vue'
const searchFilters = reactive({
  deptId: undefined,
  deviceNo: '',
  deviceModel: '',
  pageIndex: 1,
  pageSize: 20
})
const deviceNo = ref()
const deptListDataDialog = ref()
const deptListDataSearch = reactive([])
const loading = ref(false)
const tableDeviceDataList = ref()
const totalCount = ref(0)

const defaultProps = {
  children: 'children',
  label: 'deptName',
  value: 'deptId'
}
onMounted(() => {
  console.log(`the component is now mounted.--`)
  getDeviceList()
  getDeptSimpleList()
})

function searchDeviceList() {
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
  if (!searchFilters.deptId) {
    searchFilters.deptId = undefined
  }
  await getStatusListApi(searchFilters as SearchDeviceType)
    .then((res) => {
      tableDeviceDataList.value = res.data.dataList
      totalCount.value = res.data.totalCount
      loading.value = false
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
const paramData = reactive({
  vehicleNo: '',
  deptId: '',
  deviceNo: ''
})
const RefEquipInfo = ref(null)
const handleNodeClick = () => {}
/**
 * 获取详情
 */
const getEquipInfo = (deviceNo) => {
  // console.log(deviceNo, '===详情')
  paramData.deviceNo = deviceNo
  nextTick(() => {
    console.log(RefEquipInfo.value, '==RefEquipInfo.value')
    RefEquipInfo.value.setDialog()
  })
}
/**测试地图 */
const RefTest = ref(null)
const getTest = (deviceNo) => {
  // console.log(deviceNo, '===详情')
  paramData.deviceNo = deviceNo
  nextTick(() => {
    RefTest.value.open()
  })
}

/**
 * 设置围栏
 */
const setFence = (row) => {
  console.log(row)
}
/**设备升级 */
const upgrade = (deviceNo) => {
  ElMessageBox.confirm('确认升级该设备么', '确认提醒', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async () => {
      loading.value = true
      await upGradeApi({ deviceNo: deviceNo })
        .then((res) => {
          if (res.code == 1002 || res.code == 0) {
            ElMessage({
              message: '升级成功',
              type: 'success'
            })
          } else {
            ElMessage({
              message: '升级失败',
              type: 'error'
            })
          }

          getDeviceList()
          loading.value = false
        })
        .catch((err) => {})
    })
    .catch((err) => {
      ElMessage({
        message: '已取消升级',
        type: 'info'
      })
    })
}

/**打开计划弹框 */
const PlanDialog = ref(null)
/**
 * 获取消杀计划
 */
const getEquipPlan = (id) => {
  // Object.assign(paramData, row)
  deviceNo.value = id
  console.log(id, '===获取消杀计划', deviceNo)
  nextTick(() => {
    PlanDialog.value.getdisnListData() // 打开弹框
  })
}

/** */
const getPlanList = () => {
  console.log('===save')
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
      <!-- <div class="mb-10px">
        <ElButton type="primary" size="" @click="handleEdit('add', '')"
          ><i class="iconfont mr-10px icon-jiahao"> </i>新增</ElButton
        >
      </div> -->
      <div class="border-1 border-solid border-[var(--table-border-color)]">
        <ElTable
          :data="tableDeviceDataList"
          v-loading="loading"
          rowKey="id"
          height="100%"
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
          <ElTableColumn prop="online" align="center" type="" width="85" label="设备状态">
            <template #default="scope">
              <ElTag
                :type="scope.row.deviceStatus.online === true ? 'success' : 'warning'"
                size="small"
                >{{ scope.row.deviceStatus.online === true ? '在线' : '离线' }}</ElTag
              >
              <!-- <ElTag v-else size="small" type="info">--</ElTag> -->
            </template>
          </ElTableColumn>
          <ElTableColumn prop="version" align="center" type="" width="150" label="设备版本号">
            <template #default="scope">
              {{
                scope.row.deviceStatus.version ? scope.row.deviceStatus.version.split('_')[1] : '--'
              }}
              <el-tooltip content="升级" placement="top">
                <i
                  v-if="scope.row.deviceStatus.version"
                  class="iconfont icon-banbenshengji upgrade"
                  @click="upgrade(scope.row.deviceNo)"
                ></i>
              </el-tooltip>
            </template>
          </ElTableColumn>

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
                @click="getEquipInfo(scope.row.deviceNo)"
                class="editBtn"
              >
                详情
              </el-button>
              <!-- <el-button
                type="primary"
                link
                perms="sys:menu:edit"
                size="small"
                @click="getEquipPlan(scope.row.deviceNo)"
                class="editBtn"
              >
                消杀计划
              </el-button> -->
              <!-- <el-button
                type="primary"
                link
                perms="sys:menu:edit"
                size="small"
                @click="getTest(scope.row.deviceNo)"
                class="editBtn"
              >
              </el-button> -->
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
  </div>
  <DialogEquipInfo ref="RefEquipInfo" :paramData="paramData" deviceNo="deviceNo" />
  <!--编辑新增计划弹框-->
  <!--
    <DialogEqipPlan ref="PlanDialog" :deviceNo="deviceNo" planDialogMode="2" @save="getPlanList" />
    <DialogTest ref="RefTest" :paramData="paramData" deviceNo="deviceNo" /> 
  -->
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

.upgrade {
  color: var(--el-color-primary);
  cursor: pointer;
}
</style>
