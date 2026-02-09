<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElRow, ElCol, ElCard, ElPagination } from 'element-plus'
import { onMounted } from 'vue'

const searchFilters = reactive({
  vehicleNo: '',
  deptId: undefined,
  deviceNo: '',
  startTime: '',
  endTime: '',
  customNo: '',
  pageIndex: 1,
  pageSize: 20,
  range: []
})
/**   */
const loading = ref(false)
// const dataList = ref([{}])
const totalCount = ref(0)
// const defaultProps = {
//   children: 'children',
//   label: 'deptName',
//   value: 'deptId'
// }
onMounted(() => {})
</script>

<template>
  <div>
    <!--表格树内容栏-->
    <div class="bg-[var(--el-color-white)] p-16px">
      <div class="">
        <ElRow :gutter="18" justify="space-between">
          <ElCol :span="6" class="mb-20px">
            <ElCard shadow="never" class="mt-20px">
              <template #header>
                <span> 自编号：DD789</span>
              </template>
              <ElSkeleton :loading="loading" animated>
                <p class="boxText text-14px text-[var(--el-color-info)]"
                  ><i class="iconfont mr-10px icon-chepai-01"> </i
                  ><span class="boxText_label">车牌号:</span>
                  <span class="text-[var(--el-text-color-primary)]">浙A5F12G7</span>
                </p>
                <p class="boxText text-14px text-[var(--el-color-info)]"
                  ><i class="iconfont mr-10px icon-jigou-01"> </i
                  ><span class="boxText_label">机构名称:</span>
                  <span class="text-[var(--el-text-color-primary)]">
                    上海巴士第三公共交通有限公司</span
                  >
                  <!-- <el-tooltip content="上海巴士第三公共交通有限公司 " placement="top" /> -->
                </p>
                <div class="boxText text-14px text-[var(--el-color-info)]"
                  ><i class="iconfont mr-10px icon-jinghua-01"> </i
                  ><span class="boxText_label">净化设备0123</span>
                  <span class="text-[var(--el-text-color-primary)]">860268065722979</span>
                </div>
              </ElSkeleton>
            </ElCard>
          </ElCol>
          <!-- <ElCol v-for="item in dataList" :key="`team-${item.name}`" :span="6" class="mb-20px">
                <div class="flex items-center">
                  <Icon :icon="item.icon" class="mr-10px" />
                  <ElLink type="default" :underline="false">
                    {{ item.name }}
                  </ElLink>
                </div>
              </ElCol> -->
        </ElRow>
      </div>

      <div class="mb-10px mt-15px flex justify-end">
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
  </div>
</template>

<style lang="less" scoped>
.boxText {
  position: relative;
  line-height: 22px;
  padding-left: 30px;
  i {
    position: absolute;
    top: 1.5px;
    left: 0;
  }
  span {
    display: inline-block;
  }
  &_label {
    min-width: 60px;
  }
}
</style>
