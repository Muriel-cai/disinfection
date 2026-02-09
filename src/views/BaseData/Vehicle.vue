<script setup lang="ts">
import { reactive, ref } from 'vue'
import {
  ElForm,
  ElFormItem,
  ElInput,
  ElTable,
  ElTableColumn,
  ElButton,
  ElTreeSelect,
  ElDialog,
  ElTag,
  ElPagination,
  ElMessage,
  ElMessageBox,
  ElIcon,
  FormInstance,
  ElDatePicker,
  ElPopconfirm,
  FormRules,
  ElRadioGroup,
  ElRadio
} from 'element-plus'
import { Search, Plus, Delete, Edit } from '@element-plus/icons-vue'
import {
  getVehicleListApi,
  addVehicleApi,
  updateVehicleApi,
  delVehicleApi,
  batchDeletevehicleApi,
  batchUpdateVehicleDeptApi
} from '@/api/basedata/vehicle'
import { SearchVehicleType } from '@/api/basedata/vehicle/types'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import { exportExcel } from '@/assets/excel/xlsxUtil'
import { onMounted } from 'vue'

const searchFilters = reactive({
  vehicleNo: '',
  deptId: undefined,
  customNo: '',
  lineNo: '',
  pageIndex: 1,
  pageSize: 20
})
const vehicleInfo = reactive({
  vehicleId: 0,
  vehicleNo: '',
  vehicleModel: '',
  buyYear: '',
  deptName: '',
  deptId: undefined,
  customNo: '',
  lineNo: ''
})
const tabs = reactive([
  { type: 'success', text: '正常' },
  { type: 'warning', text: '维修' },
  { type: 'danger', text: '故障' },
  { type: 'info', text: '报废' }
])
const ruleFormRef = ref<FormInstance>()
const userRules = reactive<FormRules>({
  vehicleNo: [
    { required: true, message: '请输入车牌号', trigger: 'blur' },
    { min: 5, max: 30, message: '车牌号长度5到30', trigger: 'blur' }
  ],
  customNo: [{ required: true, message: '请输入自编号号', trigger: 'blur' }],
  deptId: [{ required: true, message: '请选择部门', trigger: 'change' }],
  buyYear: [
    {
      type: 'date',
      required: true,
      message: '请输入一个日期',
      trigger: 'change'
    }
  ]
})

const tableVehicleDataList = ref()
const totalCount = ref(0)
const vehicleInfoDialogShow = ref(false)
const vehicleInfoDialogMode = ref(1) // 1-新增 2-修改
const loading = ref(false)
const batchData = ref([])
const deptListDataDialog = ref()
const deptListDataSearch = reactive([])
const lineNoArr = ref([])
const defaultProps = {
  children: 'children',
  label: 'deptName',
  value: 'deptId'
}
const dialogDeptVisible = ref(false)
const deviceDeptInfo = reactive({
  vehicleIds: [],
  deptId: '',
  lineNo: ''
})
onMounted(() => {
  console.log(`the component is now mounted. `)
  searchFilters.pageIndex = 1
  getVehicleList()
  getDeptSimpleList()
})
function searchVehiclelist() {
  searchFilters.pageIndex = 1
  getVehicleList()
}
function reset() {
  searchFilters.vehicleNo = ''
  searchFilters.deptId = undefined
}
function handleAdd() {
  console.log('add')
  vehicleInfo.vehicleId = 0
  vehicleInfo.deptId = undefined
  vehicleInfo.vehicleNo = ''
  vehicleInfo.buyYear = ''
  vehicleInfo.vehicleModel = ''
  vehicleInfo.deptName = ''
  vehicleInfo.customNo = ''
  vehicleInfo.lineNo = ''
  vehicleInfoDialogMode.value = 1
  vehicleInfoDialogShow.value = true
}

