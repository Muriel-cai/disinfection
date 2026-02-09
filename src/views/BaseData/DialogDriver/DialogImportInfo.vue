<script setup lang="ts">
import { reactive, onMounted, ref, defineExpose } from 'vue'
import {
  ElForm,
  ElFormItem,
  ElTreeSelect,
  ElButton,
  ElDrawer,
  ElMessage,
  FormRules,
  FormInstance,
  ElUpload,
  ElNotification
} from 'element-plus'
import type { UploadUserFile, UploadInstance, UploadProps, UploadRawFile } from 'element-plus'
import { importdataDriverApi } from '@/api/basedata/driver'
import { ImportType } from '@/api/basedata/driver/types'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'

import * as XLSX from 'xlsx'
import FileSaver from 'file-saver'
import { readFile, downloadTemplate } from '@/assets/excel/xlsxUtil'

const editDialogShow = ref(false)
const deptListDataDialog = ref()
const deptListDataSearch = reactive([])
const ruleFormRef = ref<FormInstance>()
const uploadBoxRef = ref<UploadInstance>()
const fileData = ref()
const outputs = ref([])
const studentlist = reactive({})
const failList = ref([])
const hasExcle = ref(false)
const driverInfo = reactive({
  deptId: undefined,
  datalist: []
})
const driverRules = reactive<FormRules>({
  deptId: [{ required: true, message: '请选择部门', trigger: 'blur' }]
})
const defaultProps = {
  children: 'children',
  label: 'deptName',
  value: 'deptId'
}
const excelData = reactive({
  header: '',
  results: ''
})
const emit = defineEmits(['save'])
onMounted(() => {
  getDeptSimpleList()
})
/**获取部门信息 */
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
const setDialog = async () => {
  editDialogShow.value = true
}
defineExpose({ setDialog })
/**保存 */

const handleSaveInfo = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate((valid) => {
    if (valid) {
      if (driverInfo.datalist.length < 1) {
        ElNotification({
          title: '提示',
          message: '请先上传文件',
          type: 'warning',
          showClose: false,
          duration: 2000
        })
        return
      }
      // console.log(driverInfo, '===444driverInfo')
      importdataDriverApi(driverInfo)
        .then((res) => {
          if (res.data.failCount < 1) {
            ElNotification({
              title: '提示',
              message: '上传成功',
              type: 'success'
            })
          }
          failList.value = res.data.resultList
          emit('save')
          uploadBoxRef.value.clearFiles()
        })
        .catch((err) => {
          console.log(err)
        })
    } else {
      ElMessage({
        showClose: true,
        type: 'warning',
        message: obj[Object.keys(obj)[0]][0].message
      })
    }
  })
}
const handleNodeClick = async () => {}
// 文件选择回调
const onChange = async (file, fileList) => {
  const files = file.raw
  if (files.length <= 0) {
    return false
  } else if (!/\.(xls|xlsx)$/.test(files.name.toLowerCase())) {
    ElMessage({
      message: '上传格式不正确，请上传xls或者xlsx格式！',
      type: 'error'
    })
    return false
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const data = e.target.result
      // console.log(XLSX)
      const workbook = XLSX.read(data, { type: 'array' })
      console.log(workbook)
      const firstSheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[firstSheetName]
      const header = getHeaderRow(worksheet)
      const results = XLSX.utils.sheet_to_json(worksheet)
      // console.log(results, '结果--results')
      // 7- 在这一步，确认数据已经处理完成  跳转到新的方法generateData（）中，并且把处理完的数据{ header, results } 解构后传给这个方法
      generateData(header, results)
      resolve()
    }
    reader.readAsArrayBuffer(files)
  })
}
// 8-1 generateData  方法，接收两个参数，一个是处理完的表格头数据，一个是表格内容数据
const generateData = (header, results) => {
  excelData.header = header
  // console.log(results, results.slice(1))
  excelData.results = results
  // 8-2 数据处理完成，进入逻辑判断，父传入onSuccess方法  则调用方法，并且传入读取后的表格数据
  // console.log(excelData, '===')
  onSuccess(excelData)
}
// 6  这一块是处理数据  不用详细深究
const getHeaderRow = (sheet) => {
  const headers = []
  const range = XLSX.utils.decode_range(sheet['!ref'])
  let C
  const R = range.s.r
  /* start in the first row */
  for (C = range.s.c; C <= range.e.c; ++C) {
    /* walk every column in the range */
    const cell = sheet[XLSX.utils.encode_cell({ c: C, r: R })]
    /* find the cell in the first row */
    let hdr = 'UNKNOWN ' + C // <-- replace with your desired default
    if (cell && cell.t) hdr = XLSX.utils.format_cell(cell)
    headers.push(hdr)
  }
  return headers
}
const onSuccess = (excelData) => {
  // 定义一个数据对照表
  const contrastObj = {
    用户名: 'driverName',
    备注: 'remark',
    性别: 'sex',
    电话号码: 'phone',
    登录密码: 'loginPwd',
    登录用户名: 'loginAcct'
  }
  let results = excelData.results
  return new Promise((resolve, reject) => {
    // 定义一个空数组，用来保存最后需要发请求的数据
    // const excelList = []
    // 对拿到的数据进行遍历
    let a = []
    let i = 0
    // console.log(excelData.results[0], '=== excelData.results[0]')
    for (const key in excelData.results[0]) {
      if (key.includes('车辆')) {
        a.push(i)
        i++
      }
    }
    resolve({ a })
  })
    .then(({ a }) => {
      const excelList = []
      // const arr = this.transExcel(results)
      results.map((item) => {
        const obj = {
          vehicleList: []
        }
        a.map((list) => {
          let data = {}
          data['customNo'] = item[list == 0 ? '车辆' : '车辆_' + list]
          data['vehicleNo'] = item[list == 0 ? '__EMPTY' : '__EMPTY_' + list]
          obj.vehicleList.push(data)
        })
        for (const key in item) {
          obj[contrastObj[key]] = String(item[key])
        }
        excelList.push(obj)
      })
      driverInfo.datalist = excelList.slice(1)
      // console.log(excelList, '===4444--------------------', results)
      // console.log(arr, '===4444444-------')
    })
    .catch((res) => {})

  console.log()
  // 在这里已经完成数据的整理，调接口，发送请求
}

