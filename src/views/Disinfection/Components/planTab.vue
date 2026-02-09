<script setup lang="ts">
import { reactive, onMounted, PropType, ref, defineExpose, nextTick } from 'vue'
import { ElButton, ElTag } from 'element-plus'
import { extend, pick } from 'lodash'
const props = defineProps({
  paramData: {
    type: Object as PropType<any>,
    default: () => {}
  },
  planMode: {
    type: String,
    default: () => '1' // 1：新增 2：修改
  }
})

let data = reactive({
  planList: []
  // planType: undefined,
})
// const planType = ref()
// const planIndex = ref()
// const editPlanItem = reactive({
//   startTime: '',
//   timeLong: '',
//   isValid: ''
// })

// onMounted(() => {
//   getInitPlanList()
// })
const getInitPlanList = () => {
  // console.log(props.planMode == '1', '===props.paramData子组件', props.planMode)
  if (props.planMode == '1') {
    let weekName = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    let list = []
    for (var i = 0; i < 7; i++) {
      let planItem = {
        title: weekName[i],
        Week: i + 1,
        Count: 3,
        Time1: '',
        Valid1: '0', //0 ：停用 1 ：启用
        Timelong1: 0,
        Time2: '',
        Valid2: '0',
        Timelong2: 0,
        Time3: '',
        Valid3: '0',
        Timelong3: 0
      }
      list.push(planItem)
      data.planList = list
      emits('valueChange', data.planList)
    }
  } else {
    data.planList = props.paramData
  }
}

/**
 * 消杀计划
 */

const emits = defineEmits(['editPlans', 'valueChange'])

const editPlan = (item, ind, index) => {
  // planType.value = index
  // planIndex.value = ind
  // editPlanItem.startTime = item['Time' + ind]
  // editPlanItem.timeLong = item['Timelong' + ind]
  // editPlanItem.isValid = item['Valid' + ind]
  console.log(item, ind, index, '====编辑计划')
  emits('editPlans', item, ind, index)
  // console.log(item, '====iyemm---------', ind, '-----====', editPlanItem)
  // nextTick(() => {
  //   DialogEditPlan.value.setPlanInfo()
  // })
}
defineExpose({ getInitPlanList, data })
</script>
<template>
  <!--表格树内容栏-->
  <!--消杀计划-->

  <div class="px-19 py-10px" style="width: 100%">
    <div class="planList border-1 border-[var(--el-border-color)] border-solid">
      <div v-for="(item, index) in data.planList" :key="index" class="planItem">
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
                  <i class="iconfont mr-5px icon-jiahao"></i> 添加计划
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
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