function handleEdit(row) {
  console.log(row)
  vehicleInfo.vehicleId = row.vehicleId
  vehicleInfo.deptId = row.deptId
  vehicleInfo.vehicleNo = row.vehicleNo
  vehicleInfo.buyYear = row.buyYear
  vehicleInfo.vehicleModel = row.vehicleModel
  vehicleInfo.deptName = row.deptName
  vehicleInfo.customNo = row.customNo
  vehicleInfo.lineNo = row.lineNo
  vehicleInfoDialogMode.value = 2
  vehicleInfoDialogShow.value = true
}
function handleDelete(row) {
  console.log(row)
  vehicleInfo.vehicleId = row.vehicleId
  vehicleInfo.deptId = row.deptId
  vehicleInfo.vehicleNo = row.vehicleNo
  vehicleInfo.buyYear = row.buyYear
  vehicleInfo.vehicleModel = row.vehicleModel
  vehicleInfo.deptName = row.deptName
  delVehicleInfo()
}
const handleNodeClick = (data: any) => {
  console.log('nodeclick', data)
}
const getDeptSimpleList = async () => {
  await getDeptSimpleLisApi(vehicleInfo)
    .then((res) => {
      deptListDataSearch.push(...res.data)
      deptListDataDialog.value = res.data
    })
    .catch((err) => {
      console.log(err)
    })
}
const getVehicleList = async () => {
  loading.value = true
  if (!searchFilters.deptId) {
    searchFilters.deptId = undefined
  }
  await getVehicleListApi(searchFilters as SearchVehicleType)
    .then((res) => {
      console.log('res', res.data)
      totalCount.value = res.data.totalCount
      tableVehicleDataList.value = res.data.dataList
      loading.value = false
    })
    .catch((err) => {
      console.log(err)
    })
}
const saveVehicleInfo = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate((valid, fields) => {
    if (valid) {
      console.log('submit', vehicleInfoDialogMode.value)
      if (vehicleInfoDialogMode.value === 1) {
        addVehicleInfo()
      } else {
        updateVehicleInfo()
      }
    } else {
      console.log('error submit!', fields)
    }
  })
  formEl.resetFields()
}
const updateVehicleInfo = async () => {
  await updateVehicleApi(vehicleInfo)
    .then((res) => {
      ElMessage.success('修改成功')
      getVehicleList()
      loading.value = false
    })
    .catch((err) => {
      console.log(err)
    })
  vehicleInfoDialogShow.value = false
}

const addVehicleInfo = async () => {
  await addVehicleApi(vehicleInfo)
    .then((res) => {
      ElMessage.success('添加成功')
      getVehicleList()
      loading.value = false
    })
    .catch((err) => {
      console.log(err)
    })
  vehicleInfoDialogShow.value = false
}
//
const delVehicleInfo = async () => {
  await delVehicleApi(vehicleInfo)
    .then((res) => {
      ElMessage('删除成功')
      getVehicleList()
    })
    .catch((err) => {
      console.log(err)
    })
}
const handleSizeChange = (val: number) => {
  console.log(`${val} items per page`)
  searchFilters.pageSize = val
  getVehicleList()
}
const handleCurrentChange = (val: number) => {
  console.log(`current page: ${val}`)
  searchFilters.pageIndex = val
  getVehicleList()
}
const closeDio = (formEl: FormInstance | undefined) => {
  vehicleInfoDialogShow.value = false
  if (!formEl) return
  formEl.resetFields()
}
/** START 以下代码 可线上判断是否为本人账号 可以便捷导出车辆信息 导入前更改表头即可方便导入司机数据 */
import { useAppStore } from '@/store/modules/app'
import { useCache } from '@/hooks/web/useCache'
import InputPassword from '../Components/InputPassword.vue'
const appStore = useAppStore()
const { wsCache } = useCache()
console.log(wsCache.get(appStore.getUserInfo).mobile)
const isclm = wsCache.get(appStore.getUserInfo).mobile == '18757555056'
const dialogDownload = ref(false)
const downloadInfo = reactive({
  name: '',
  acct: '',
  password: '',
  file: ''
})
const getDownloadInfo = (data) => {
  // console.log(data, '====自定义数据')
  const titleArr = ['用户名', '登录用户名', '登录密码', '自编号', '车牌号'] //表头中文名
  const reg = /[\u4E00-\u9FA5A-Za-z]/g
  let vehicleList = []
  tableVehicleDataList.value.map((item, index) => {
    let reCustomNo = item.customNo.replace(reg, '').replace(/\-/g, '') //.toLowerCase() 大写变小写
    let list = {
      driverName: data.name + index,
      loginAcct: data.acct + reCustomNo,
      loginPwd: data.password,
      customNo: item.customNo,
      vehicleNo: item.vehicleNo
    }
    vehicleList.push(list)
  })
  // console.log(vehicleList, '===vehicleList')
  exportExcel(vehicleList, data.file, titleArr, '2025-0425')
  dialogDownload.value = false
}
const downloadExcle = () => {
  dialogDownload.value = true
}
/**END */

