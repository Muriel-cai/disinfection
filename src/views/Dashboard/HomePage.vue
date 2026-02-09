<script setup lang="ts">
import { ref, reactive, onMounted, Ref, nextTick, onDeactivated } from 'vue'
import HomePanelGroup from './components/HomePanelGroup.vue'
import {
  ElTable,
  ElTableColumn,
  ElTag,
  ElRow,
  ElCol,
  ElCard,
  ElSkeleton,
  ElProgress
} from 'element-plus'
import { Echart } from '@/components/Echart'
import { pieOptions, barOptions, lineOptions } from './homepage-echartdata'
import pieChart from './components/pieChart.vue'
import radarChart from './components/radarChart.vue'
// import { mapOptions, mapDataList } from './echartMap'
// import chinaJson from '@/assets/json/china.json
import {
  getUserAccessSourceApi,
  getWeeklyUserActivityApi,
  getRealreclistApi
} from '@/api/dashboard/analysis'
import { set } from 'lodash-es'
import * as echarts from 'echarts'
import { EChartsOption } from 'echarts'

const loading = ref(true)
const tableDataList = ref()
const informationTable: Ref<HTMLElement | any> = ref(null) //表格实例
const timer = ref(0)
const timer1 = ref(0)
const timer2 = ref(0)
const percentage = ref()
const AqiPercentage = ref()
const hasDisinf = ref(true) // 是否有消杀设备
const hasPurif = ref(true) // 是否有净化设备
const airQuality = reactive({
  temp: '22.3',
  humi: '22',
  pm25: '43'
})

const position = { top: 50, bottom: 30, left: 50, right: 50 }
const color = ['#73DEB3', '#73A0FA', '#7585A2', '#F7C739', '#9E7272', '#EB7E65']
const AirProportion = [
  {
    value: 88,
    name: '优'
  },
  {
    value: 8,
    name: '良'
  },
  {
    value: 5,
    name: '轻度污染'
  },
  {
    value: 1,
    name: '中度污染'
  },
  {
    value: 1,
    name: '重度污染'
  },
  {
    value: 1,
    name: '严重污染'
  }
]
let AirProportionLData = ref<string[]>([])
let AirProportionTotal = 0
AirProportion.map((item) => {
  AirProportionLData.value.push(item.name)
  AirProportionTotal += Number(item.value)
})
let AirProportionLegend = {
  orient: 'vertical',
  itemWidth: 8,
  itemHeight: 8,
  top: 'center',
  right: 50,
  textStyle: {
    align: 'right',
    verticalAlign: 'middle',
    fontSize: 12,
    rich: {
      name: {
        verticalAlign: 'right',
        align: 'left',
        width: 60,
        fontSize: 12
      },
      value: {
        fontSize: 12
      },
      rate: {
        fontSize: 12
      }
    }
  },
  data: AirProportionLData.value,
  formatter: (name) => {
    // console.log(name, '====jdjjd0', AirProportion.length)
    if (AirProportion.length) {
      const item = AirProportion.filter((item) => item.name === name)[0]
      // console.log(item, '==444')
      let percent = ((item.value / AirProportionTotal) * 100).toFixed(1)
      return `{name|${name}}{rate| ${percent}%}`
      //{value| ${item.value}}
    }
  }
}
const seriesData = reactive([
  {
    radius: ['45%', '68%'],
    center: ['25%', '50%'],
    hoverAnimation: false,
    color: ['#73DEB3', '#73A0FA', '#7585A2', '#F7C739', '#9E7272', '#EB7E65'],
    data: AirProportion,
    label: {
      normal: {
        show: false
      }
    },
    labelLine: {
      show: false
    }
  }
])
/**空气质量分析 */

let airAnalysisData = reactive([
  {
    data: [109, 26, 0.2, 100, 0, 35],
    name: '最低值'
  },
  {
    data: [509, 506, 0.5, 800, 46, 80],
    name: '最高值'
  }
])
//
onMounted(() => {
  getUserAccessSource()
  getWeeklyUserActivity()
  getRealreclist()
  timer1.value = window.setTimeout(function () {
    scroll(informationTable.value.$refs.bodyWrapper) //设置滚动
  }, 1000)
  timer.value = window.setInterval(function () {
    // 其他定时执行的方法
    getRealreclist()
  }, 120000)
  percentage.value = (50 / 500).toFixed(2)
  AqiPercentage.value = 50
})

