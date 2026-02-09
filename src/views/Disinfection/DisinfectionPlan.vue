<script setup lang="ts">
import { reactive, ref, nextTick, onMounted } from 'vue'
import {
  ElForm,
  ElFormItem,
  ElInput,
  ElTable,
  ElTableColumn,
  ElButton,
  FormRules,
  FormInstance,
  ElMessage,
  ElTreeSelect,
  ElPagination,
  ElIcon
} from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import {
  getDisinfectionPlanListApi,
  delDisinfectionPlanApi,
  updateStatusPlanApi
} from '@/api/disinfection/disinfectionPlan'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import DialogPlan from './Dialog/DialogPlan.vue'
import DialogPlanSync from './Dialog/DialogPlanSync.vue'
// import BButton from './Components/test.vue'
const searchFilters = reactive({
  deptId: undefined,
  planName: '',
  pageIndex: 1,
  pageSize: 20
})
const ruleFormRef = ref<FormInstance>()
const totalCount = ref(0)
const disinfectionPlanInfo = reactive({
  planId: 0,
  planName: '',
  status: 0,
  planInfo: '',
  deptId: undefined
})

const paramData = reactive({})
const planId = ref()
const planName = ref()
const deptListDataSearch = reactive([])
const planDialogShow = ref(false)
const planDialogMode = ref()
const planList = ref([] as any[])

const deptListDataDialog = ref()
const defaultProps = {
  children: 'children',
  label: 'deptName',
  value: 'deptId'
}
const dialogEditVisible = ref(false)

onMounted(() => {
  console.log(`the component is now mounted.`)
  searchFilters.pageIndex = 1
  getPlanList()
  getDeptSimpleList()
})

