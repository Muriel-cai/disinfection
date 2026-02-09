<script setup lang="ts">
import {
  ElButton,
  ElDialog,
  ElSwitch,
  ElForm,
  ElFormItem,
  FormRules,
  FormInstance,
  ElSlider,
  ElTimePicker,
  ElInputNumber
} from 'element-plus'
import { reactive, onMounted, PropType, ref, defineExpose } from 'vue'

const props = defineProps({
  editPlanItem: {
    type: Object as PropType<any>,
    default: () => {}
  },
  planIndex: {
    type: Number,
    default: () => 1
  }
})
const planItem = reactive({})
const weekIndex = ref()
const dialogEditVisible = ref(false)
const planInfo = reactive({
  isValid: 1,
  startTime: '',
  timeLong: 0
})
const userRules = reactive<FormRules>({
  startTime: [{ required: true, message: '请选择时间', trigger: 'blur' }],
  timeLong: [{ required: true, message: '请设置时间', trigger: 'blur' }]
})
const emit = defineEmits(['save', 'reset'])
onMounted(() => {})
const setPlanInfo = () => {
  dialogEditVisible.value = true
  // console.log(props.editPlanItem, '== props.editPlanItem')
  Object.assign(planInfo, props.editPlanItem)
  weekIndex.value = props.planIndex > 0 ? props.planIndex : '' // 设备管理和计划的数据结构不同 作为判断
  // planInfo.isValid = props.editPlanItem[`Valid[${props.planIndex}]`]
  // planInfo.startTime = props.editPlanItem[`Time[${props.planIndex}]`]
  // planInfo.timeLong = props.editPlanItem[`Timelong[${props.planIndex}]`]
}
// 新增修改计划

const savePlanEdit = () => {
  planItem[`Valid${weekIndex.value}`] = planInfo.isValid
  planItem[`Time${weekIndex.value}`] = planInfo.startTime
  planItem[`Timelong${weekIndex.value}`] = planInfo.timeLong
  // console.log('====保存信息', planItem)
  emit('save', planItem)
  dialogEditVisible.value = false
  // if (!formEl) return
  // await formEl.validate((valid, fields) => {
  //   if (valid) {
  //     console.log('submit!', fields)
  //   }
  // })
}
defineExpose({ setPlanInfo, savePlanEdit })

const editPlan = (item, ind) => {
  console.log(item, ind)
}
const handleNodeClick = (data: any) => {
  console.log('nodeclick', data)
}
</script>
<template>
  <!--设置计划弹框-->
  <ElDialog v-model="dialogEditVisible" width="420">
    <ElForm
      ref="userRules"
      :model="planInfo"
      :rules="userRules"
      label-width="100px"
      label-position="left"
    >
      <el-form-item prop="created_at" label="消杀时间">
        <div>
          <el-time-picker
            required
            placeholder="开始时间"
            v-model="planInfo.startTime"
            format="HH:mm"
            value-format="HH:mm"
            size="small"
            style="width: 100%"
          />
        </div>
      </el-form-item>
      <el-form-item prop="created_at" label="消杀时长">
        <div class="flex timeLongBox">
          <el-slider
            required
            class="timeLong"
            v-model="planInfo.timeLong"
            :min="0"
            :max="60"
            show-input
            size="small"
          />
          <span class="TimeMin">分钟</span>
        </div>
      </el-form-item>
      <el-form-item prop="isValid" label="是否开启">
        <el-switch
          size="small"
          v-model="planInfo.isValid"
          :active-value="1"
          :inactive-value="0"
          active-color="#52C41A"
        />
      </el-form-item>
    </ElForm>
    <template #footer>
      <el-button @click="dialogEditVisible = false" size="small">关闭</el-button>
      <el-button type="primary" @click="savePlanEdit()" size="small"> 保存 </el-button>
    </template>
  </ElDialog>
</template>
<style lang="less" scoped>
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