// 今日消杀情况--
let todaydisinfect = reactive({
  disinfectCount: 0,
  vehicleCount: 0
})

const pieOptionsData = reactive<EChartsOption>(pieOptions) as EChartsOption
const getUserAccessSource = async () => {
  const res = await getUserAccessSourceApi().catch(() => {})
  if (res) {
    loading.value = false
    todaydisinfect.vehicleCount = res.data.vehicleCount
    todaydisinfect.disinfectCount = res.data.disinfectCount
    // console.log(todaydisinfect, '===')
    let notxS = res.data.vehicleCount - res.data.disinfectCount,
      percent = res.data.disinfectCount / res.data.vehicleCount
    set(pieOptionsData, 'title', [
      {
        show: false,
        // text: '标题',
        textStyle: {
          fontSize: 18,
          color: 'black'
        },
        left: '2%'
      },
      {
        text: '消杀进度',
        subtext: percent.toFixed(0) + '%',
        textStyle: {
          fontSize: 14,
          color: '#666',
          fontWeight: 'normal'
        },
        subtextStyle: {
          fontSize: 28,
          color: '#666',
          fontWeight: 'bold'
        },
        textAlign: 'center',
        x: '48.5%',
        y: '35.5%'
      }
    ])
    set(pieOptionsData, 'legend', [
      {
        show: true,
        orient: 'horizontal',
        x: 'center',
        bottom: '8%',
        data: ['已完成', '未完成'],
        textStyle: {
          fontSize: '12px',
          color: '#333' // 图例文字颜色
        }
      }
    ])
    set(pieOptionsData, 'color', ['#448EF7', '#E5E5E5'])
    set(pieOptionsData, 'series', [
      {
        name: '',
        type: 'pie',
        radius: ['56%', '65%'],
        center: ['50%', '45%'],
        label: {
          normal: {
            show: false,
            formatter: function (parms) {
              return parms.data.name + '： ' + parms.data.value + '辆'
            }
          }
        },
        data: [
          { value: res.data.disinfectCount, name: '已完成' },
          { value: notxS, name: '未完成' }
        ]
      }
    ])
  }
}
const indicator = [
  { name: 'CHO2', max: 1000 },
  { name: 'PM2.5', max: 1000 },
  { name: 'TVOC', max: 1 },
  { name: 'CO2', max: 5000 },
  { name: '温度', max: 100 },
  { name: '湿度', max: 100 }
]
const barOptionsData = reactive<EChartsOption>(barOptions) as EChartsOption

//周活跃量
const getWeeklyUserActivity = async () => {
  await getWeeklyUserActivityApi()
    .then((res) => {
      if (res) {
        set(barOptionsData, 'xAxis', [{ minInterval: 10, data: res.data.map((v) => v.statDate) }])
        set(barOptionsData, 'yAxis', [
          {
            minInterval: 1,
            min: 1
          }
        ])
        set(barOptionsData, 'series', [
          {
            name: '消杀数量',
            data: res.data.map((v) => v.disinfectCount),
            type: 'bar',
            barWidth: '30%',
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 1, color: 'rgba(82, 180, 249, 0.15)' },
                { offset: 0, color: 'rgba(82, 180, 249, 0.8)' }
              ])
            }
          }
        ])
      }
    })
    .catch(() => {})
}

// 最新消杀情况
const getRealreclist = async () => {
  let data = { pageSize: 20 }
  await getRealreclistApi(data)
    .then((res) => {
      console.log(res)
      tableDataList.value = res.data
    })
    .catch(() => {})
}
const scroll = (tableBody: any) => {
  let isScroll = true //滚动
  const tableDom = tableBody.getElementsByClassName('el-scrollbar__wrap')[0]

  //鼠标放上去，停止滚动；移开，继续滚动
  tableDom.addEventListener('mouseover', () => {
    isScroll = false
  })

  tableDom.addEventListener('mouseout', () => {
    isScroll = true
  })
  timer2.value = window.setInterval(function () {
    if (isScroll) {
      tableDom.scrollTop += 3 //设置滚动速度
      if (tableDom.clientHeight + tableDom.scrollTop == tableDom.scrollHeight) {
        tableDom.scrollTop = 0
      }
    }
  }, 150)
}
onDeactivated(() => {
  //离开当前组件的生命周期执行的方法
  window.clearInterval(timer.value)
  window.clearInterval(timer1.value)
  window.clearInterval(timer2.value)
  window.removeEventListener('scroll', tableDom, true)
})
const parentMethod = () => {}
</script>