// 获取计划列表
const getPlanList = async () => {
  if (!searchFilters.deptId) {
    searchFilters.deptId = undefined
  }
  await getDisinfectionPlanListApi(searchFilters)
    .then((res) => {
      totalCount.value = res.data.totalCount
      planList.value = res.data.dataList
    })
    .catch((err) => {
      console.log('err', err)
    })
}
const handleNodeClick = (data: any) => {
  console.log('nodeclick', data)
}
/**打开计划弹框 */
const PlanDialog = ref(null)
function handleEdit(type, row) {
  // console.log(type, row, PlanDialog)
  planDialogMode.value = type
  Object.assign(paramData, row)
  // paramData.push(row)
  // console.log(paramData, '===paramData')
  nextTick(() => {
    PlanDialog.value.getdisnListData()
  })
}
/**删除 */
const handleDelete = async (row) => {
  console.log(row.planId)
  await delDisinfectionPlanApi({ planId: row.planId })
    .then((res) => {
      ElMessage({
        message: '删除成功',
        type: 'success'
      })
      getPlanList()
    })
    .catch((err) => {})
}
/**同步 */
const planSyncDialog = ref(null)
function handleSync(row) {
  planId.value = row.planId
  planName.value = row.planName
  console.log(row, '同步----', planId.value)
  nextTick(() => {
    planSyncDialog.value.open()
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
function reset() {
  searchFilters.planName = ''
  searchFilters.deptId = undefined
}
const handleSizeChange = (val: number) => {
  searchFilters.pageSize = val
  getPlanList()
}
const handleCurrentChange = (val: number) => {
  searchFilters.pageIndex = val
  getPlanList()
}
const setSync = () => {}
const testAdd = (value) => {
  console.log(value)
}
</script>

<template>
  <div>
    <!--工具栏-->
    <div class="toolbar bg-[var(--el-color-white)] mb-20px p-16px pt-12px pb-0px">
      <ElForm :inline="true">
        <ElFormItem label="所属机构">
          <ElTreeSelect
            v-model="searchFilters.deptId"
            :data="deptListDataSearch"
            check-strictly
            clearable
            :props="defaultProps"
            :render-after-expand="false"
          />
        </ElFormItem>
        <ElFormItem label="计划名称">
          <ElInput v-model="searchFilters.planName" clearable @keyup.enter="getPlanList" />
        </ElFormItem>

        <ElFormItem>
          <ElButton label="查询" perms="sys:menu:view" type="primary" @click="getPlanList">
            <ElIcon><Search /></ElIcon>查询
          </ElButton>
          <el-button @click="reset">重置</el-button>
          <!-- <BButton :num="2" @add="testAdd" />  -->
        </ElFormItem>
      </ElForm>
    </div>
    <!--表格树内容栏-->
    <div class="bg-[var(--el-color-white)] p-16px">
      <div class="mb-10px">
        <ElButton type="primary" size="" @click="handleEdit(1)"
          ><i class="iconfont mr-10px icon-jiahao"> </i>新增
        </ElButton>
      </div>
      <div class="border-1 border-solid border-[var(--table-border-color)]">
        <ElTable
          :data="planList"
          style="width: 100%"
          rowKey="id"
          element-loading-text="加载中"
          class="listTable"
          :header-cell-style="{
            background: 'var(--table-header-bg-color)',
            color: 'var(--el-text-color-primary)'
          }"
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
            prop="deptName"
            label="所属机构"
            header-align="center"
            align="center"
            minWidth="150"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="planName"
            header-align="center"
            align="center"
            type=""
            width="150"
            label="计划名称"
          />
          <!-- <ElTableColumn
            prop="status"
            label="是否启用"
            header-align="center"
            align="center"
            minWidth="150"
            show-overflow-tooltip
          >
            <template #default="scope">
              <ElTag v-if="scope.row.type === 0" type="success" size="small">正常</ElTag>
            </template>
          </ElTableColumn> -->
          <ElTableColumn
            prop="createBy"
            label="创建者"
            header-align="center"
            align="center"
            minWidth="150"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="createTime"
            label="创建时间"
            header-align="center"
            align="center"
            minWidth="150"
            show-overflow-tooltip
          />
          <ElTableColumn
            fixed="right"
            header-align="center"
            align="center"
            width="185"
            label="操作"
          >
            <template #default="scope">
              <ElButton
                link
                label="同步"
                size="small"
                perms="sys:menu:delete"
                type="primary"
                @click="handleSync(scope.row)"
                >同步
              </ElButton>
              <ElButton
                link
                size="small"
                label="编辑"
                type="primary"
                perms="sys:menu:edit"
                @click="handleEdit('2', scope.row)"
                >编辑
              </ElButton>
              <ElButton
                link
                label="删除"
                size="small"
                perms="sys:menu:delete"
                type="primary"
                @click="handleDelete(scope.row)"
                >删除
              </ElButton>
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
    <!--编辑新增计划弹框-->
    <DialogPlan
      ref="PlanDialog"
      :paramData="paramData"
      :planDialogMode="planDialogMode"
      @save="getPlanList"
    />
    <!--同步-->
    <DialogPlanSync ref="planSyncDialog" :planId="planId" :planName="planName" @save="setSync" />
  </div>
</template>

<style lang="less" scoped>
el-col {
  width: 90%;
}

.planList {
  position: relative;
  display: grid;
  grid-template-columns: repeat(7, auto);
}

.planItem {
  border-right: 1px solid var(--el-border-color);

  &:last-child {
    border-right: none;
  }

  &-title {
    line-height: 40px;
    color: #000000;
  }

  &-main {
    border-bottom: 1px solid var(--el-border-color);

    &:last-child {
      border-bottom: none;
    }

    &-box {
      cursor: pointer;
      border-radius: 6px;

      &-con {
        flex: 1;

        &:after {
          display: block;
          padding-bottom: 100%;
          content: '';
        }
      }
    }
  }
}

.bg-success {
  background: rgba(83, 195, 27, 0.1);

  &:hover {
    background: rgba(83, 195, 27, 0.3);
  }
}

.bg-info {
  background: rgba(0, 0, 0, 0.045);

  &:hover {
    background: rgba(0, 0, 0, 0.45);
  }
}

.bg-blue {
  background: #1890ff;
}

.bg-grey {
  background: #fafafa;
}

.timeLongBox {
  display: flex;
  width: 100%;

  .timeLongS {
    :deep(.el-slider__input) {
      width: 80px;
    }
  }

  .TimeMin {
    display: inline-block;
    width: 34px;
    margin-left: 10px;
    line-height: 24px;
  }
}
</style>
