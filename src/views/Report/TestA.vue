<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElRow, ElCol, ElCard, ElPagination, ElTooltip, ElTag } from 'element-plus'
import { onMounted } from 'vue'
import { getMaxListeners } from 'process'
// 搜索条件
const searchFilters = reactive({
  vehicleNo: '',
  deptId: undefined,
  deviceNo: '',
  startTime: '',
  endTime: '',
  customNo: '',
  pageIndex: 1,
  pageSize: 20,
  range: [] // 日期范围
})
const loading = ref(false)
const dataList = ref([{}])
const totalCount = ref(0)
const defaultProps = {
  children: 'children',
  label: 'deptName',
  value: 'deptId'
}

/**
 *
 **/
onMounted(() => {})
// 获取列表信息
const getList = () => {
  let list = []
}
</script>
<template>
  <div>
    <!--表格树内容栏-->
    <div class="p-16px">
      <div class="tableList">
        <ElRow :gutter="18" justify="space-between">
          <ElCol :xl="6" :lg="6" :md="8" :sm="8" :xs="8" class="mb-20px">
            <ElCard shadow="never" class="mt-20px">
              <template #header>
                <span> 自编号：DD556 </span>
              </template>
              <ElSkeleton :loading="loading" animated>
                <p class="boxText text-14px text-[var(--el-color-info)]"
                  ><i class="icon_left iconfont mr-10px icon-chepai-01"> </i
                  ><span class="boxText_label">车牌号：</span>
                  <span class="text-[var(--el-text-color-primary)]">浙A45F1B</span>
                </p>
                <p class="boxText text-14px text-[var(--el-color-info)]"
                  ><i class="icon_left iconfont mr-10px icon-jigou-01"> </i
                  ><span class="boxText_label">机构名称：</span>
                  <span class="text-[var(--el-text-color-primary)]">
                    上海巴士第六公共交通有限公司</span
                  >
                </p>
                <div class="boxText text-14px text-[var(--el-color-info)]"
                  ><i class="icon_left iconfont mr-10px icon-jinghua-01"> </i
                  ><span class="boxText_label">净化设备：</span>
                  <span class="text-[var(--el-text-color-primary)]"
                    >86026806545455
                    <ElTag type="success" size="small">在线</ElTag>
                    <el-tooltip placement="top" effect="light">
                      <template #content>
                        <div class="tooltipText p-10px text-12px text-[var(--el-color-info)]">
                          <span class="tooltipText_text">AQI: <b>140</b> </span>
                          <span class="tooltipText_text">温度: <b>20</b> </span>
                          <span class="tooltipText_text">湿度: <b>54</b> </span>
                        </div>
                      </template>
                      <i class="icon_right iconfont mr-10px icon-gengduo"> </i>
                    </el-tooltip>
                    <!-- <ElTag
                      :type="scope.row.deviceStatus.online === true ? 'success' : 'warning'"
                      size="small"
                      >{{ scope.row.deviceStatus.online === true ? '在线' : '离线' }}</ElTag
                    > content -->
                  </span>
                </div>
                <div class="boxText text-14px text-[var(--el-color-info)]"
                  ><i class="icon_left iconfont mr-10px icon-xiaosha-01"> </i
                  ><span class="boxText_label">消杀设备：</span>
                  <span class="text-[var(--el-text-color-primary)]"
                    >2210183302250
                    <ElTag type="success" size="small">在线</ElTag>
                    <el-tooltip placement="bottom" effect="light">
                      <template #content>
                        <div class="p-10px">
                          <p class="tooltipText text-12px text-[var(--el-color-info)]">
                            <span class="tooltipText_label"> 其他消杀设备号：</span>
                            <span class="text-[var(--el-text-color-primary)]"> 221018330042 </span
                            ><ElTag type="success" size="small">在线</ElTag>
                          </p>
                          <p class="tooltipText text-12px text-[var(--el-color-info)]"
                            ><span class="tooltipText_label">上次消杀时间：</span>
                            <span class="text-[var(--el-text-color-primary)]">
                              2023-02-12 12:18:10</span
                            >
                          </p>
                          <p class="tooltipText text-12px text-[var(--el-color-info)]"
                            ><span class="tooltipText_label">上次消杀时长:</span>
                            <span class="text-[var(--el-text-color-primary)]"> 12分钟 </span>
                          </p>
                        </div>
                      </template>
                      <i class="icon_right iconfont mr-10px icon-gengduo"> </i>
                    </el-tooltip>
                    <!-- <ElTag
                      :type="scope.row.deviceStatus.online === true ? 'success' : 'warning'"
                      size="small" 
                      >{{ scope.row.deviceStatus.online === true ? '在线' : '离线'  }}</ElTag
                    > -->
                  </span>
                </div>
              </ElSkeleton>
            </ElCard>
          </ElCol>
          <!-- 
          <ElCol v-for="item in dataList" :key="`team-${item.name}`" :span="6" class="mb-20px">
            <div class="flex items-center">
              <Icon :icon="item.icon" class="mr-10px" />
              <ElLink type="default" :underline="false">
                {{ item.name }}
              </ElLink>
            </div>
          </ElCol> 
          -->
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
:deep(.el-card) {
  border: none;
}
.boxText {
  position: relative;
  line-height: 22px;
  padding-left: 30px;
  margin-bottom: 5px;
  i {
    position: absolute;
    top: 1.5px;
    color: var(--el-color-info);
  }
  .icon_left {
    left: 0;
  }
  .icon_right {
    right: 0;
  }
  &_label {
    min-width: 60px;
  }
}
.tooltipText {
  line-height: 20px;
  &_label {
    display: inline-block;
    min-width: 80px;
    text-align: right;
    margin-right: 5px;
  }
  &_text {
    display: inline-block;
    margin-right: 15px;
    b {
      font-style: normal;
      font-weight: 400;
      color: var(--el-color-black);
    }
  }
}
.EqInfo {
  height: 26px;
  width: 100%;
  background: #f9f9f9;
  border-radius: 4px;
  color: var(--el-color-info);
}
</style>
<!--<div :class="[classNameA, {classNameB : condition}]">

 钩织视频教学 内容居多
    【超级会员V1】通过百度网盘分享的文件：00-图解+电子…
链接:https://pan.baidu.com/s/1OD7qCODBbjuBWsQ1uztEMw?pwd=3sda 
复制这段内容打开「百度网盘APP 即可获取」
</div> -->