<template>
  <HomePanelGroup />
  <!-- <el-row :gutter="15">
    <el-col :xl="12" :lg="12" :md="24" :sm="24" :xs="24">
      <ElCard shadow="hover" class="mb-20px">
        <div id="main" class="map" ref="mapDom" style="width: 100%; height: 600px"> </div>
      </ElCard> 
    </el-col>
  </el-row> -->
  <ElRow :gutter="20" justify="space-between">
    <ElCol :xl="12" :lg="12" :md="24" :sm="24" :xs="24">
      <ElCard shadow="hover" class="mb-20px">
        <template #header> 今日消杀清况 </template>
        <ElRow :gutter="0" justify="space-between">
          <ElCol :xl="7" :lg="7" :md="8" :sm="8" :xs="8">
            <div class="situationBox">
              <p class="situationBox_text">今日消杀车辆</p>
              <p class="situationBox_num">00</p>
            </div>
          </ElCol>
          <ElCol :xl="7" :lg="7" :md="8" :sm="8" :xs="8">
            <div class="situationBox">
              <p class="situationBox_text">今日未消杀车辆</p>
              <!-- <p class="situationBox_num"> {{ todaydisinfect.disinfectCount }}<span class="unit">辆</span></p> -->
            </div>
          </ElCol>
          <ElCol :xl="10" :lg="10" :md="8" :sm="8" :xs="8">
            <Echart :options="pieOptionsData" :height="220" />
          </ElCol>
        </ElRow>
      </ElCard>
    </ElCol>
    <ElCol :xl="12" :lg="12" :md="24" :sm="24" :xs="24">
      <ElCard shadow="hover" class="mb-20px">
        <template #header> 历史消杀清况 </template>
        <ElSkeleton :loading="loading" animated>
          <Echart :options="barOptionsData" :height="220" />
        </ElSkeleton>
      </ElCard>
    </ElCol>
    <!--净化信息-->
    <ElCol :span="24">
      <ElRow :gutter="18" justify="space-between">
        <ElCol :xl="8" :lg="8" :md="8" :sm="8" :xs="8">
          <ElCard shadow="hover" class="mb-20px">
            <template #header> 当前空气质量检测 </template>
            <ElSkeleton :loading="loading" animated>
              <div
                style="
                  min-height: 240px;
                  display: flex;
                  align-items: center;
                  justify-items: space-between;
                  justify-content: space-around;
                "
              >
                <div>
                  <div class="mb-15px pl-20px">
                    <p class="point temp text-14px text-[var(--el-color-info)]">温度</p>
                    <span class="text-25px" style="font-family: PingFangSC-Regular"
                      >{{ airQuality.temp }}
                      <i class="text-16px" style="font-style: normal">°C</i></span
                    >
                  </div>
                  <div class="mb-15px pl-20px">
                    <p class="point humi text-14px text-[var(--el-color-info)]">湿度</p>
                    <span class="text-25px"
                      >{{ airQuality.humi }}
                      <i class="text-16px" style="font-style: normal">%</i></span
                    >
                  </div>
                  <div class="mb-15px pl-20px">
                    <p class="point pm25 text-14px text-[var(--el-color-info)]">PM2.5</p>
                    <span class="text-25px"
                      >{{ airQuality.pm25 }}
                      <i class="text-16px" style="font-style: normal">ug/m³</i></span
                    >
                  </div>
                </div>
                <div>
                  <el-progress
                    type="dashboard"
                    :percentage="percentage"
                    :width="180"
                    :stroke-width="15"
                  >
                    <span class="percentage-label">平均浓度</span>
                    <span class="percentage-value">{{ AqiPercentage }} <i>ug/m³</i></span>
                  </el-progress>
                  <p class="text-center flex items-center justify-center">
                    当前空气质量 <ElTag size="small" type="success" class="ml-5px">优</ElTag></p
                  >
                </div>
              </div>
            </ElSkeleton>
          </ElCard>
        </ElCol>
        <ElCol :xl="8" :lg="8" :md="8" :sm="8" :xs="8">
          <ElCard shadow="hover" class="mb-20px">
            <template #header> 空气质量占比 </template>
            <ElSkeleton :loading="loading" animated>
              <div class="charts-box" style="height: 240px">
                <pie-chart
                  :seriesData="seriesData"
                  :color="color"
                  :id="'temperature'"
                  :position="position"
                  :legend="AirProportionLegend"
                  @parentMethod="parentMethod"
                />
              </div>
            </ElSkeleton>
          </ElCard>
        </ElCol>
        <ElCol :xl="8" :lg="8" :md="8" :sm="8" :xs="8">
          <ElCard shadow="hover" class="mb-20px">
            <template #header> 空气质量分析 </template>
            <ElSkeleton :loading="loading" animated>
              <div class="charts-box" style="height: 240px">
                <radar-chart
                  :seriesData="airAnalysisData"
                  :color="['#5B8FF9', '#5AD8A6']"
                  :position="position"
                  :indicator="indicator"
                  :legendData="['最低值', '最高值']"
                  :id="'airAnalysis'"
                />
              </div>
            </ElSkeleton>
          </ElCard>
        </ElCol>
      </ElRow>
    </ElCol>
    <ElCol :span="24">
      <ElCard shadow="hover" class="mb-20px">
        <template #header> 实时信息</template>
        <ElSkeleton :loading="loading" animated :rows="4">
          <div class="border-1 border-solid border-[var(--table-border-color)]">
            <ElTable
              :data="tableDataList"
              v-loading="loading"
              ref="informationTable"
              rowKey="id"
              height="300"
              element-loading-text="加载中"
              class="listTable"
              :header-cell-style="{
                background: 'var(--table-header-bg-color)',
                color: 'var(--el-text-color-primary)'
              }"
            >
              <ElTableColumn
                prop="customNo"
                label="自编号"
                type="customNo"
                header-align="center"
                align="center"
                width="150"
              />
              <ElTableColumn
                prop="vehicleNo"
                label="车牌号"
                minWidth="150"
                show-overflow-tooltip
                header-align="center"
                align="center"
              />
              <ElTableColumn
                prop="deptName"
                label="机构名称"
                minWidth="180"
                show-overflow-tooltip
                header-align="center"
                align="center"
              />
              <ElTableColumn
                prop="lineNo"
                label="路线"
                minWidth="120"
                show-overflow-tooltip
                header-align="center"
                align="center"
              />
              <ElTableColumn
                prop="status"
                width="80"
                label="消杀状态"
                header-align="center"
                align="center"
              >
                <template #default="scope">
                  <ElTag :type="scope.row.status === 0 ? 'success' : 'warning'" size="small">{{
                    scope.row.status === 0 ? '成功' : '失败'
                  }}</ElTag>
                </template>
              </ElTableColumn>
              <ElTableColumn
                prop="disinfectTime"
                minWidth="150"
                show-overflow-tooltip
                label="消杀时间"
                header-align="center"
                align="center"
              />
            </ElTable>
          </div>
        </ElSkeleton>
      </ElCard>
    </ElCol>
  </ElRow>
