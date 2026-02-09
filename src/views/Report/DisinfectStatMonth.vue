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
  ElRadioGroup,
  ElRadio,
  ElRadioButton,
  ElMessage,
  ElCard,
  ElSkeleton
} from 'element-plus'
import { Search, Plus } from '@element-plus/icons-vue'
import { getDeptReportApi, getDeptYearApi, getDeptMonthApi, getDeptDayApi } from '@/api/report'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import { getVehicleDeviceListApi1 } from '@/api/disinfection/vehicledevice'
import { formatTime, formatTimes, generateRandomColors } from '@/utils'
import { exportExcel } from '@/assets/excel/xlsxUtil'
import { set, cloneDeep } from 'lodash-es'
import { Echart } from '@/components/Echart'
import * as echarts from 'echarts'
import { EChartsOption } from 'echarts'
import { lineOptions, colorArr } from './echarts-data'
const searchFilters = reactive({
  deptId: undefined,
  type: 3,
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
  // console.log(`the component is now mounted.formatTime`)
  // 设置默认时间
  const end = new Date()
  const start = new Date()
  start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
  searchFilters.endDate = formatTime(end.getTime(), 'yyyy-MM')
  searchFilters.startDate = formatTime(end.getTime() - 3600 * 1000 * 24 * 90, 'yyyy-MM')
  defaultTime.value = [searchFilters.startDate, searchFilters.endDate]
  // console.log(defaultTime.value, '===defaultTime.value')
  // searchFilters.range = [searchFilters.startDate, searchFilters.endDate]
  // console.log(searchFilters, '===searchFilters', defaultTime.value)
  getDeviceMonthList()
  getDeptSimpleList()
  rangeType.value = 'monthrange'
})

function searchDeviceList() {
  rangeNum.value += 1
  searchFilters.startDate = searchFilters.range[0]
  searchFilters.endDate = searchFilters.range[1]
  getDeviceMonthList()
}
function reset() {
  searchFilters.deviceNo = ''
  searchFilters.deptId = undefined
  searchFilters.startTime = ''
  searchFilters.endTime = ''
  searchFilters.range = []
}
const lineOptionsData = reactive<EChartsOption>(lineOptions) as EChartsOption
// 月报
const getDeviceMonthList = async () => {
  loading.value = true
  await getDeptMonthApi(searchFilters)
    .then((res) => {
      tableDeviceDataList.value = res.data.dataList
      loading.value = false
      let Xdata = []
      let dataList = []
      let tempArr = []
      let seriesArr = []
      return new Promise((resolve, reject) => {
        tableDeviceDataList.value.map((item) => {
          item.totalTimes = formatTimes(item.Totaltime)
          if (!Xdata.includes(item.reportDate)) {
            Xdata.push(item.reportDate)
          }
          if (tempArr.indexOf(item.deptId) === -1) {
            dataList.push({
              name: item.deptName,
              deptId: item.deptId,
              data: []
            })
            tempArr.push(item.deptId)
          }
        })
        Xdata.sort((a, b) => (a > b ? 1 : -1))
        // console.log(Xdata, '===Xdata')
        resolve({ Xdata })
      })
        .then(({ Xdata }) => {
          let keyArray = Object.values(Xdata)
          let dataArr = []
          for (let i = 0; i < Xdata.length; i++) {
            dataArr.push(0)
          }
          // console.log(dataArr, '==dataArr')
          dataList.map((item) => {
            // console.log(item, dataArr)
            item.data = cloneDeep(dataArr)
          })
          tableDeviceDataList.value.map((item) => {
            dataList[tempArr.indexOf(item.deptId)].data[Xdata.indexOf(item.reportDate)] =
              item.vehicleCount
            // console.log(
            //   dataList[tempArr.indexOf(item.deptId)],
            //   '-----',
            //   tempArr.indexOf(item.deptId),
            //   item.vehicleCount
            // )
          })
          // console.log(dataList, '===dataList')
        })
        .then(() => {
          // let colorArr = [
          //   '#ffd351',
          //   '#00D39B',
          //   '#f56b6d',
          //   '#c065e7',
          //   '#6a89E2',
          //   '#F584F5',
          //   '#3862d8',
          //   '#765deb',
          //   '#05861C',
          //   '#40c057'
          // ]
          // let arr = []
          // if (dataList.length > 10) {
          //   let randomColor = generateRandomColors(dataList.length - 10)
          //   colorArr = [...colorArr, ...randomColor]
          // }
          // console.log(colorArr, '=-===colorArr', arr)
          dataList.forEach((val, index) => {
            seriesArr.push({
              name: val.name,
              type: 'line',
              symbolSize: 5,
              data: val.data,
              itemStyle: {
                normal: {
                  color: colorArr[index]
                }
              },
              lineStyle: {
                normal: {
                  width: 1,
                  shadowColor: colorArr[index]
                }
              }
            })
          })
          nextTick(() => {
            // console.log(Xdata, '==dataArr', seriesArr)
            set(lineOptionsData, 'grid', [{ top: '18%', left: 40, right: 20, bottom: 40 }])
            set(lineOptionsData, 'legend', [
              {
                top: '10',
                textStyle: {
                  color: '#000',
                  fontSize: 12,
                  fontWeight: 400
                },
                data: dataList.map((val) => {
                  return val.name
                })
              }
            ])
            set(lineOptionsData, 'xAxis', [{ data: Xdata }])
            set(lineOptionsData, 'yAxis', [
              {
                minInterval: 1,
                min: 1
              }
            ])
            Xdata.length > 30
              ? set(lineOptionsData, 'dataZoom', [
                  {
                    show: true,
                    type: 'slider',
                    y: '90%',
                    start: 0,
                    end: 40,
                    xAxisIndex: [0],
                    height: 12 //组件高度
                  },
                  {
                    type: 'inside',
                    start: 20,
                    end: 100,
                    height: 12 //组件高度
                  }
                ])
              : set(lineOptionsData, 'dataZoom', [
                  {
                    show: false
                  }
                ])
            set(lineOptionsData, 'series', seriesArr)
          })
        })
    })
    .catch((err) => {
      console.log(err)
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
  const titleArr = ['所属机构', '消杀时间', '车辆数', '消杀设备数量', '总消杀时长'] //表头中文名
  let excleList = []
  tableDeviceDataList.value.map((item, index) => {
    let list = {
      deptName: item.deptName,
      reportDate: item.reportDate,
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
        <ElFormItem label="月份">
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

        <ElFormItem>
          <ElButton label="查询" perms="sys:menu:view" type="primary" @click="searchDeviceList"
            ><ElIcon><Search /></ElIcon>查询</ElButton
          >
          <!-- <el-button @click="reset">重置</el-button> -->
        </ElFormItem>
      </ElForm>
    </div>
    <ElCard shadow="hover" class="mb-20px">
      <template #header> 消杀清况 </template>
      <ElSkeleton :loading="loading" animated>
        <Echart :options="lineOptionsData" :height="280" />
      </ElSkeleton>
    </ElCard>
    <!--表格树内容栏-->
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
          ref="multipleTable"
          v-setTableHei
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
