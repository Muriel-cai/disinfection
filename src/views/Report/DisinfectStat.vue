<script setup lang="ts">
import { reactive, ref, onMounted, nextTick } from 'vue'
import {
  ElForm,
  ElFormItem,
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElTreeSelect,
  ElIcon,
  ElDatePicker,
  ElCard,
  ElSkeleton,
  ElMessage
} from 'element-plus'
import { Search, Plus } from '@element-plus/icons-vue'
import { getDeptReportApi, getDeptYearApi, getDeptMonthApi, getDeptDayApi } from '@/api/report'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import { getVehicleDeviceListApi1 } from '@/api/disinfection/vehicledevice'
import { formatTime, formatTimes } from '@/utils'
import { set } from 'lodash-es'
import { Echart } from '@/components/Echart'
import * as echarts from 'echarts'
import { EChartsOption } from 'echarts'
import { barOptions } from './echarts-data'
import { exportExcel } from '@/assets/excel/xlsxUtil'
const searchFilters = reactive({
  deptId: undefined,
  type: 1,
  startDate: '2023-05-01',
  endDate: '2023-05-15',
  range: [],
  startYear: '',
  endYear: ''
})
const defaultTime = ref<[Date, Date]>([
  new Date(2023, 1, 1, 0, 0, 0),
  new Date(2023, 2, 1, 23, 59, 59)
])
const tabs = reactive([
  { type: 'success', text: '未分配' },
  { type: 'danger', text: '故障' },
  { type: 'warning', text: '已分配' }
])
const deptListDataDialog = ref()
const deptListDataSearch = reactive([])
const loading = ref(false)
const rangeType = ref()
const rangeNum = ref(0)
const tableDeviceDataList = ref()
const totalCount = ref(0)
const tableVechicleDeviceList = ref()
const defaultProps = {
  children: 'children',
  label: 'deptName',
  value: 'deptId'
}
onMounted(() => {
  console.log(`the component is now mounted.formatTime`)
  // 设置默认时间
  const end = new Date()
  const start = new Date()
  start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
  searchFilters.endDate = formatTime(end.getTime(), 'yyyy-MM-dd')
  searchFilters.startDate = formatTime(end.getTime() - 3600 * 1000 * 24 * 30, 'yyyy-MM-dd')
  defaultTime.value = [searchFilters.startDate, searchFilters.endDate]
  console.log(defaultTime.value, '===defaultTime.value')
  // searchFilters.range = [searchFilters.startDate, searchFilters.endDate]
  // console.log(searchFilters, '===searchFilters', defaultTime.value)
  getDeviceList()
  getDeptSimpleList()
  if (searchFilters.type == 1 || searchFilters.type == 2) {
    rangeType.value = 'daterange'
  } else if (searchFilters.type == 3) {
    rangeType.value = 'monthrange'
  }
})

