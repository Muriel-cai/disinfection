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
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import { PlanType } from '@/api/disinfection/disinfectionPlan/types'
import { number } from '@intlify/core-base'
import { Dialog } from '@/components/Dialog'
import { extend, pick } from 'lodash'
import PlanTab from '../Components/planTab.vue'
import DialogplanEdit from './DialogplanEdit.vue'
const props = defineProps({
  paramData: {
    type: Object as PropType<any>,
    default: () => {}
  },
  planDialogMode: {
    type: String,
    default: () => '1'
  }
})

let planFrom = reactive({
  planId: undefined,
  planName: '',
  // deptId: number,
  deptId: undefined,
  deptName: '',
  remark: '',
  planInfo: '',
  planList: []
})
const totalCount = ref(0)
const planDialogShow = ref(false)
const deptListDataSearch = reactive([])
const planType = ref()
const planIndex = ref()
const editPlanItem = reactive({
  startTime: '',
  timeLong: '',
  isValid: ''
})
const searchFilters = reactive({
  pageIndex: 1,
  pageSize: 50
})
const deptListDataDialog = ref()
const defaultProps = {
  children: 'children',
  label: 'deptName',
  value: 'deptId'
}
const ruleFormRef = ref<FormInstance>()
const planRules = reactive<FormRules>({
  planName: [{ required: true, message: '请输入计划名称', trigger: 'blur' }],
  deptId: [{ required: true, message: '请选择部门', trigger: 'blur' }]
})

onMounted(() => {
  getDeptSimpleList()
})
/**
 * 消杀计划
 */
const PlanTable = ref(null)
const getdisnListData = async () => {
  planDialogShow.value = true
  if (props.planDialogMode == '1') {
    planFrom.planId = undefined
    planFrom.planName = ''
    planFrom.deptId = undefined
    planFrom.remark = ''
    planFrom.planInfo = ''
    planFrom.planList = []
    // getInitPlanList()
  } else {
    extend(planFrom, pick(props.paramData, 'planId', 'deptId', 'deptName', 'planName', 'remark'))
    planFrom.planList = props.paramData.planInfo
    planFrom.planInfo = ''
  }
  nextTick(() => {
    PlanTable.value.getInitPlanList()
    Object.assign(planFrom.planList, PlanTable.value.data.planList)
    // console.log(planFrom.planList)
  })
}
const valueChange = (value) => {
  console.log(value, '====value----')
}
defineExpose({ getdisnListData })
const emit = defineEmits(['save', 'reset'])
const savePlanInfo = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  planFrom.planInfo = JSON.stringify(planFrom.planList)
  ;((await (props.planDialogMode == '1'))
    ? addDisinfectionPlanApi(planFrom)
    : updateDisinfectionPlanApi(planFrom)
  )
    .then((res) => {
      ElMessage({
        message: props.planDialogMode == '1' ? '新增成功' : '修改成功',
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
      console.log('确定停止消杀---需要绑定操作的 ')
      planDialogShow.value = false
    })
    .catch(() => {})
}
const getDeptSimpleList = async () => {
  await getDeptSimpleLisApi(searchFilters as SearchDeviceType)
    .then((res) => {
      deptListDataSearch.push(...res.data)
      deptListDataDialog.value = res.data
    })
    .catch((err) => {
      console.log(err)
    })
}
/** 测试 */
const DialogEditPlan = ref(null)
const editPlan = (item, ind, index) => {
  planType.value = index
  planIndex.value = ind
  // editPlanItem.value = { ...item }
  editPlanItem.startTime = item['Time' + ind]
  editPlanItem.timeLong = item['Timelong' + ind]
  editPlanItem.isValid = item['Valid' + ind]
  // console.log(item, '====iyemm---------', ind, '-----====', editPlanItem)
  nextTick(() => {
    DialogEditPlan.value.setPlanInfo()
  })
}
const handleNodeClick = (data: any) => {
  console.log('nodeclick', data)
}
const freshList = (data) => {
  console.log(data, '====freshList-- 哈哈', planType.value, planFrom.planList)
  console.log(data, planFrom.planList[planType.value])
  Object.assign(planFrom.planList[planType.value], data)
  // planFrom.planList[planType.value] = data
}
</script>
<template>
  <!--表格树内容栏-->
  <!--消杀计划-->
  <ElDialog v-model="planDialogShow" style="max-width: 1200px; min-width: 950px" draggable>
    <template #header>
      <span>{{ props.planDialogMode == '2' ? '编辑' : '新增' }}</span>
    </template>
    <ElForm
      ref="ruleFormRef"
      :rules="planRules"
      :model="planFrom"
      label-width="80px"
      class="demo-ruleForm"
      size="default"
      status-icon
      :inline="true"
      label-position="left"
      close-on-click-modal="false"
    >
      <ElFormItem label="计划名称" prop="planName">
        <ElInput v-model="planFrom.planName" style="width: 180px" />
      </ElFormItem>

      <ElFormItem label="所属机构" prop="deptId">
        <ElTreeSelect
          v-model="planFrom.deptId"
          :data="deptListDataSearch"
          check-strictly
          :props="defaultProps"
          @node-click="handleNodeClick"
          :render-after-expand="false"
          style="width: 180px"
        />
      </ElFormItem>
      <ElFormItem label="" prop="planInfo" style="width: 100%">
        <PlanTab
          ref="PlanTable"
          :param-data="planFrom.planList"
          :planMode="props.planDialogMode"
          @editPlans="editPlan"
        />
        <!-- <div class="px-19 py-10px" style="width: 100%">
          <div class="planList border-1 border-[var(--el-border-color)] border-solid">
            <div v-for="(item, index) in planFrom.planList" :key="index" class="planItem">
              <div v-if="item">
                <p class="text-center text-16px planItem-title bg-grey">{{ item.title }}</p>
                <div class="p-6px planItem-main" v-for="(timeItem, ind) in [1, 2, 3]" :key="ind">
                  <div
                    v-if="item['Time' + timeItem]"
                    class="planItem-main-box flex justify-center items-center"
                    :class="item['Valid' + timeItem] == 1 ? 'bg-success' : 'bg-info'"
                    @click="editPlan(item, timeItem, index)"
                  >
                    <div class="planItem-main-box-con flex justify-center items-center">
                      <div class="absolute w-100px text-center">
                        <p class="text-16px mb-4px text-center">
                          {{ item['Time' + timeItem] }}
                        </p>
                        <p class="text-16px mb-4px text-center mb-10px mt-4px">
                          {{ item['Timelong' + timeItem] }}min
                        </p>
                        <el-tag :type="item['Valid' + timeItem] == 1 ? 'success' : 'info'">
                          {{ item['Valid' + timeItem] == 1 ? '开启' : '关闭' }}</el-tag
                        >
                      </div>
                    </div>
                  </div>
                  <div v-else class="planItem-main-box flex justify-center items-center">
                    <div class="planItem-main-box-con flex justify-center items-center">
                      <el-button type="primary" link @click="editPlan(item, timeItem, index)">
                        <i class="iconfont mr-5px icon-jiahao"></i> 添加计划</el-button
                      >
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div> -->
      </ElFormItem>
      <ElFormItem label="备注" prop="remark" style="width: 92%">
        <el-input type="textarea" :rows="2" placeholder="请输入内容" v-model="planFrom.remark" />
      </ElFormItem>
    </ElForm>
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
    :planIndex="planIndex"
    @save="freshList"
    @valueChange="valueChange"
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