// 多选
function handleSelectionChange(val) {
  let arr = []
  let lineArr = []
  val.forEach((item) => {
    arr.push(item.vehicleId)
    lineArr.includes(item.lineNo) == false ? lineArr.push(item.lineNo) : ''
  })
  arr = new Set(arr)
  lineArr = new Set(lineArr)
  batchData.value = [...arr]
  lineNoArr.value = [...lineArr]
  // console.log(batchData.value, '多选结果', lineNoArr.value)
}
/**批量删除 */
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
      deviceIds: batchData.value
    }
    console.log(param, '===444')
    await batchDeletevehicleApi(param)
      .then((res) => {
        if (res.code == 0) {
          ElMessage({
            message: '删除成功',
            type: 'success'
          })
          getVehicleList()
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
// 批量修改车辆所属部门线路
const batchRevise = async () => {
  console.log(batchData.value, '===batchData.value')
  if (batchData.value.length < 1) {
    ElMessage({
      message: '请先选择要修改的车辆',
      type: 'warning'
    })
    return
  } else {
    if (lineNoArr.value.length > 1) {
      ElMessage({
        message: '请选择同一条线路的车辆进行修改',
        type: 'warning'
      })
      return
    }
    dialogDeptVisible.value = true
    // console.log(batchData.value, '=---deviceDeptInfo')
    deviceDeptInfo.vehicleIds = batchData.value
  }
}
const updataDept = async () => {
  // console.log(deviceDeptInfo, '=---deviceDeptInfo')
  await batchUpdateVehicleDeptApi(deviceDeptInfo)
    .then((res) => {
      if (res.code == 0) {
        ElMessage({
          message: '修改成功',
          type: 'success'
        })
        dialogDeptVisible.value = false
        getVehicleList()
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
}
</script>

<template>
  <div>
    <!--工具栏-->
    <div class="toolbar bg-[var(--el-color-white)] mb-20px p-16px pt-12px pb-0px">
      <ElForm :inline="true">
        <ElFormItem label="所属机构" v-model="searchFilters.deptId">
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
          <ElInput v-model="searchFilters.customNo" clearable @keyup.enter="searchVehiclelist" />
        </ElFormItem>
        <ElFormItem label="车牌号">
          <ElInput v-model="searchFilters.vehicleNo" clearable @keyup.enter="searchVehiclelist" />
        </ElFormItem>
        <ElFormItem label="线路">
          <ElInput v-model="searchFilters.lineNo" clearable @keyup.enter="searchVehiclelist" />
        </ElFormItem>
        <ElFormItem>
          <ElButton label="查询" perms="sys:menu:view" type="primary" @click="searchVehiclelist"
            ><ElIcon><search /></ElIcon>查询</ElButton
          >
          <el-button @click="reset">重置</el-button>
        </ElFormItem>
      </ElForm>
    </div>
    <!--表格树内容栏-->
    <div class="bg-[var(--el-color-white)] p-16px pb-50px relative">
      <div class="mb-10px">
        <ElButton type="primary" @click="handleAdd"
          ><i class="iconfont mr-10px icon-jiahao"> </i>新增</ElButton
        >
        <ElButton type="primary" :icon="Delete" @click="batchdelete()">批量删除</ElButton>
        <ElButton type="primary" :icon="Edit" @click="batchRevise()">批量修改部门路线</ElButton>
        <ElButton type="primary" v-if="isclm" size="" @click="downloadExcle()"
          ><i class="iconfont mr-10px icon-download-1-copy"> </i>导出车辆信息
        </ElButton>
      </div>
      <div class="border-1 border-solid border-[var(--table-border-color)]">
        <ElTable
          :data="tableVehicleDataList"
          v-loading="loading"
          rowKey="id"
          element-loading-text="加载中"
          class="listTable"
          @selection-change="handleSelectionChange"
          :header-cell-style="{
            background: 'var(--table-header-bg-color)',
            color: 'var(--el-text-color-primary)'
          }"
          ref="multipleTable"
          v-setTableHei
        >
          <ElTableColumn type="selection" width="50" />
          <ElTableColumn
            prop="id"
            header-align="center"
            align="center"
            width="60"
            label="序号"
            type="index"
          />
          <!-- <ElTableColumn
            prop="vehicleId"
            header-align="center"
            align="center"
            label="车辆编码"
            minWidth="100"
            show-overflow-tooltip
          /> -->
          <ElTableColumn
            prop="customNo"
            header-align="center"
            align="center"
            label="自编号"
            minWidth="150"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="vehicleNo"
            header-align="center"
            align="center"
            label="车牌号"
            minWidth="130"
            show-overflow-tooltip
          />
          <!-- <ElTableColumn
            prop="vehicleType"
            header-align="center"
            align="center"
            label="车辆层数"
            minWidth="100"
            show-overflow-tooltip
          >
            <template #default="scope">
              <span> {{ scope.row.vehicleType === 1 ? '单层' : '双层' }}</span>
            </template>
          </ElTableColumn> -->

          <ElTableColumn
            prop="status"
            header-align="center"
            align="center"
            sortable
            label="状态"
            minWidth="150"
          >
            <template #default="scope">
              <ElTag
                :key="tabs[scope.row.status].text"
                :type="tabs[scope.row.status].type"
                size="small"
              >
                {{ tabs[scope.row.status].text }}</ElTag
              >
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="deptName"
            label="所属机构"
            header-align="center"
            align="center"
            minWidth="150"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="vehicleModel"
            label="车型"
            header-align="center"
            align="center"
            minWidth="150"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="lineNo"
            label="线路"
            header-align="center"
            align="center"
            minWidth="100"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="buyYear"
            label="购买年份"
            header-align="center"
            align="center"
            minWidth="150"
            show-overflow-tooltip
            sortable
          />
          <ElTableColumn
            prop="updateTime"
            label="创建时间"
            header-align="center"
            align="center"
            minWidth="150"
            show-overflow-tooltip
            sortable
          />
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
                size="small"
                perms="sys:menu:edit"
                @click="handleEdit(scope.row)"
                class="editBtn"
              >
                编辑
              </el-button>
              <el-popconfirm
                width="200"
                title="删除此车辆, 是否继续?"
                @confirm="handleDelete(scope.row)"
              >
                <template #reference>
                  <el-button type="primary" link size="small" @click.stop="" perms="sys:menu:delete"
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
    <ElDialog v-model="vehicleInfoDialogShow" width="30em" draggable>
      <template #header>
        <span>{{ vehicleInfoDialogMode == 1 ? '添加' : '编辑' }}车辆信息</span>
      </template>
      <ElForm
        ref="ruleFormRef"
        :rules="userRules"
        :model="vehicleInfo"
        label-width="100px"
        class="demo-ruleForm"
        size="default"
        status-icon
      >
        <ElFormItem v-if="vehicleInfoDialogMode == 2" label="车辆编码" prop="vehicleId">
          <ElInput v-model="vehicleInfo.vehicleId" readonly />
        </ElFormItem>

        <ElFormItem label="车牌号" prop="vehicleNo">
          <ElInput v-model="vehicleInfo.vehicleNo" />
        </ElFormItem>
        <ElFormItem label="自编号" prop="customNo">
          <ElInput v-model="vehicleInfo.customNo" />
        </ElFormItem>
        <ElFormItem label="所属机构" prop="deptId">
          <ElTreeSelect
            v-model="vehicleInfo.deptId"
            :data="deptListDataDialog"
            check-strictly
            :props="defaultProps"
            @node-click="handleNodeClick"
            :render-after-expand="false"
            style="width: 100%"
          />
        </ElFormItem>
        <ElFormItem label="车型" prop="vehicleModel">
          <ElInput v-model="vehicleInfo.vehicleModel" />
        </ElFormItem>
        <ElFormItem label="线路" prop="lineNo">
          <ElInput v-model="vehicleInfo.lineNo" />
        </ElFormItem>
        <!--1 单层 2-双层-->
        <!-- <ElFormItem label="车辆层数" prop="vehicleType">
          <el-radio-group v-model="vehicleInfo.vehicleType">
            <el-radio :label="1">单层</el-radio>
            <el-radio :label="2">双层</el-radio>
          </el-radio-group>
        </ElFormItem> -->

        <ElFormItem label="购置年份" prop="buyYear">
          <ElDatePicker
            class="acqYear 111"
            v-model="vehicleInfo.buyYear"
            type="date"
            label="选择日期"
            format="YYYY/MM/DD"
            value-format="YYYY-MM-DD"
            :fit-input-width="true"
            placeholder="选择日期"
            style="width: 100%"
          />
          <el-icon><Calendar /></el-icon>
        </ElFormItem>
      </ElForm>

      <template #footer>
        <span class="dialog-footer text-center">
          <el-button @click="closeDio(ruleFormRef)">关闭</el-button>
          <el-button type="primary" @click="saveVehicleInfo(ruleFormRef)"> 保存 </el-button>
        </span>
      </template>
    </ElDialog>
    <!--批量修改部门信息-->
    <el-dialog v-model="dialogDeptVisible" title="批量修改部门" width="30em">
      <ElForm
        ref="ruleFormRef"
        :model="deviceDeptInfo"
        label-width="100px"
        class="demo-ruleForm"
        size="default"
        status-icon
      >
        <ElFormItem label="所属机构" prop="deptId">
          <ElTreeSelect
            v-model="deviceDeptInfo.deptId"
            :data="deptListDataDialog"
            check-strictly
            clearable
            :props="defaultProps"
            @node-click="handleNodeClick"
            :render-after-expand="false"
            style="width: 100%"
          />
        </ElFormItem>
        <ElFormItem label="线路" prop="lineNo">
          <ElInput v-model="deviceDeptInfo.lineNo" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogDeptVisible = false">取消</el-button>
          <el-button type="primary" @click="updataDept(deviceDeptInfo)"> 保存 </el-button>
        </div>
      </template>
    </el-dialog>

    <!--自定义导出数据 名称，密码，以及文件名称-->
    <el-dialog v-model="dialogDownload" title="自定义导出格式" width="30em">
      <ElForm
        :model="downloadInfo"
        label-width="100px"
        class="demo-ruleForm"
        size="default"
        status-icon
      >
        <ElFormItem label="用户名前缀" prop="name">
          <ElInput v-model="downloadInfo.name" />
        </ElFormItem>
        <ElFormItem label="登录名前缀" prop="acct">
          <ElInput v-model="downloadInfo.acct" />
        </ElFormItem>
        <ElFormItem label="密码" prop="password">
          <ElInput v-model="downloadInfo.password" />
        </ElFormItem>
        <ElFormItem label="文件名称" prop="file">
          <ElInput v-model="downloadInfo.file" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogDownload = false">取消</el-button>
          <el-button type="primary" @click="getDownloadInfo(downloadInfo)">确认并导出</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="less" scoped>
:deep(.editBtn) {
  padding-right: 13px !important;
  margin-right: 0;
  border-right: 1px solid var(--table-border-color);
}
// .acqYear {
//   background: pink;
//   :deep(.el-input__inner) {
//     width: 296px !important;
//   }
// }
</style>