const handleclose = () => {
  driverInfo.deptId = undefined
  uploadBoxRef.value.clearFiles()
  editDialogShow.value = false
}
const downloadExcle = async () => {
  await downloadTemplate('export/driverExcle.xls', '司机信息表格.xls')
}
</script>
<template>
  <el-drawer
    v-model="editDialogShow"
    width="40em"
    :wrapper-closable="false"
    :before-close="handleclose"
    append-to-body
  >
    <template #header>
      <span>导入司机信息</span>
    </template>
    <template #default>
      <el-form
        ref="ruleFormRef"
        :rules="driverRules"
        :model="driverInfo"
        label-width="100px"
        class="demo-ruleForm"
        size="default"
        status-icon
      >
        <el-form-item label="所属机构" prop="deptId">
          <el-tree-select
            v-model="driverInfo.deptId"
            :data="deptListDataDialog"
            check-strictly
            :props="defaultProps"
            @node-click="handleNodeClick"
            :render-after-expand="false"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="" prop="dataList">
          <el-upload
            ref="uploadBoxRef"
            class="upload-demo"
            accept=".xls, .xlsx"
            :auto-upload="false"
            @change="onChange"
            :limit="1"
          >
            <template #trigger>
              <ElButton type="primary" size=""
                ><i class="iconfont mr-10px icon-daoru1"> </i>导入人员信息
              </ElButton>
            </template>
            <template #tip>
              <div class="el-upload__tip text-red"> 仅允许导入xls、xlsx格式文件 </div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      <!-- <ElButton type="primary" size="" v-if="!hasExcle" @click="downloadExcle()"
        ><i class="iconfont mr-10px icon-download-1-copy"> </i>下载模板
      </ElButton>
      <ElButton type="info" size="" v-if="!hasExcle" @click="hasExcle = true">已有模板 </ElButton> -->
      <div class="text-right">
        <el-button type="primary" @click="handleSaveInfo(ruleFormRef)"> 上传 </el-button>
      </div>
      <div class="failBox">
        <p class="failItem text-red text-12 my-5px" v-for="(item, index) in failList" :key="index">
          {{ item }}</p
        >
      </div>
    </template>
    <template #footer>
      <span class="dialog-footer text-center">
        <el-button @click="handleclose">关闭</el-button>
      </span>
    </template>
  </el-drawer>
</template>
<style lang="less" scoped>
.text-red {
  color: var(--el-color-danger);
}
.failBox {
  .failItem {
    font-size: 14px;
  }
}
</style>
