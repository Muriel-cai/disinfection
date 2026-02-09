<script setup lang="ts">
import { reactive, ref } from 'vue'
import {
  ElForm,
  ElFormItem,
  ElInput,
  ElTable,
  ElIcon,
  ElTableColumn,
  ElButton,
  ElTreeSelect,
  ElPagination,
  ElTag,
  ElDatePicker,
  ElMessage,
  ElMessageBox
} from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import { getDisinfectionLogListApi, exportdatatDisinfApi } from '@/api/disinfection/disinfectionlog'
import { onMounted } from 'vue'
import { formatTimes } from '@/utils'
import { exportExcel } from '@/assets/excel/xlsxUtil'
const searchFilters = reactive({
  vehicleNo: '',
  deptId: undefined,
  deviceNo: '',
  startTime: '',
  endTime: '',
  customNo: '',
  pageIndex: 1,
  pageSize: 20,
  range: []
})
const modeState = reactive(['手动', '命令', '手动', '定时'])
const statusType = reactive(['成功', '缺水', '水泵问题', '水位传感器'])
const deptListDataSearch = reactive([])

const tableDisinfectionLogDataList = ref()
const totalCount = ref(0)
const defaultProps = {
  children: 'children',
  label: 'deptName',
  value: 'deptId'
}
onMounted(() => {
  getDeptSimpleList()
  getDisinfectionLogList()
})
const handleNodeClick = (data: any) => {
  console.log('nodeclick', data)
}

const searchDataList = () => {
  if (searchFilters.range) {
    searchFilters.startTime = searchFilters.range[0]
    searchFilters.endTime = searchFilters.range[1]
  } else {
    searchFilters.startTime = ''
    searchFilters.endTime = ''
  }
  searchFilters.pageIndex = 1
  getDisinfectionLogList()
}
// 重置搜索条件
function reset() {
  searchFilters.vehicleNo = ''
  searchFilters.deptId = undefined
  searchFilters.deviceNo = ''
  searchFilters.range = []
}
const getDeptSimpleList = async () => {
  await getDeptSimpleLisApi()
    .then((res) => {
      deptListDataSearch.push(...res.data)
    })
    .catch((err) => {
      console.log(err)
    })
}

const handleSizeChange = (val: number) => {
  // console.log(`${val} items per page`)
  searchFilters.pageSize = val
  getDisinfectionLogList()
}
const handleCurrentChange = (val: number) => {
  console.log(`current page: ${val}`)
  searchFilters.pageIndex = val
  getDisinfectionLogList()
}

const getDisinfectionLogList = async () => {
  if (!searchFilters.deptId) {
    searchFilters.deptId = undefined
  }
  await getDisinfectionLogListApi(searchFilters)
    .then((res) => {
      tableDisinfectionLogDataList.value = res.data.dataList
      totalCount.value = res.data.totalCount
    })
    .catch((err) => {
      console.log('err', err)
    })
}

const downloadExcle = async () => {
  let tableDataList = []
  const titleArr = [
    '所属机构',
    '自编号',
    '车牌号',
    '设备号',
    '消杀方式',
    '消杀状态',
    '消杀时长',
    '消杀开始时间'
  ] //表头中文名
  const reg = /[\u4E00-\u9FA5A-Za-z]/g
  let total = 0
  await exportdatatDisinfApi(searchFilters)
    .then((res) => {
      // console.log(res.data.dataList, '===red')
      if (res.data.dataList < 0) {
        // ElMessage.warning('')
        return
      }
      total = res.data.totalCount

      ElMessageBox.confirm(`共计 ${total} 条数据`, '提示', {
        confirmButtonText: '确认导出',
        showCancelButton: false,
        type: 'warning'
      })
        .then(() => {
          res.data.dataList.map((item, index) => {
            if (item.status < 4) {
              item.modeText = modeState[item.mode]
              item.statusText = statusType[item.status]
              item.timeLongs =
                item.timeLong > 59
                  ? parseInt(item.timeLong / 60) + '分' + parseInt(item.timeLong % 60) + '秒'
                  : item.timeLong + '秒'

              let list = {
                deptName: item.deptName,
                customNo: item.customNo,
                vehicleNo: item.vehicleNo,
                deviceNo: item.deviceNo,
                timeLongs: item.timeLongs,
                modeText: item.modeText,
                statusText: item.statusText,
                disinfectionTime: item.disinfectionTime
              }
              tableDataList.push(list)
            }
          })
          exportExcel(tableDataList, '消杀记录', titleArr)
        })
        .catch(() => {})

      // })
    })
    .catch((err) => {
      console.log('err', err)
    })
}
</script>

