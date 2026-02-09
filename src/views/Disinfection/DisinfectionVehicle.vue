<script setup lang="ts">
import { reactive, ref, nextTick } from 'vue'
import {
  ElForm,
  ElFormItem,
  ElInput,
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElDialog,
  ElDatePicker,
  ElTreeSelect,
  ElPagination,
  ElSelect,
  ElOption,
  ElIcon,
  ElMessageBox,
  ElPopconfirm,
  FormInstance,
  FormRules,
  ElMessage,
  ElDropdown,
  ElDropdownMenu,
  ElDropdownItem,
  ElSlider,
  ElRadioGroup,
  ElRadio
} from 'element-plus'
import type { TableColumnCtx } from 'element-plus'
import { extend, pick } from 'lodash'
import { Search, Plus } from '@element-plus/icons-vue'
import {
  getVehicleDeviceListApi,
  getVehicleDeviceListApi1,
  disinfectionDeviceApi,
  disinfectionDeviceBindApi,
  disinfectionDeviceUpdateApi,
  disinfectionDeviceDelApi,
  stopDisinfectionDeviceApi,
  batchStopDisinfectionDeviceApi,
  batchDisinfectionDeviceApi
} from '@/api/disinfection/vehicledevice'
import { SearchDeviceType, DeviceType } from '@/api/basedata/device/types'
import { getVehicleSimpleListApi } from '@/api/basedata/vehicle'
import { getDeviceSimpleListApi } from '@/api/basedata/device'
import { DisinfectionType } from '@/api/disinfection/vehicledevice/types'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import DialogRecord from './Dialog/DialogRecord.vue'
import DialogDetailed from './Dialog/DialogDetailed.vue'
import { onMounted } from 'vue'
import { func } from 'vue-types'

const searchFilters = reactive({
  vehicleNo: '',
  deptId: undefined,
  deviceNo: '',
  customNo: '',
  pageIndex: 1,
  pageSize: 20
})
const disinfectionInfo = reactive({
  deviceNo: '',
  killTime: '',
  timeLong: 10
})
const vehicleDeviceInfo = reactive({
  vehicleId: undefined,
  vehicleNo: '',
  deptId: 0,
  deviceNo: '',
  id: 0,
  deviceId: undefined,
  remark: '',
  posFlag: 0
})
const tabs = reactive([
  { type: 'success', text: '正常' },
  { type: 'warning', text: '维修' },
  { type: 'danger', text: '故障' },
  { type: 'info', text: '报废' }
])
const posFlagS = reactive(['', '一层前', '一层中', '一层后', '二层前', '二层中', '二层后'])
interface SpanMethodProps {
  row: customNo
  column: TableColumnCtx<customNo>
  rowIndex: number
  columnIndex: number
}
let batchData = reactive([])
const disinfectionDialogShow = ref(false)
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
  vehicleId: [{ required: true, message: '请输入车牌号', trigger: 'blur' }],
  deviceNo: [
    { required: true, message: '请输入设备号', trigger: 'blur' },
    { min: 1, max: 30, message: '设备号长度3到30', trigger: 'blur' }
  ]
})

onMounted(() => {
  console.log(`the component is now mounted.`)
  getlist1()
  // getVechicleDevicelist()
  getDeptSimpleList()
})
function reset() {
  searchFilters.vehicleNo = ''
  searchFilters.deptId = undefined
  searchFilters.deviceNo = ''
}
const getList = () => {
  searchFilters.pageIndex = 1
  getlist1()
}
//
// const getVechicleDevicelist = async () => {
//   let res = await getVehicleDeviceListApi(searchFilters)
//   totalCount.value = res.data.totalCount
//   tableVechicleDeviceList.value = res.data.dataList
//
const getlist1 = async () => {
  if (!searchFilters.deptId) {
    searchFilters.deptId = undefined
  }
  await getVehicleDeviceListApi1(searchFilters)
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
          vehicleId: item.vehicleId,
          createTime: item.createTime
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
      console.log(data, '===4445')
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
  await getDeviceSimpleListApi(params)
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
  console.log('nodeclick', data)
  getVechicleSimpleList(data.deptId)
  getDeviceList(data.deptId)
}

const handleChangeClick = (data: any) => {
  console.log('blur', data)
}