function searchDeviceList() {
  rangeNum.value += 1
  if (searchFilters.type < 4) {
    searchFilters.startDate = searchFilters.range[0]
    searchFilters.endDate = searchFilters.range[1]
  }
  switch (searchFilters.type) {
    case 1:
      getDeviceList()
      break
    case 2:
      getDeviceDayList()
      break
    case 3:
      getDeviceMonthList()
      break
    case 4:
      searchFilters.endDate = searchFilters.endYear
      searchFilters.startDate = searchFilters.startYear
      getDeviceYearList()
      break
  }
}
function reset() {
  searchFilters.deviceNo = ''
  searchFilters.deptId = undefined
  searchFilters.startTime = ''
  searchFilters.endTime = ''
  searchFilters.range = []
}
//
const barOptionsData = reactive<EChartsOption>(barOptions) as EChartsOption
const getDeviceList = async () => {
  loading.value = true
  await getDeptReportApi(searchFilters)
    .then((res) => {
      tableDeviceDataList.value = res.data.dataList
      loading.value = false
      tableDeviceDataList.value.map((item) => {
        item.totalTimes = formatTimes(item.Totaltime)
      })
      if (res) {
        // console.log(res, '=====5555555')
        nextTick(() => {
          set(barOptionsData, 'xAxis', [
            { minInterval: 10, data: res.data.dataList.map((v) => v.deptName) }
          ])
          set(barOptionsData, 'yAxis', [
            {
              minInterval: 1,
              min: 1
            }
          ])
          set(barOptionsData, 'series', [
            {
              name: '消杀车辆数',
              data: res.data.dataList.map((v) => v.vehicleCount),
              type: 'bar',
              barWidth: '20%',
              itemStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 1, color: 'rgba(82, 180, 249, 0.15)' },
                  { offset: 0, color: 'rgba(82, 180, 249, 0.8)' }
                ])
              }
            }
          ])
        })
      }
    })
    .catch((err) => {
      console.log(err)
    })
}
// 日报
const getDeviceDayList = async () => {
  loading.value = true
  await getDeptDayApi(searchFilters)
    .then((res) => {
      tableDeviceDataList.value = res.data.dataList
      loading.value = false
    })
    .catch((err) => {
      console.log(err)
    })
}
// 月报
const getDeviceMonthList = async () => {
  loading.value = true
  await getDeptMonthApi(searchFilters)
    .then((res) => {
      tableDeviceDataList.value = res.data.dataList
      loading.value = false
    })
    .catch((err) => {
      console.log(err)
    })
}
// 年报
const getDeviceYearList = async () => {
  loading.value = true
  await getDeptYearApi(searchFilters)
    .then((res) => {
      tableDeviceDataList.value = res.data.dataList
      loading.value = false
    })
    .catch((err) => {
      console.log(err)
    })
}
const changeType = () => {
  if (searchFilters.type == 1 || searchFilters.type == 2) {
    rangeType.value = 'daterange'
  } else if (searchFilters.type == 3) {
    rangeType.value = 'monthrange'
  }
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
const getEndYear = (val) => {
  // console.log(searchFilters.startYear, '==searchFilters.startYear', searchFilters.endYear)
  if (!searchFilters.startYear) {
    searchFilters.endYear = ''
    ElMessage.error('请先选择开始时间')
  }
  if (searchFilters.endYear < searchFilters.startYear) {
    searchFilters.endYear = ''
    ElMessage.error('结束时间不能早于开始时间')
  }
}

// 导出
const exportList = () => {
  const titleArr = ['所属机构', '车辆数', '消杀设备数量', '总消杀时长'] //表头中文名
  let excleList = []
  tableDeviceDataList.value.map((item, index) => {
    let list = {
      deptName: item.deptName,
      vehicleCount: item.vehicleCount,
      disinfectCount: item.disinfectCount,
      Totaltime: item.totalTimes
    }
    excleList.push(list)
  })
  exportExcel(excleList, '消杀报表', titleArr, '测试导入--')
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
            filterable
          />
        </ElFormItem>
        <ElFormItem label="时间" v-if="searchFilters.type < 4">
          <el-date-picker
            v-model="searchFilters.range"
            :type="rangeType"
            value-format="YYYY-MM-DD"
            range-separator="至"
            :start-placeholder="rangeNum > 0 ? '开始日期' : searchFilters.startDate"
            :end-placeholder="rangeNum > 0 ? '结束日期' : searchFilters.endDate"
            :default-time="defaultTime"
          />
        </ElFormItem>
        <ElFormItem label="年份" v-else>
          <el-date-picker
            v-model="searchFilters.startYear"
            type="year"
            value-format="YYYY"
            placeholder="开始年份"
          />
          <span style="display: inline-block; margin: 0 10px 0 7px">至</span>
          <el-date-picker
            v-model="searchFilters.endYear"
            type="year"
            value-format="YYYY"
            placeholder="结束年份"
            @change="getEndYear"
          />
        </ElFormItem>
        <!-- <ElFormItem label="">
          <el-radio-group v-model="searchFilters.type" @change="changeType">
            <el-radio-button :label="1"> 综合</el-radio-button>
            <el-radio-button :label="2"> 日</el-radio-button>
            <el-radio-button :label="3"> 月</el-radio-button>
            <el-radio-button :label="4"> 年</el-radio-button>
          </el-radio-group>
        </ElFormItem> -->

        <ElFormItem>
          <ElButton label="查询" perms="sys:menu:view" type="primary" @click="searchDeviceList"
            ><ElIcon><Search /></ElIcon>查询</ElButton
          >
        </ElFormItem>
      </ElForm>
    </div>
    <!--表格树内容栏-->
    <ElCard shadow="hover" class="mb-20px">
      <template #header> 消杀清况 </template>
      <ElSkeleton :loading="loading" animated>
        <Echart :options="barOptionsData" :height="220" />
      </ElSkeleton>
    </ElCard>
    <div class="bg-[var(--el-color-white)] p-16px">
      <div class="pb-10px">
        <el-button type="primary" @click="exportList">导出</el-button>
      </div>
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
        >
          <ElTableColumn
            prop="id"
            label="序号"
            type="index"
            header-align="center"
            align="center"
            width="80"
          />
          <ElTableColumn
            prop="deptName"
            label="所属机构"
            minWidth="160"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            v-if="searchFilters.type > 1"
            prop="reportDate"
            label="消杀时间"
            minWidth="160"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="vehicleCount"
            label="车辆数"
            minWidth="160"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="disinfectCount"
            label="消杀设备数量"
            minWidth="120"
            show-overflow-tooltip
            header-align="center"
            align="center"
          />
          <ElTableColumn
            prop="totalTimes"
            minWidth="120"
            show-overflow-tooltip
            label="总消杀时长"
            header-align="center"
            align="center"
          />
        </ElTable>
      </div>
    </div>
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