<template>
  <div>
    <!--工具栏-->
    <div class="toolbar bg-[var(--el-color-white)] mb-20px p-16px pt-12px pb-0px">
      <ElForm :inline="true" :model="searchFilters">
        <ElFormItem label="所属机构">
          <ElTreeSelect
            v-model="searchFilters.deptId"
            :data="deptListDataSearch"
            check-strictly
            clearable
            :props="defaultProps"
            @node-click="handleNodeClick"
            :render-after-expand="false"
          />
        </ElFormItem>

        <ElFormItem label="自编号">
          <ElInput v-model="searchFilters.customNo" clearable @keyup.enter="searchDataList" />
        </ElFormItem>
        <ElFormItem label="车牌号">
          <ElInput v-model="searchFilters.vehicleNo" clearable @keyup.enter="searchDataList" />
        </ElFormItem>

        <ElFormItem label="设备号">
          <ElInput v-model="searchFilters.deviceNo" clearable @keyup.enter="searchDataList" />
        </ElFormItem>

        <ElFormItem label="时间">
          <el-date-picker
            v-model="searchFilters.range"
            type="daterange"
            format="YYYY-MM-DD "
            value-format="YYYY-MM-DD HH:mm:ss"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
        </ElFormItem>

        <ElFormItem>
          <ElButton label="查询" perms="sys:menu:view" type="primary" @click="searchDataList"
            ><ElIcon><Search /></ElIcon>查询
          </ElButton>
          <el-button @click="reset">重置</el-button>
          <ElButton label="导出" type="primary" @click="downloadExcle">导出 </ElButton>
        </ElFormItem>
      </ElForm>
    </div>

    <!--表格树内容栏-->
    <div class="bg-[var(--el-color-white)] p-16px pb-50px relative">
      <div class="border-1 border-solid border-[var(--table-border-color)]">
        <ElTable
          style="width: 100%"
          rowKey="id"
          :data="tableDisinfectionLogDataList"
          element-loading-text="加载中"
          class="listTable"
          :header-cell-style="{
            background: 'var(--table-header-bg-color)',
            color: 'var(--el-text-color-primary)'
          }"
          ref="multipleTable"
          v-setTableHei
        >
          <!-- <ElTableColumn
            prop="id"
            label="序号"
            type="index"
            header-align="center"
            align="center"
            width="80"
          /> -->
          <!-- <ElTableColumn
            prop="Id"
            label="记录编码"  
            header-align="center"
            align="center"
            minWidth="120"
            show-overflow-tooltip
          /> -->
          <ElTableColumn
            prop="customNo"
            label="自编号"
            header-align="center"
            align="center"
            minWidth="130"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="vehicleNo"
            label="车牌号"
            header-align="center"
            align="center"
            minWidth="110"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="deptName"
            label="所属机构"
            header-align="center"
            align="center"
            minWidth="150"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="deviceNo"
            label="设备号"
            header-align="center"
            align="center"
            minWidth="150"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="status"
            header-align="center"
            align="center"
            type=""
            width="100"
            label="消杀状态"
          >
            <template #default="statusscope">
              <el-tag :type="statusscope.row.status === 0 ? 'success' : 'danger'" size="small">
                消杀{{ statusscope.row.status === 0 ? '成功' : '失败' }}
              </el-tag>
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="mode"
            header-align="center"
            align="center"
            type=""
            width="80"
            label="方式"
          >
            <template #default="statusscope">
              <ElTag type="info" size="small"> {{ modeState[statusscope.row.mode] }}</ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="disinfectionTime"
            label="消杀时间"
            header-align="center"
            align="center"
            minWidth="150"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="timeLong"
            label="消杀时长"
            header-align="center"
            align="center"
            minWidth="100"
            show-overflow-tooltip
          >
            <template #default="statusscope">
              {{
                statusscope.row.timeLong > 59
                  ? parseInt(statusscope.row.timeLong / 60) +
                    '分' +
                    parseInt(statusscope.row.timeLong % 60) +
                    '秒'
                  : statusscope.row.timeLong + '秒'
              }}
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
</template>

<style lang="less" scoped></style>
