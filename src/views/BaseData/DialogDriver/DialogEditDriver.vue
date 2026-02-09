<script setup lang="ts">
import { reactive, onMounted, PropType, ref, defineExpose, shallowRef } from 'vue'
import {
  ElForm,
  ElFormItem,
  ElTreeSelect,
  ElRadioGroup,
  ElRadio,
  ElInput,
  ElButton,
  ElDialog,
  ElMessage,
  FormRules,
  FormInstance
} from 'element-plus'

import { propTypes } from '@/utils/propTypes'
import { addDriverApi, updateDriverApi, resetPasswordApi } from '@/api/basedata/driver'
import { DriverType } from '@/api/basedata/driver/types'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import { extend, pick } from 'lodash'
import { validPassword, validphone } from '@/utils/validate'
const editDialogShow = ref(false)
const deptListDataDialog = ref()
const deptListDataSearch = reactive([])
const ruleFormRef = ref<FormInstance>()
const props = defineProps({
  paramData: {
    type: Object as PropType<any>,
    default: () => {}
  },
  editType: {
    type: String,
    default: () => '1'
  }
})
const driverInfo = reactive({
  driverId: undefined,
  driverName: '',
  sex: '',
  deptId: undefined,
  staffNo: '',
  phone: '',
  loginAcct: '',
  loginPwd: '',
  status: undefined,
  remark: '',
  loginPwdf: ''
})
// const validphoneNum = (rule, value, callback) => {
//   if (!validphone(value)) {
//     callback(new Error('请输入正确的手机号码！'))
//   } else {
//     callback()
//   }
// }
//
const driverRules = reactive<FormRules>({
  deptId: [{ required: true, message: '请选择部门', trigger: 'blur' }],
  // driverName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  loginAcct: [{ required: true, message: '请输入登录用户名', trigger: 'blur' }]
})
const defaultProps = {
  children: 'children',
  label: 'deptName',
  value: 'deptId'
}
const backupData = JSON.parse(JSON.stringify(driverInfo))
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
  if (props.editType == 2) {
    Object.assign(driverInfo, props.paramData)
  } else {
    let data = {
      driverId: undefined,
      driverName: '',
      sex: '',
      deptId: undefined,
      staffNo: '',
      phone: '',
      loginAcct: '',
      loginPwd: '',
      status: undefined,
      remark: ''
    }
    Object.assign(driverInfo, data)
  }
}
//
defineExpose({ setDialog })
/**保存 */
const handleSaveInfo = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate((valid, fields) => {
    if (valid) {
      ;(props.editType == '1' ? addDriverApi(driverInfo) : updateDriverApi(driverInfo))
        .then((res) => {
          ElMessage({
            message: props.editType == '1' ? '新增成功' : '修改成功',
            type: 'success'
          })
          emit('save')
          editDialogShow.value = false
        })
        .catch((err) => {
          console.log(err)
        })
    } else {
      console.log('error submit!', fields)
    }
  })
  formEl.resetFields()
}
const closeDialog = () => {
  // 关闭弹窗
  editDialogShow.value = false
  // form表单Ref清空表单中的值
  ruleFormRef.value?.resetFields()
}
const resetpassword = async () => {
  if (!driverInfo.loginPwd) {
    ElMessage({
      message: '请先输入密码',
      type: 'error'
    })
    return
  }
  let data = {
    driverId: driverInfo.driverId,
    password: driverInfo.loginPwd
  }
  await resetPasswordApi(data)
    .then((res) => {
      ElMessage({
        message: '密码重置成功',
        type: 'success'
      })
    })
    .catch((err) => {
      console.log(err)
    })
}
</script>
<template>
  <!--消杀记录-->
  <el-dialog v-model="editDialogShow" width="30em" draggable>
    <template #header>
      <span>{{ props.editType == '1' ? '新增' : '编辑' }}司机信息</span>
    </template>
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
      <el-form-item label="司机姓名" prop="driverName">
        <el-input v-model="driverInfo.driverName" />
      </el-form-item>
      <el-form-item label="司机电话" prop="phone">
        <el-input v-model="driverInfo.phone" />
      </el-form-item>
      <el-form-item label="司机编号" prop="staffNo">
        <el-input v-model="driverInfo.staffNo" />
      </el-form-item>
      <el-form-item label="登录用户名" prop="loginAcct">
        <el-input v-model="driverInfo.loginAcct" />
      </el-form-item>
      <el-form-item label="登录密码" prop="loginPwd">
        <el-input v-model="driverInfo.loginPwd">
          <template v-if="props.editType == '2'" #append>
            <el-button @click="resetpassword"> 重置密码 </el-button>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="性别" prop="sex">
        <el-radio-group v-model="driverInfo.sex">
          <el-radio label="男">男</el-radio>
          <el-radio label="女">女</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="driverInfo.status">
          <el-radio :label="0">在职</el-radio>
          <el-radio :label="1">离职</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input type="textarea" v-model="driverInfo.remark" />
      </el-form-item>
    </el-form>

    <template #footer>
      <span class="dialog-footer text-center">
        <el-button @click="closeDialog">关闭</el-button>
        <el-button type="primary" @click="handleSaveInfo(ruleFormRef)"> 保存 </el-button>
      </span>
    </template>
  </el-dialog>
</template>
