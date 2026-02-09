<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElRow, ElCol, ElCard, ElSkeleton } from 'element-plus'
import { CountTo } from '@/components/CountTo'
import { useDesign } from '@/hooks/web/useDesign'

import { getstatcountApi } from '@/api/dashboard/analysis'
import type { AnalysisTotalTypes } from '@/api/dashboard/analysis/types'

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('panel')

const loading = ref(true)

const colNum = ref(4)
let totalState = reactive<AnalysisTotalTypes>({
  deviceCount: 0,
  todayDisinfectCount: 0,
  totalDisinfectCount: 0,
  vehicleCount: 0
})
onMounted(() => {
  getCount()
})
const getCount = async () => {
  await getstatcountApi()
    .then((res) => {
      loading.value = false
      totalState = Object.assign(totalState, res?.data || {})
    })
    .catch(() => {})
}

getCount()
</script>

<template>
  <ElRow :gutter="15" justify="space-between" :class="prefixCls">
    <ElCol :xl="colNum" :lg="colNum" :md="12" :sm="12" :xs="24">
      <ElCard shadow="hover" class="mb-20px px-4px py-10px">
        <ElSkeleton :loading="loading" animated :rows="2">
          <template #default>
            <div :class="`${prefixCls}__item flex flex-direction-column items-center`">
              <div>
                <img src="@/assets/imgs/carNum.png" key="1" alt="" class="w-56px" />
              </div>
              <div class="mt-15px mb-10px">
                <CountTo
                  class="text-24px font-600"
                  :start-val="0"
                  :end-val="totalState.vehicleCount"
                  :duration="2600"
                />
                <div :class="`${prefixCls}__item--text text-16px text-gray-500 `">车辆数</div>
              </div>
            </div>
          </template>
        </ElSkeleton>
      </ElCard>
    </ElCol>

    <ElCol :xl="6" :lg="6" :md="12" :sm="12" :xs="24">
      <ElCard shadow="hover" class="mb-20px px-4px py-10px">
        <ElSkeleton :loading="loading" animated :rows="2">
          <template #default>
            <div :class="`${prefixCls}__item flex `">
              <div>
                <img src="@/assets/imgs/equipmentNum.png" key="1" alt="" class="w-56px" />
              </div>
              <div class="flex flex-col justify-between pl-15px">
                <div :class="`${prefixCls}__item--text text-16px text-gray-500 `">设备数</div>
                <CountTo
                  class="text-24px font-700"
                  :start-val="0"
                  :end-val="totalState.deviceCount"
                  :duration="2600"
                />
              </div>
            </div>
          </template>
        </ElSkeleton>
      </ElCard>
    </ElCol>

    <ElCol :xl="6" :lg="6" :md="12" :sm="12" :xs="24">
      <ElCard shadow="hover" class="mb-20px px-4px py-10px">
        <ElSkeleton :loading="loading" animated :rows="2">
          <template #default>
            <div :class="`${prefixCls}__item flex`">
              <div>
                <img src="@/assets/imgs/tadayNum.png" key="1" alt="" class="w-56px" />
              </div>
              <div class="flex flex-col justify-between pl-15px">
                <div :class="`${prefixCls}__item--text text-16px text-gray-500 `">今日消杀数</div>
                <CountTo
                  class="text-24px font-700"
                  :start-val="0"
                  :end-val="totalState.todayDisinfectCount"
                  :duration="2600"
                />
              </div>
            </div>
          </template>
        </ElSkeleton>
      </ElCard>
    </ElCol>

    <ElCol :xl="6" :lg="6" :md="12" :sm="12" :xs="24">
      <ElCard shadow="hover" class="mb-20px px-4px py-10px">
        <ElSkeleton :loading="loading" animated :rows="2">
          <template #default>
            <div :class="`${prefixCls}__item flex`">
              <div>
                <div>
                  <img src="@/assets/imgs/allNum.png" key="1" alt="" class="w-56px" />
                </div>
              </div>
              <div class="flex flex-col justify-between pl-15px">
                <div :class="`${prefixCls}__item--text text-16px text-gray-500`">累计消杀数</div>
                <CountTo
                  class="text-24px font-700"
                  :start-val="0"
                  :end-val="totalState.totalDisinfectCount"
                  :duration="2600"
                />
              </div>
            </div>
          </template>
        </ElSkeleton>
      </ElCard>
    </ElCol>
  </ElRow>
</template>

<style lang="less" scoped>
@prefix-cls: ~'@{namespace}-panel';
.flex-direction-column {
  flex-direction: column;
}
.@{prefix-cls} {
  &__item {
    &--peoples {
      color: #40c9c6;
    }

    &--message {
      color: #36a3f7;
    }

    &--money {
      color: #f4516c;
    }

    &--shopping {
      color: #34bfa3;
    }

    &:hover {
      :deep(.@{namespace}-icon) {
        color: #fff !important;
      }
      .@{prefix-cls}__item--icon {
        transition: all 0.38s ease-out;
      }
      .@{prefix-cls}__item--peoples {
        background: #40c9c6;
      }
      .@{prefix-cls}__item--message {
        background: #36a3f7;
      }
      .@{prefix-cls}__item--money {
        background: #f4516c;
      }
      .@{prefix-cls}__item--shopping {
        background: #34bfa3;
      }
    }
  }
}
</style>
