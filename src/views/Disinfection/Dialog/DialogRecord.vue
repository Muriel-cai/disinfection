<script setup lang="ts">
import { ElTable, ElTableColumn, ElButton, ElPagination, ElTag, ElDialog } from 'element-plus'
import { reactive, onMounted, PropType, ref, defineExpose } from 'vue'
import { propTypes } from '@/utils/propTypes'
import { getDisinfectionLogListApi } from '@/api/disinfection/disinfectionlog'
const tableDisinfectionLogDataList = ref()
const totalCount = ref(0)
const dialogRecordShow = ref(false)
const searchFilters = reactive({
  pageIndex: 1,
  pageSize: 50
})
const modeState = reactive(['命令', '手动', '定时', '命令'])
const props = defineProps({
  paramData: {
    type: Object as PropType<any>,
    default: () => {}
  }
})

onMounted(() => {
  //   getdisnList()
})
/**
 * 消杀记录
 */
//
const getdisnListData = async () => {
  dialogRecordShow.value = true
  Object.assign(searchFilters, props.paramData)
  await getDisinfectionLogListApi(searchFilters)
    .then((res) => {
      if (res.code === 0) {
        tableDisinfectionLogDataList.value = res.data.dataList
        totalCount.value = res.data.totalCount
      }
    })
    .catch((err) => {
      console.log('err', err)
    })
}
defineExpose({ getdisnListData })
const handleSizeChange = (val: number) => {
  console.log(val)
  searchFilters.pageSize = val
  getdisnListData()
}
const handleCurrentChange = (val: number) => {
  searchFilters.pageIndex = val
  getdisnListData()
}
</script>
<template>
  <!--表格树内容栏-->
  <!--消杀记录-->
  <ElDialog v-model="dialogRecordShow" width="1100" top="10vh" draggable>
    <template #header>
      <span>车辆消杀记录</span>
    </template>
    <div class="bg-[var(--el-color-white)] p-16px">
      <div class="border-1 border-solid border-[var(--table-border-color)]">
        <ElTable
          style="width: 100%"
          rowKey="id"
          :data="tableDisinfectionLogDataList"
          element-loading-text="正在加载"
          class="listTable"
          :header-cell-style="{
            background: 'var(--table-header-bg-color)',
            color: 'var(--el-text-color-primary)'
          }"
        >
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
              <el-tag :type="statusscope.row.status === 0 ? 'success' : 'danger'" size="small"
                >消杀{{ statusscope.row.status === 0 ? '成功' : '失败' }}</el-tag
              >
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
              <ElTag type="info" size="small"> {{ modeState[statusscope.row.mode + 1] }}</ElTag>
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
                statusscope.row.timeLong
                  ? Math.ceil(statusscope.row.timeLong / 60) +
                    '分' +
                    Math.floor(statusscope.row.timeLong / 60) +
                    '秒'
                  : '0秒'
              }}
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
      <div class="mb-10px mt-15px flex justify-end">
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
  </ElDialog>
</template>