</template>
<style scoped lang="less">
.situationBox {
  height: 80%;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  border-right: 1px dashed #ddd;
  justify-content: center;
  margin-top: 10%;
  &_text {
    font-size: 16px;
    color: var(--el-color-info);
    letter-spacing: 0;
    font-weight: 400;
    line-height: 24px;
  }
  &_num {
    font-size: 24px;
    color: #1f1f1f;
    letter-spacing: 0;
    font-weight: 600;
    line-height: 34px;
    .unit {
      font-size: 12px;
      color: var(--el-color-info);
      letter-spacing: 0;
      font-weight: 400;
    }
  }
}
.percentage-label {
  display: block;
  margin-top: 5px;
  font-size: 14px;
  color: var(--el-color-info);
  line-height: 22px;
  font-weight: 400;
}
.percentage-value {
  display: block;
  font-size: 26px;
  color: var(--el-color-black);
  line-height: 28px;
  font-weight: 500;
  i {
    font-style: normal;
    font-size: 12px;
  }
}
.point {
  position: relative;
  margin-bottom: 5px;
  &::before {
    position: absolute;
    content: '';
    display: block;
    width: 5px;
    height: 5px;
    left: -12px;
    top: 5px;
    border-radius: 50%;
  }
}
.temp::before {
  background: var(--el-color-warning-light-3);
}
.humi::before {
  background: var(--el-color-primary-light-3);
}
.pm25::before {
  background: var(--el-color-success-light-3);
}
</style>
