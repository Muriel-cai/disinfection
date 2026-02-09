<script setup lang="ts">
import { reactive, ref, nextTick, computed, onMounted } from 'vue'
import {
  ElForm,
  ElFormItem,
  ElInput,
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElDialog,
  ElTreeSelect,
  ElPagination,
  ElSelect,
  ElOption,
  ElIcon,
  ElPopconfirm,
  FormInstance,
  FormRules,
  ElMessage
} from 'element-plus'
import type { TableColumnCtx } from 'element-plus'
import { extend, pick } from 'lodash'
import { Search, Plus } from '@element-plus/icons-vue'

import {
  getPurifListApi,
  bindPurifListApi,
  unbindPurifListApi,
  updatePurifListApi,
  getPurifSimplelist
} from '@/api/disinfection/purification'
import { SearchDeviceType, DeviceType } from '@/api/basedata/device/types'
import { getVehicleSimpleListApi } from '@/api/basedata/vehicle'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import DialogPurif from './Dialog/DialogPurif.vue'
import { func, number } from 'vue-types'
import { checkArray } from '@/utils'
const searchFilters = reactive({
  vehicleNo: '',
  deptId: undefined,
  deviceNo: '',
  customNo: '',
  pageIndex: 1,
  pageSize: 20
})

const vehicleDeviceInfo = reactive({
  vehicleId: undefined,
  vehicleNo: '',
  deptId: 0,
  deviceNo: '',
  id: number,
  deviceId: undefined
})

interface SpanMethodProps {
  row: customNo
  column: TableColumnCtx<customNo>
  rowIndex: number
  columnIndex: number
}
let batchData = reactive([])
const disinfectionDialogType = ref(1)
const totalCount = ref(0)
const disinfectionNum = ref(0)
const deviceNo = ref()
const tableVechicleDeviceList = ref()

const vehicleDeviceDialogShow = ref(false)
const vehicleDeviceDialogMode = ref(1) // 1-新增 2-修改
const deptListDataDialog = ref()
const deptListDataSearch = reactive([])

const defaultProps = {
  children: 'children',
  label: 'deptName',
  value: 'deptId'
}
const vehicleList = ref()

