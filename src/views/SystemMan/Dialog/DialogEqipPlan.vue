<script setup lang="ts">
import { reactive, onMounted, PropType, ref, defineExpose, nextTick } from 'vue'
import {
  ElButton,
  ElDialog,
  ElMessageBox,
  ElSwitch,
  ElForm,
  ElFormItem,
  ElInput,
  ElTreeSelect,
  ElTag,
  FormRules,
  FormInstance,
  ElMessage
} from 'element-plus'
import { propTypes } from '@/utils/propTypes'
import {
  updateStatusPlanApi,
  updateDisinfectionPlanApi,
  addDisinfectionPlanApi
} from '@/api/disinfection/disinfectionPlan'
import { getPlanApi, setPlanApi } from '@/api/basedata/device'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import { PlanType } from '@/api/disinfection/disinfectionPlan/types'
import { number } from '@intlify/core-base'
import { Dialog } from '@/components/Dialog'
import { extend, pick } from 'lodash'
import DialogplanEdit from './DialogplanEdit.vue'
const props = defineProps({
  deviceNo: {
    type: String,
    default: () => '1'
  }
})
const loading = ref(false)
let planFrom = reactive({
  Deviceno: undefined,
  Planlist: []
})
const weekName = reactive(['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'])
const planDialogShow = ref(false)
const planType = ref()
const planIndex = ref()
const editPlanItem = reactive({
  startTime: '',
  timeLong: '',
  isValid: ''
})
onMounted(() => {})
/**
 * 消杀计划
 */
const getdisnListData = async () => {
  planDialogShow.value = true
  loading.value = true
  console.log(props.deviceNo, '===props.paramData', props)
  await getPlanApi({ deviceNo: props.deviceNo })
    .then((res) => {
      planFrom.Deviceno = props.deviceNo
      planFrom.Planlist = res.data
      console.log(planFrom, '===planFORM')
      loading.value = false
    })
    .catch((err) => {
      console.log(err)
    })
}
defineExpose({ getdisnListData })
const emit = defineEmits(['save', 'reset'])
const savePlanInfo = async () => {
  await setPlanApi(planFrom)
    .then((res) => {
      ElMessage({
        message: '消杀计划设置成功',
        type: 'success'
      })
      emit('save')
      planDialogShow.value = false
    })
    .catch((err) => {
      console.log(err)
    })
}
const closePlanDialog = () => {
  ElMessageBox.confirm('确认关闭编辑页面么', '确认提醒', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(() => {
      console.log('确定停止消杀---需要绑定操作的')
      planDialogShow.value = false
    })
    .catch(() => {})
}

const DialogEditPlan = ref(null)
const editPlan = (timeItem, index, ind) => {
  console.log('===455555打开弹框---')
  // console.log(timeItem, index, '===planFrom', ind)
  planType.value = index
  planIndex.value = ind
  editPlanItem.startTime = timeItem.St
  editPlanItem.timeLong = timeItem.Timelong
  editPlanItem.isValid = timeItem.Status
  // // console.log(item, '====iyemm---------', ind, '-----====', editPlanItem)
  nextTick(() => {
    DialogEditPlan.value.setPlanInfo()
  })
}
const handleNodeClick = (data: any) => {
  console.log('nodeclick', data)
}
const freshList = (data) => {
  // console.log(data, '====freshList-- 哈哈', planFrom.Planlist[planType.value].Timelist)
  planFrom.Planlist[planType.value].Timelist[planIndex.value].St = data.Time
  planFrom.Planlist[planType.value].Timelist[planIndex.value].Timelong = data.Timelong
  planFrom.Planlist[planType.value].Timelist[planIndex.value].Status = data.Valid
}
</script>
<template>
  <!--表格树内容栏-->
  <!--消杀计划-->
  <ElDialog v-model="planDialogShow" style="max-width: 1200px; min-width: 950px" draggable>
    <template #header>
      <span>消杀计划</span>
    </template>
    <div class="px-19 py-10px" style="width: 100%" v-loading="loading">
      <div class="planList border-1 border-[var(--el-border-color)] border-solid">
        <div v-for="(item, index) in planFrom.Planlist" :key="index" class="planItem">
          <div v-if="item">
            <p class="text-center text-16px planItem-title bg-grey">{{ weekName[item.Week] }}</p>
            <div class="p-6px planItem-main" v-for="(timeItem, ind) in item.Timelist" :key="ind">
              <div
                v-if="timeItem.St == '00:00' && timeItem.Timelong == 0"
                class="planItem-main-box flex justify-center items-center"
              >
                <div class="planItem-main-box-con flex justify-center items-center">
                  <el-button type="primary" link @click="editPlan(timeItem, index, ind)">
                    <i class="iconfont mr-5px icon-jiahao"></i> 添加计划</el-button
                  >
                </div>
              </div>
              <div
                v-else
                class="planItem-main-box flex justify-center items-center"
                :class="timeItem.Status == 1 ? 'bg-success' : 'bg-info'"
                @click="editPlan(timeItem, index, ind)"
              >
                <div class="planItem-main-box-con flex justify-center items-center">
                  <div class="absolute w-100px text-center">
                    <p class="text-16px mb-4px text-center">
                      {{ timeItem.St }}
                    </p>
                    <p class="text-16px mb-4px text-center mb-10px mt-4px">
                      {{ timeItem.Timelong }}min
                    </p>
                    <el-tag :type="timeItem.Status == 1 ? 'success' : 'info'">
                      {{ timeItem.Status == 1 ? '开启' : '关闭' }}</el-tag
                    >
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <template #footer>
      <span class="dialog-footer text-center">
        <el-button @click="closePlanDialog">关闭</el-button>
        <el-button type="primary" @click="savePlanInfo(ruleFormRef)"> 保存 </el-button>
      </span>
    </template>
  </ElDialog>
  <!--编辑修改新增计划弹框-->
  <DialogplanEdit
    ref="DialogEditPlan"
    :editPlanItem="editPlanItem"
    planIndex="-1"
    @save="freshList"
  />
</template>
<style lang="less" scoped>
el-col {
  width: 90%;
}

.planList {
  position: relative;
  display: grid;
  width: 100%;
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
    min-width: 100px;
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
