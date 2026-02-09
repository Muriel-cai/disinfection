<script setup lang="ts">
import { reactive, onMounted, PropType, ref, defineExpose, shallowRef, nextTick } from 'vue'
import {
  ElTable,
  ElTableColumn,
  ElPagination,
  ElForm,
  ElFormItem,
  FormRules,
  ElTreeSelect,
  ElPopconfirm,
  ElSelect,
  ElOption,
  ElButton,
  ElDialog,
  ElMessage,
  FormInstance
} from 'element-plus'

import { propTypes } from '@/utils/propTypes'
import {
  vehiclelistApi,
  driverVehicleAddApi,
  driverVehicleUpdataApi,
  drivervehicleDeleteApi
} from '@/api/basedata/driver'
import { DriverType } from '@/api/basedata/driver/types'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import { extend, pick } from 'lodash'
import { validPassword, validphone } from '@/utils/validate'
import { popconfirmEmits } from 'element-plus'
import { getVehicleListApi } from '@/api/basedata/vehicle'
const editDialogShow = ref(false)
const bindDialogShow = ref(false)
const loading = ref(false)
const tableDataList = ref()
const totalCount = ref(0)
const ruleFormRef = ref<FormInstance>()
const bindType = ref(1)
const vehicleSelect = ref()
const multiple = ref(true)
const choiceVRef = ref()
const vehicleList = ref()
const vehicleEditData = reactive({
  id: undefined,
  vehicleId: undefined,
  driverId: undefined
})
const props = defineProps({
  paramData: {
    type: Object as PropType<any>,
    default: () => {}
  },
  driverId: {
    type: String,
    default: () => undefined
  },
  deptId: {
    type: String,
    default: () => undefined
  }
})
const searchFilters = reactive({
  deptId: undefined
})

const emit = defineEmits(['save'])
onMounted(() => {})
const setDialog = async () => {
  editDialogShow.value = true
  getList()
  getVehicleList()
}
/**获取司机车辆列表 */
const getList = async () => {
  loading.value = true
  let data = {
    driverId: props.driverId
  }
  await vehiclelistApi(data)
    .then((res) => {
      tableDataList.value = res.data
      totalCount.value = res.data.totalCount
      loading.value = false
    })
    .catch((err) => {
      console.log(err)
    })
}

const handleEdit = async (type, data) => {
  bindType.value = type
  if (type == 2) {
    vehicleSelect.value = data.vehicleId
    vehicleEditData.driverId = data.driverId
    vehicleEditData.id = data.id
    multiple.value = false
  } else {
    console.log('新增----')
    nextTick(() => {
      vehicleSelect.value = []
      multiple.value = true
    })

    // choiceVRef.value.value = undefined
    // vehicleEditData.driverId = undefined
    // vehicleEditData.id = undefined
  }
  console.log(vehicleSelect.value, '=== vehicleSelect.value', choiceVRef.value)
  bindDialogShow.value = true
}
// 分类变化
const deviceChange = (value) => {
  console.log(value, '====分类变化')
  // this.filters.channel_id = value
}
// 获取部门车辆
const getVehicleList = async () => {
  loading.value = true
  let param = {
    deptId: props.deptId,
    pageIndex: 1,
    pageSize: 2000
  }
  await getVehicleListApi(param)
    .then((res) => {
      res.data.dataList.forEach((item) => {
        item.valueInfo = item.customNo + '--' + item.vehicleNo
      })
      vehicleList.value = res.data.dataList
    })
    .catch((err) => {
      console.log(err)
    })
}
const handleSaveDevice = () => {
  if (!vehicleSelect.value) {
    ElMessage({
      message: '请先选择关联车辆',
      type: 'error'
    })
    return
  }
  let vehicleInfo = []
  if (bindType.value == 1) {
    vehicleSelect.value.forEach((item) => {
      let vehicleItem = {}
      vehicleItem.driverId = props.driverId
      vehicleItem.vehicleId = item
      vehicleInfo.push(vehicleItem)
    })
  } else {
    vehicleEditData.vehicleId = vehicleSelect.value
  }
  ;(bindType.value == 1
    ? driverVehicleAddApi(vehicleInfo)
    : driverVehicleUpdataApi(vehicleEditData)
  )
    .then((res) => {
      ElMessage({
        message: props.editType == '1' ? '新增成功' : '修改成功',
        type: 'success'
      })
      bindDialogShow.value = false
      getList()
    })
    .catch((err) => {
      console.log(err)
    })
}
const handleDelete = async (row) => {
  let prams = {}
  extend(prams, pick(row, 'id', 'driverId', 'vehicleId'))
  await drivervehicleDeleteApi(prams)
    .then((res) => {
      ElMessage('删除成功')
      getList()
    })
    .catch((err) => {
      console.log(err)
    })
}
defineExpose({ setDialog })
</script>
<template>
  <!--消杀记录-->
  <el-dialog v-model="editDialogShow" width="70em" draggable>
    <template #header>
      <span>司机关联车辆信息</span>
    </template>

    <div class="mb-10px">
      <el-button type="primary" size="" @click="handleEdit(1)"
        ><i class="iconfont mr-10px icon-jiahao"> </i>新增
      </el-button>
    </div>
    <div class="border-1 border-solid border-[var(--table-border-color)]">
      <el-table
        :data="tableDataList"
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
        <el-table-column
          prop="id"
          label="序号"
          type="index"
          header-align="center"
          align="center"
          width="80"
        />
        <el-table-column
          prop="driverName"
          label="姓名"
          minWidth="160"
          show-overflow-tooltip
          header-align="center"
          align="center"
        />
        <el-table-column
          prop="vehicleId"
          header-align="center"
          align="center"
          label="车辆编码"
          minWidth="100"
          show-overflow-tooltip
        />
        <el-table-column
          prop="customNo"
          header-align="center"
          align="center"
          sortable
          label="自编号"
          minWidth="150"
          show-overflow-tooltip
        />
        <el-table-column
          prop="vehicleNo"
          header-align="center"
          align="center"
          sortable
          label="车牌号"
          minWidth="130"
          show-overflow-tooltip
        />
        <el-table-column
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
              @click="handleEdit(2, scope.row)"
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
                <el-button type="primary" link size="small" @click.stop="" perms="sys:menu:delete"
                  >删除
                </el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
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
    <template #footer>
      <span class="dialog-footer text-center">
        <el-button @click="editDialogShow = false">关闭</el-button>
        <!-- <el-button type="primary" @click="handleSaveInfo(ruleFormRef)"> 保存 </el-button> -->
      </span>
    </template>
  </el-dialog>
  <el-dialog v-model="bindDialogShow" width="30em" draggable>
    <template #header>
      <span> {{ bindType == 1 ? '新增' : '修改' }}关联车辆</span>
    </template>
    <div class="minH-300">
      <el-select
        v-model="vehicleSelect"
        ref="choiceVRef"
        filterable
        :key="multiple == 1 ? 'add' : 'edit'"
        :multiple="multiple"
        @change="$forceUpdate()"
        placeholder="请选择"
        style="width: 100%"
      >
        <el-option
          v-for="item in vehicleList"
          :key="item.vehicleId"
          :label="item.valueInfo"
          :value="item.vehicleId"
        />
      </el-select>
    </div>

    <template #footer>
      <span class="dialog-footer text-center">
        <el-button @click="bindDialogShow = false">关闭</el-button>
        <el-button type="primary" @click="handleSaveDevice"> 保存 </el-button>
      </span>
    </template>
  </el-dialog>
</template>
<style scoped lang="less">
.minH-300 {
  min-height: 300px;
}
</style>