const initDeptId = ref(0)
const deviceDataList = ref([])
const ruleFormRef = ref<FormInstance>()
const userRules = reactive<FormRules>({
  deptId: [{ required: true, message: '请选择部门', trigger: 'change' }],
  vehicleId: [{ required: true, message: '请输入车牌号', trigger: 'blur' }]
  // deviceNo: [
  //   { required: true, message: '请输入设备号', trigger: 'blur' },
  //   { min: 1, max: 30, message: '设备号长度3到30', trigger: 'blur' }
  // ]
})
const AQIArr = [0, 50, 100, 150, 200, 300, 500]
const AQITap = ['优', '良', '轻度污染', '中度污染', '重度污染', '严重污染']
const AQIlevel = computed(() => {
  return function (num) {
    const number = checkArray(AQIArr, num)
    return `level(@type：${number})`
  }
})
onMounted(() => {
  // console.log(`the component is now mounted.`)
  getlist1()
  // getVechicleDevicelist()
  getDeptSimpleList()
})
/**重置*/
function reset() {
  searchFilters.vehicleNo = ''
  searchFilters.deptId = undefined
  searchFilters.deviceNo = ''
}
const getList = () => {
  searchFilters.pageIndex = 1
  getlist1()
}
/**获取列表信息*/
const getlist1 = async () => {
  if (!searchFilters.deptId) {
    searchFilters.deptId = undefined
  }
  await getPurifListApi(searchFilters)
    .then((res) => {
      totalCount.value = res.data.totalCount
      let data = []
      let result = [...res.data.dataList].map((item) => {
        //挑出父元素中你需要的属性，组成同一个新的对象，这里我去掉了dinnerStatistic
        let one = {
          customNo: item.customNo,
          deptId: item.deptId,
          deptName: item.deptName,
          vehicleNo: item.vehicleNo,
          vehicleId: item.vehicleId
        }
        //遍历每个子元素
        item.deviceList.map((info) => {
          //这里用到了对象合并的方法：Object.assign(target, ...sources);
          //让子元素与父元素合并成一个新对象
          let entire = Object.assign({}, one, info)
          //将新对象加进data中
          data.push(entire)
        })
      })
      tableVechicleDeviceList.value = data
      getSpanArr(data)
    })
    .catch((err) => {
      console.log(err)
    })
}
// 获取根据机构筛选设备数据
const getDeviceList = async (deptId: number) => {
  let params = {
    deptId: deptId
  }
  await getPurifSimplelist(params)
    .then((res) => {
      deviceDataList.value = res.data
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}
//获取车牌号数据
const getVechicleSimpleList = async (deptId: number) => {
  let param = {
    deptId: deptId
  }
  await getVehicleSimpleListApi(param)
    .then((res) => {
      vehicleList.value = res.data
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}

const handleNodeClick = (data: any) => {
  // console.log('nodeclick', data)
  getVechicleSimpleList(data.deptId)
  getDeviceList(data.deptId)
}

const handleChangeClick = (data: any) => {
  console.log('blur', data)
}

function handleAdd() {
  // console.log('add', vehicleDeviceInfo)
  vehicleDeviceDialogMode.value = 1
  vehicleDeviceInfo.deptId = undefined
  vehicleDeviceInfo.deviceNo = ''
  vehicleDeviceInfo.vehicleId = undefined
  vehicleDeviceInfo.deviceId = undefined
  vehicleDeviceInfo.id = 0
  getVechicleSimpleList(vehicleDeviceInfo.deptId)
  getDeviceList(vehicleDeviceInfo.deptId)
  vehicleDeviceDialogShow.value = true
}

function handleEdit(row) {
  extend(
    vehicleDeviceInfo,
    pick(row, 'deptId', 'deviceNo', 'vehicleNo', 'vehicleId', 'deviceId', 'ID')
  )
  vehicleDeviceInfo.id = vehicleDeviceInfo.ID

  // console.log(vehicleDeviceInfo, '===vehicleDeviceInfo')
  vehicleDeviceDialogMode.value = 2
  getVechicleSimpleList(row.deptId)
  getDeviceList(row.deptId)
  vehicleDeviceDialogShow.value = true
}

const handleDelete = async (row) => {
  let param = {
    id: row.ID
  }
  await unbindPurifListApi(param)
    .then((res) => {
      if (res.code === 0) {
        ElMessage.success('解绑成功')
        getlist1()
      }
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}
/**保存-- */
const saveVehicleDeviceInfo = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate((valid, fields) => {
    if (valid) {
      // console.log('submit!')
      if (vehicleDeviceDialogMode.value === 1) {
        disinfectionDeviceBind()
      } else {
        disinfectionDeviceUpdate()
      }
    } else {
      console.log('error submit!', fields)
    }
  })
  formEl.resetFields()
}

function deviceChange(val) {
  let obj = deviceDataList.value.find(function (i) {
    return i.ID === val
  })
  // console.log(obj, '=== 选择设备信息-----')
  vehicleDeviceInfo.deviceId = obj.ID
}
/**绑定*/
const disinfectionDeviceBind = async () => {
  let param = {}
  extend(param, pick(vehicleDeviceInfo, 'vehicleId', 'deviceNo', 'deviceId'))
  await bindPurifListApi(param)
    .then((res) => {
      // console.log(res)
      if (res.code === 0) {
        ElMessage.success('保存成功')
        vehicleDeviceDialogShow.value = false
        getlist1()
      }
    })
    .catch((err) => {})
}

const disinfectionDeviceUpdate = async () => {
  let param = {
    id: vehicleDeviceInfo.ID
  }
  extend(param, pick(vehicleDeviceInfo, 'ID', 'deviceId', 'vehicleId'))
  // console.log(param, '===vehicleDeviceInfo', vehicleDeviceInfo)
  await updatePurifListApi(param)
    .then((res) => {
      console.log(res)
      if (res.code === 0) {
        ElMessage.success('修改成功')
        vehicleDeviceDialogShow.value = false
        getlist1()
      }
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}

function repair(i) {
  if (i >= 0 && i <= 9) {
    return '0' + i
  } else {
    return i
  }
}

const getDeptSimpleList = async () => {
  await getDeptSimpleLisApi()
    .then((res) => {
      deptListDataSearch.push(...res.data)
      deptListDataDialog.value = res.data
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}

const handleSizeChange = (val: number) => {
  console.log(`${val} items per page`)
  searchFilters.pageSize = val
  getlist1()
}
const handleCurrentChange = (val: number) => {
  console.log(`current page: ${val}`)
  searchFilters.pageIndex = val
  getlist1()
}

const paramData = reactive({
  vehicleNo: '',
  deptId: '',
  deviceNo: ''
})
const details = ref()
const RefTestComponent = ref(null)
const RefDetailed = ref(null)
const RefPurif = ref(null)
/**
 * 获取详情
 */
const getInfo = (data) => {
  // console.log(data, '===详情')
  details.value = data
  nextTick(() => {
    // console.log(RefPurif.value, '==RefPurif.value')
    RefPurif.value.setDialog()
  })
}
const pos = ref(0)
const spanArr = ref([])
// 合并小分类
const getSpanArr = (data) => {
  pos.value = 0
  spanArr.value = []
  for (var i = 0; i < data.length; i++) {
    if (i === 0) {
      spanArr.value.push(1)
      pos.value = 0
    } else {
      // 判断当前元素与上一个元素是否相同
      if (data[i].customNo === data[i - 1].customNo) {
        spanArr.value[pos.value] += 1
        spanArr.value.push(0)
      } else {
        spanArr.value.push(1)
        pos.value = i
      }
    }
  }
}
//
const objectSpanMethod = ({ row, column, rowIndex, columnIndex }) => {
  if (columnIndex < 4) {
    // console.log('column: ', column)
    // console.log('columnIndex ', this.spanArr);
    const _row = spanArr.value[rowIndex]
    const _col = _row > 0 ? 1 : 0
    return {
      rowspan: _row, // 合并的行数
      colspan: _col // 合并的列数, 设为０则直接不显示
    }
  }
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
            :blur="handleChangeClick"
            :render-after-expand="false"
            filterable
          />
        </ElFormItem>
        <ElFormItem label="自编号">
          <ElInput v-model="searchFilters.customNo" clearable @keyup.enter="getList" />
        </ElFormItem>
        <ElFormItem label="车牌号">
          <ElInput v-model="searchFilters.vehicleNo" clearable @keyup.enter="getList" />
        </ElFormItem>
        <ElFormItem label="设备号">
          <ElInput v-model="searchFilters.deviceNo" clearable @keyup.enter="getList" />
        </ElFormItem>
        <ElFormItem>
          <ElButton label="查询" perms="sys:menu:view" type="primary" @click="getList"
            ><ElIcon><Search /></ElIcon>查询
          </ElButton>
          <el-button @click="reset">重置</el-button>
        </ElFormItem>
      </ElForm>
    </div>
    <!--表格树内容栏-->
    <div class="bg-[var(--el-color-white)] p-16px pb-50px relative">
      <div class="mb-10px">
        <ElButton type="primary" size="" @click="handleAdd"
          ><i class="iconfont mr-10px icon-jiahao"> </i>新增
        </ElButton>
      </div>
      <div class="border-1 border-solid border-[var(--table-border-color)]">
        <ElTable
          :data="tableVechicleDeviceList"
          style="width: 100%"
          rowKey="id"
          border
          element-loading-text="加载中"
          class="listTable"
          :header-cell-style="{
            background: 'var(--table-header-bg-color)',
            color: 'var(--el-text-color-primary)'
          }"
          :span-method="objectSpanMethod"
          ref="multipleTable"
          v-setTableHei
        >
          <!-- <ElTableColumn type="selection" width="40" /> -->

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
            minWidth="120"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="deptName"
            label="机构名称"
            header-align="center"
            align="center"
            minWidth="150"
            show-overflow-tooltip
          />
          <!-- <ElTableColumn
            prop="activeTime"
            label="活动时间"
            header-align="center"
            align="center"
            minWidth="150"
            show-overflow-tooltip
          /> -->
          <ElTableColumn
            prop="deviceNo"
            label="设备号"
            header-align="center"
            align="center"
            minWidth="125"
            show-overflow-tooltip
          />
          <ElTableColumn prop="online" align="center" type="" width="85" label="设备状态">
            <template #default="scope">
              <ElTag
                v-if="scope.row.deviceNo != ''"
                :type="scope.row.online === true ? 'success' : 'warning'"
                size="small"
                >{{ scope.row.online === true ? '在线' : '离线' }}</ElTag
              >
              <ElTag v-else size="small" type="info">--</ElTag>
            </template>
          </ElTableColumn>

          <ElTableColumn
            prop="AQI"
            header-align="center"
            type=""
            align="center"
            width="100"
            label="AQI"
          >
            <template #default="scope">
              <div v-if="!!scope.row.AQI"
                >{{ scope.row.AQI
                }}<span class="stateTip" :class="AQIlevel(scope.row.AQI)">{{
                  AQITap[checkArray(AQIArr, scope.row.AQI)]
                }}</span>
              </div>
              <span v-else> --</span>
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="Temp"
            header-align="center"
            type=""
            align="center"
            width="100"
            label="温度(°C)"
          >
            <template #default="scope">
              <div v-if="!!scope.row.Temp">{{ scope.row.Temp }}</div>
              <span v-else> -- </span>
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="Humi"
            header-align="center"
            type=""
            align="center"
            width="100"
            label="湿度(%)"
          >
            <template #default="scope">
              <div v-if="!!scope.row.Humi">{{ scope.row.Humi }}</div>
              <span v-else> --</span>
            </template>
          </ElTableColumn>
          <!--设备绑定时间可以查看信息更新情况  如果长时间没有更新表示有问题-->
          <!-- <ElTableColumn
            prop="bindTime"
            label="设备绑定时间"
            header-align="center"
            align="center"
            minWidth="120"
            show-overflow-tooltip
          /> -->
          <ElTableColumn
            fixed="right"
            header-align="center"
            align="center"
            width="140"
            label="操作"
          >
            <template #default="scope">
              <ElButton
                icon=""
                size="small"
                label="编辑"
                link
                type="primary"
                perms="sys:menu:edit"
                @click="handleEdit(scope.row)"
                class="editBtn"
                >编辑</ElButton
              >
              <el-popconfirm
                width="180"
                title="解除此车辆与设备的绑定吗, 是否继续?"
                @confirm="handleDelete(scope.row)"
              >
                <template #reference>
                  <el-button
                    type="primary"
                    size="small"
                    link
                    @click.stop=""
                    class="editBtn"
                    perms="sys:menu:delete"
                    >解绑
                  </el-button>
                </template>
              </el-popconfirm>
              <el-button
                type="primary"
                link
                perms="sys:menu:edit"
                size="small"
                @click="getInfo(scope.row)"
                class="editBtn"
              >
                详情
              </el-button>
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
    <ElDialog v-model="vehicleDeviceDialogShow" width="30em" draggable>
      <template #header>
        <span>车辆设备信息</span>
      </template>
      <div class="p-30px">
        <ElForm
          ref="ruleFormRef"
          :rules="userRules"
          :model="vehicleDeviceInfo"
          label-width="80px"
          class="demo-ruleForm"
          size="default"
          status-icon
        >
          <ElFormItem label="所属机构" prop="deptId">
            <ElTreeSelect
              v-model="vehicleDeviceInfo.deptId"
              :data="deptListDataDialog"
              check-strictly
              clearable
              :props="defaultProps"
              @node-click="handleNodeClick"
              :render-after-expand="false"
              style="width: 100%"
            />
          </ElFormItem>
          <ElFormItem label="车牌号" prop="vehicleId">
            <ElSelect
              v-model="vehicleDeviceInfo.vehicleId"
              prop="vehicleId"
              filterable
              style="width: 100%"
            >
              <ElOption
                v-for="item in vehicleList"
                :key="item.vehicleId"
                :label="item.vehicleNo"
                :value="item.vehicleId"
                style="width: 100%"
              >
                <span style="float: left">{{ item.vehicleNo }}</span>
                <span
                  style="float: right; font-size: 13px; color: var(--el-text-color-secondary)"
                  >{{ item.vehicleId }}</span
                >
              </ElOption>
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="设备号" prop="deviceNo">
            <ElSelect
              v-model="vehicleDeviceInfo.deviceNo"
              filterable
              @change="deviceChange"
              style="width: 100%"
            >
              <ElOption
                v-for="item in deviceDataList"
                :key="item.ID"
                :label="item.deviceNo"
                :value="item.ID"
              />
            </ElSelect>
          </ElFormItem>

          <!-- <ElFormItem label="备注" prop="remark">
            <el-input type="textarea" v-model="vehicleDeviceInfo.remark" />
          </ElFormItem> -->
        </ElForm>
      </div>
      <template #footer>
        <span class="dialog-footer text-center">
          <el-button @click="vehicleDeviceDialogShow = false">关闭</el-button>
          <el-button type="primary" @click="saveVehicleDeviceInfo(ruleFormRef)"> 保存 </el-button>
        </span>
      </template>
    </ElDialog>
    <DialogPurif ref="RefPurif" :paramData="details" deviceNo="deviceNo" />
  </div>
</template>

<style lang="less" scoped>
.example-showcase .el-dropdown-link {
  display: flex;
  color: var(--el-color-primary);
  cursor: pointer;
  align-items: center;
}

:deep(.moreBtn) {
  padding: 6px 0px 3px;
  margin: 0 12px;
}

.xsTime {
  :deep(.el-input__wrapper) {
    width: 100% !important;
  }
}

.timeLongBox {
  display: flex;
  width: 100%;

  .timeLongS {
    :deep(.el-slider__input) {
      width: 100px;
    }
  }

  .TimeMin {
    display: inline-block;
    width: 80px;
    margin-left: 10px;
    line-height: 24px;
  }
}

.el-dropdown-link {
  padding: 6px 10px 6px;
  font-size: 12px;
  color: #409eff;
  cursor: pointer;
}

.el-icon-arrow-down {
  font-size: 12px;
}

.stateTip {
  display: inline-block;
  /* height: 40rpx; */
  padding: 2px 5px;
  margin-left: 5px;
  font-size: 12px;
  line-height: 1;
  color: #fff;
  border-radius: 3px;
}
#color() {
  0: #07c160;
  1: #7d9ff3;
  2: #7585a2;
  3: #efc957;
  4: #dd846b;
  5: #754644;
}
.level(@type:0) {
  background: #color[ @type];
}
// .level0 {
//   background: #07c160;
// }

// .level1 {
//   background: #7d9ff3;
// }

// .level2 {
//   background: #78849f;
// }

// .level3 {
//   background: #efc957;
// }

// .level4 {
//   background: #dd846b;
// }

// .level5 {
//   background: #754644;
// }
</style>