function handleAdd() {
  console.log('add', vehicleDeviceInfo)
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
    pick(row, 'deptId', 'deviceNo', 'vehicleNo', 'vehicleId', 'deviceId', 'id', 'posFlag', 'remark')
  )
  // console.log(vehicleDeviceInfo, '===vehicleDeviceInfo')
  vehicleDeviceDialogMode.value = 2
  getVechicleSimpleList(row.deptId)
  getDeviceList(row.deptId)
  vehicleDeviceDialogShow.value = true
}

function handleDelete(row) {
  console.log(row)
  disinfectionDeviceDel(row)
}
/**
 * 消杀
 * row
 * type: 1 ,单个数据 2：批量操作
 */

function handleDisinfection(type, row) {
  console.log('handledisinfection', row)
  if (type == 1) {
    disinfectionInfo.deviceNo = row.deviceNo
  }
  disinfectionInfo.timeLong = 10
  disinfectionDialogShow.value = true
  disinfectionDialogType.value = type
}
/**停止消杀 */
function handleStop(row) {
  // console.log(row, '===停止消杀')
  ElMessageBox.confirm('停止此车辆消杀吗, 是否继续?', '确认提醒', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(() => {
      // console.log('确定停止消杀---需要绑定操作的')
    })
    .catch(() => {})
}
const saveVehicleDeviceInfo = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate((valid, fields) => {
    if (valid) {
      console.log('submit!')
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
const vechicleDisinfection = async () => {
  if (disinfectionDialogType.value == 1) {
    await disinfectionDeviceApi(disinfectionInfo as DisinfectionType)
      .then((res) => {
        ElMessage.success('命令已下发')
      })
      .catch((err) => {
        console.log(err, 'err')
      })
  } else {
    if (batchData.length < 1) return
    batchData.forEach((item) => {
      item.killTime = disinfectionInfo.killTime
      item.timeLong = disinfectionInfo.timeLong
    })
    await batchDisinfectionDeviceApi(batchData)
      .then((res) => {
        let arrayP = []
        res.data.forEach((item) => {
          let p = `${item.Deviceno} : ${item.message}`
          arrayP.push(p)
        })
        let str = arrayP.join(' <br/> ')
        // console.log(str, '----------------arrayP---', arrayP)
        ElMessage({
          dangerouslyUseHTMLString: true,
          message: str,
          duration: 10000,
          showClose: true
        })
      })
      .catch((err) => {})
  }

  disinfectionDialogShow.value = false
}
function deviceChange(val) {
  let obj = deviceDataList.value.find(function (i) {
    return i.deviceNo === val
  })
  // console.log(obj, '=== 选择设备信息-----')
  vehicleDeviceInfo.deviceId = obj.deviceId
}
const disinfectionDeviceBind = async () => {
  // console.log(vehicleDeviceInfo, '=====disinfectionDeviceBindApi新增设备信息')
  let param = {}
  extend(param, pick(vehicleDeviceInfo, 'vehicleId', 'deviceNo', 'deviceId', 'remark', 'posFlag'))
  await disinfectionDeviceBindApi(param)
    .then((res) => {
      console.log(res)
      if (res.code === 0) {
        ElMessage.success('保存成功')
        vehicleDeviceDialogShow.value = false
        getlist1()
      }
    })
    .catch((err) => {})
}

const disinfectionDeviceDel = async (data: any) => {
  let param = {
    Id: data.id
  }
  // console.log('del data', data)
  await disinfectionDeviceDelApi(param)
    .then((res) => {
      if (res.code === 0) {
        ElMessage.success('删除成功')
        getlist1()
      }
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}

const disinfectionDeviceUpdate = async () => {
  let param = {}
  extend(
    param,
    pick(vehicleDeviceInfo, 'id', 'vehicleId', 'deviceNo', 'deviceId', 'remark', 'posFlag')
  )
  await disinfectionDeviceUpdateApi(param)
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
// 多选
function handleSelectionChange(val) {
  batchData = []
  val.forEach((item) => {
    for (let n of tableVechicleDeviceList.value) {
      if (n.customNo == item.customNo) {
        // console.log(n, '====444444-----------', item.customNo)
        let list = {
          Id: n.id,
          deviceNo: n.deviceNo,
          vehicleId: n.vehicleId
        }
        batchData.push(list)
      }
    }
  })
  disinfectionNum.value = batchData.length
  // console.log(batchData, '===batchData.length---disinfectionNum.value', disinfectionNum.value)
}
// 消杀计划
const getdisnPlan = async (row) => {
  console.log(row, '===val消杀计划')
}
// 停止消杀
const stopdisnPlan = async (row) => {
  console.log(row, '---停止消杀-')
  let param = {
    Id: row.id,
    vehicleId: row.vehicleId,
    deviceNo: row.deviceNo
  }
  console.log('del data', param)
  await stopDisinfectionDeviceApi(param)
    .then((res) => {
      console.log(res)
      if (res.code === 0) {
        ElMessage.success('停止消杀成功！')
        getlist1()
      }
    })
    .catch((err) => {
      console.log(err, 'err')
    })
}
// 批量停止消杀
const batchStop = async () => {
  if (batchData.length < 1) return
  await batchStopDisinfectionDeviceApi(batchData)
    .then((res) => {
      let arrayP = []
      res.data.forEach((item) => {
        let p = `${item.Deviceno} : ${item.message}`
        arrayP.push(p)
      })
      let str = arrayP.join(' <br/> ')
      // console.log(str, '----------------arrayP---', arrayP)
      ElMessage({
        dangerouslyUseHTMLString: true,
        message: str,
        duration: 0,
        showClose: true
      })
    })
    .catch((err) => {
      console.log(err, '批量停止消杀')
    })
}
const paramData = reactive({
  vehicleNo: '',
  deptId: '',
  deviceNo: ''
})
const RefTestComponent = ref(null)
const RefDetailed = ref(null)
/**
 * 消杀记录
 */
const getdisnList = async (row) => {
  console.log(row, '消杀记录--')
  paramData.vehicleNo = row.vehicleNo
  paramData.deptId = row.deptId
  paramData.deviceNo = row.deviceNo
  nextTick(() => {
    RefTestComponent.value.getdisnListData()
  })
}
/**
 * 获取设备详情
 */
const getdisnInfo = async (row) => {
  console.log(row, '获取设备详情')
  extend(
    paramData,
    pick(row, 'deptName', 'customNo', 'deviceNo', 'vehicleNo', 'vehicleId', 'deviceId', 'remark')
  )
  deviceNo.value = row.deviceNo
  nextTick(() => {
    RefDetailed.value.getList()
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
        <ElButton type="primary" size="" @click="handleDisinfection(2)"
          ><i class="iconfont mr-10px icon-xiaosha-01"> </i>批量消杀
        </ElButton>
        <ElButton type="primary" size="" @click="batchStop"
          ><i class="iconfont mr-10px icon-tingzhixiaosha-01"> </i>停止消杀
        </ElButton>
      </div>
      <div class="border-1 border-solid border-[var(--table-border-color)]">
        <ElTable
          :data="tableVechicleDeviceList"
          style="width: 100%"
          rowKey="id"
          border
          element-loading-text="加载中"
          @selection-change="handleSelectionChange"
          class="listTable"
          :header-cell-style="{
            background: 'var(--table-header-bg-color)',
            color: 'var(--el-text-color-primary)'
          }"
          :span-method="objectSpanMethod"
          ref="multipleTable"
          v-setTableHei
        >
          <ElTableColumn type="selection" width="40" />
          <!-- <ElTableColumn
            prop="id"
            header-align="center"
            align="center"
            width="60"
            label="序号"
            type="index"
          /> -->
          <ElTableColumn
            prop="createTime"
            label="创建时间"
            header-align="center"
            align="center"
            minWidth="130"
            show-overflow-tooltip
          />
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
          <!-- <ElTableColumn
            prop="buyYear"
            header-align="center"
            type=""
            align="center"
            width="100"
            label="雾水箱水温"
          >
            <template #default="scope">
              <p v-if="scope.row.online === true"
                >{{ scope.row.temp > -10 && scope.row.temp < 70 ? scope.row.temp + '°C' : '--' }}
              </p>
              <span v-else> -- </span>
            </template>
          </ElTableColumn> -->
          <ElTableColumn
            prop="buyYear"
            header-align="center"
            type=""
            align="center"
            width="100"
            label="储水箱水位"
          >
            <template #default="scope">
              <ElTag
                v-if="scope.row.online === true"
                :type="scope.row.waterLevel === 0 ? 'success' : 'danger'"
                size="small"
                >{{ scope.row.waterLevel === 0 ? '正常' : '缺液' }}
              </ElTag>
              <span v-else> -- </span>
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="posFlag"
            label="安装位置"
            header-align="center"
            align="center"
            minWidth="100"
            show-overflow-tooltip
          >
            <template #default="statusscope">
              <span>
                {{ posFlagS[statusscope.row.posFlag] }}
              </span>
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="activeTime"
            label="设备活动时间"
            header-align="center"
            align="center"
            minWidth="120"
            show-overflow-tooltip
          />

          <!-- <ElTableColumn
            prop="remark"
            label="安装情况"
            header-align="center"
            align="center"
            minWidth="150"
            show-overflow-tooltip
          /> -->
          <ElTableColumn
            fixed="right"
            header-align="center"
            align="center"
            width="180"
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
              <el-dropdown>
                <span class="el-dropdown-link">更多</span>
                <!-- <ElButton size="small" link class="moreBtn" type="primary">更多</ElButton> -->
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item
                      perms="sys:menu:delete"
                      @click="handleDisinfection(1, scope.row)"
                    >
                      消杀
                    </el-dropdown-item>
                    <el-dropdown-item @click="stopdisnPlan(scope.row)"> 停止消杀</el-dropdown-item>
                    <!-- <el-dropdown-item @click="getdisnPlan(scope.row)"> 消杀计划</el-dropdown-item> -->
                    <el-dropdown-item @click="getdisnList(scope.row)"> 消杀记录</el-dropdown-item>
                    <el-dropdown-item @click="getdisnInfo(scope.row)"> 详情 </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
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

    <ElDialog v-model="disinfectionDialogShow" width="30em" draggable>
      <template #header>
        <span>{{ disinfectionDialogType == 2 ? '批量' : '' }}消杀管理</span>
      </template>
      <div class="mb-10px" v-if="disinfectionDialogType == 2">已选设备{{ disinfectionNum }}台</div>
      <ElForm label-width="110px" class="demo-ruleForm" size="default" status-icon>
        <ElFormItem label="设备号" v-if="disinfectionDialogType == 1" prop="deviceNo">
          <ElInput v-model="disinfectionInfo.deviceNo" />
        </ElFormItem>
        <ElFormItem label="消杀时间" prop="killTime" style="width: 100%">
          <ElDatePicker
            type="datetime"
            placeholder="选择开始时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
            v-model="disinfectionInfo.killTime"
            style="width: 100%"
            class="xsTime"
          />
        </ElFormItem>
        <ElFormItem label="消杀时长" prop="timeLong">
          <div class="flex timeLongBox">
            <el-slider
              class="timeLong"
              v-model="disinfectionInfo.timeLong"
              :min="0"
              :max="60"
              show-input
              size="small"
            />
            <span class="TimeMin">分钟</span>
          </div>
        </ElFormItem>
      </ElForm>

      <template #footer>
        <span class="dialog-footer text-center">
          <el-button @click="disinfectionDialogShow = false">关闭</el-button>
          <el-button type="primary" @click="vechicleDisinfection"> 消杀 </el-button>
        </span>
      </template>
    </ElDialog>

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
                :key="item.deviceNo"
                :label="item.deviceNo"
                :value="item.deviceNo"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="安装位置" prop="posFlag">
            <el-radio-group v-model="vehicleDeviceInfo.posFlag">
              <el-radio :label="1">一层前</el-radio>
              <el-radio :label="2">一层中</el-radio>
              <el-radio :label="3">一层后</el-radio>
              <el-radio :label="4">二层前</el-radio>
              <el-radio :label="5">二层中</el-radio>
              <el-radio :label="6">二层后</el-radio>
            </el-radio-group>
          </ElFormItem>
          <ElFormItem label="备注" prop="remark">
            <el-input type="textarea" v-model="vehicleDeviceInfo.remark" />
          </ElFormItem>
        </ElForm>
      </div>
      <template #footer>
        <span class="dialog-footer text-center">
          <el-button @click="vehicleDeviceDialogShow = false">关闭</el-button>
          <el-button type="primary" @click="saveVehicleDeviceInfo(ruleFormRef)"> 保存 </el-button>
        </span>
      </template>
    </ElDialog>

    <DialogRecord ref="RefTestComponent" :paramData="paramData" />
    <DialogDetailed ref="RefDetailed" :paramData="paramData" deviceNo="deviceNo" />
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
</style>
