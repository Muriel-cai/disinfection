<script setup lang="ts">
import { ElDialog, ElRow, ElCol, ElTag } from 'element-plus'
import { reactive, onMounted, computed, PropType, ref, defineExpose } from 'vue'
import { checkArray } from '@/utils'
const dialogShow = ref(false)

const props = defineProps({
  paramData: {
    type: Object as PropType<any>,
    default: () => {}
  }
})
const AQIArr = reactive([0, 50, 100, 150, 200, 300, 500])
const TempArr = reactive([-50, 16, 29, 100])
const HumiArr = reactive([0, 40, 70, 100])
const CO2Arr = reactive([0, 1000, 2000, 5000])
const pm25Arr = reactive([0, 35, 75, 115, 150, 250])
const AQITap = reactive(['优', '良', '轻度污染', '中度污染', '重度污染', '严重污染'])
const TempTap = reactive(['寒冷', '适宜', '炎热'])
const HumiTap = reactive(['干燥', '适宜', '潮湿'])
const CO2Tap = reactive(['清新', '浑浊', '滞闷'])

const AQIlevel = computed(() => {
  return function (num, arr) {
    const number = checkArray(arr, num)
    console.log(`${number}`, '==7777number')
    return `${number}`
  }
})
onMounted(() => {
  // getdisnList()
})
const setDialog = () => {
  // console.log('---setDialog--00', props.paramData)
  dialogShow.value = true
  // getBaseparams()
}

defineExpose({ setDialog })
</script>
<template>
  <!--表格树内容栏-->
  <!--消杀记录-->
  <ElDialog v-model="dialogShow" width="850" draggable>
    <template #header>
      <span>净化详情</span>
    </template>
    <div class="bg-[var(--el-color-white)] p-16px">
      <div class="mb-20px">
        <el-row class="mb-10px">
          <el-col :span="8">
            <p class="textInfo"
              >自编号：
              <span class="text-[var(--el-color-info)]">{{ props.paramData.customNo }} </span></p
            >
          </el-col>
          <el-col :span="8">
            <p class="textInfo"
              >车牌号：<span class="text-[var(--el-color-info)]">{{
                props.paramData.vehicleNo
              }}</span>
            </p>
          </el-col>
          <el-col :span="8">
            <p class="textInfo"
              >设备状态：<span class="text-[var(--el-color-info)]">
                <ElTag
                  v-if="props.paramData.deviceNo != ''"
                  :type="props.paramData.online === true ? 'success' : 'warning'"
                  size="small"
                  >{{ props.paramData.online === true ? '在线' : '离线' }}</ElTag
                >
                <ElTag v-else size="small" type="info">--</ElTag>
              </span>
            </p>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <p class="textInfo"
              >设备版本号：
              <span class="text-[var(--el-color-info)]">{{ props.paramData.version }}</span>
            </p>
          </el-col>
          <el-col :span="8">
            <p class="textInfo"
              >ICCID：<span class="text-[var(--el-color-info)]">
                {{ props.paramData.iccid }}
              </span></p
            >
          </el-col>
          <el-col :span="8">
            <p class="textInfo"
              >IMEI：
              <span class="text-[var(--el-color-info)]">{{ props.paramData.imei }}</span>
            </p>
          </el-col>
        </el-row>
      </div>
      <div class="mb-20px">
        <h1 class="mb-10px title flex justify-between items-center">
          空气各项指数
          <p class="textInfo">
            <span class="text-[var(--el-color-info)]">{{ props.paramData.activeTime }}</span>
          </p>
        </h1>
        <el-row class="mb-10px border-solid border-gray-300 border-1px">
          <el-col :span="8">
            <div class="airBox">
              <p>空气质量指数</p>
              <p
                class="valueP text-18px"
                :class="'levelcolor' + AQIlevel(props.paramData.AQI, AQIArr)"
                >{{ props.paramData.AQI }}</p
              >
              <p
                ><span class="stateTip" :class="'level' + AQIlevel(props.paramData.AQI, AQIArr)">{{
                  AQITap[AQIlevel(props.paramData.AQI, AQIArr)]
                }}</span></p
              >
            </div>
          </el-col>
          <el-col :span="8">
            <div class="airBox">
              <p>温度(°C)</p>
              <p
                class="valueP text-18px"
                :class="'tempcolor' + AQIlevel(props.paramData.Temp, TempArr)"
                >{{ props.paramData.Temp }}</p
              >
              <p
                ><span class="stateTip" :class="'temp' + AQIlevel(props.paramData.Temp, TempArr)">{{
                  TempTap[AQIlevel(props.paramData.Temp, TempArr)]
                }}</span></p
              >
            </div>
          </el-col>
          <el-col :span="8">
            <div class="airBox border-n">
              <p>湿度(%)</p>
              <p
                class="valueP text-18px"
                :class="'humicolor' + AQIlevel(props.paramData.Humi, HumiArr)"
                >{{ props.paramData.Humi }}</p
              >
              <p
                ><span class="stateTip" :class="'humi' + AQIlevel(props.paramData.Humi, HumiArr)">{{
                  HumiTap[AQIlevel(props.paramData.Humi, HumiArr)]
                }}</span></p
              >
            </div>
          </el-col>
          <el-col :span="8">
            <div class="airBox border-t">
              <p>PM2.5(ug/m³)</p>
              <p
                class="valueP text-18px"
                :class="'levelcolor' + AQIlevel(props.paramData.PM25, pm25Arr)"
                >{{ props.paramData.PM25 }}</p
              >
              <p
                ><span
                  class="stateTip"
                  :class="'level' + AQIlevel(props.paramData.PM25, pm25Arr)"
                  >{{ AQITap[AQIlevel(props.paramData.PM25, pm25Arr)] }}</span
                ></p
              >
            </div>
          </el-col>
          <el-col :span="8">
            <div class="airBox border-t">
              <p>CO2(PPM)</p>
              <p
                class="valueP text-18px"
                :class="'levelcolor' + AQIlevel(props.paramData.CO2, CO2Arr)"
                >{{ props.paramData.CO2 }}</p
              >
              <p
                ><span class="stateTip" :class="'level' + AQIlevel(props.paramData.CO2, CO2Arr)">{{
                  CO2Tap[AQIlevel(props.paramData.CO2, CO2Arr)]
                }}</span></p
              >
            </div>
          </el-col>
          <el-col :span="8">
            <div class="airBox border-t border-n">
              <p>TVOC(mg/m³)</p>
              <p
                class="valueP text-18px"
                :class="props.paramData.TVOC < 0.6 ? 'levelcolor0' : 'levelcolor4'"
                >{{ props.paramData.TVOC }}</p
              >
              <p
                ><span class="stateTip" :class="props.paramData.TVOC < 0.6 ? 'level0' : 'level4'">
                  {{ props.paramData.TVOC < 0.6 ? '符合标准' : '含量超标' }}</span
                ></p
              >
            </div>
          </el-col>
        </el-row>
      </div>
    </div>
  </ElDialog>
</template>
<style scoped lang="less">
.airBox {
  padding: 15px;
  text-align: center;
  border-right: 1px solid var(--border-color);
}

.border-t {
  border-right: 1px solid var(--border-color);
}

.border-n {
  border-right: none;
}

.airBox p {
  margin: 2px 0;
}

.stateTip {
  display: inline-block;
  height: 20px;
  padding: 0 6px;
  font-size: 12px;
  font-weight: 400;
  line-height: 20px;
  color: #fff;
  border-radius: 3px;
}

.tempcolor0 {
  color: #7d9ff3;
}

.tempcolor1 {
  color: #07c160;
}

.tempcolor2 {
  color: #efc957;
}

.humicolor0 {
  color: #efc957;
}

.humicolor1 {
  color: #07c160;
}

.humicolor2 {
  color: #7d9ff3;
}

.temp0 {
  background: #7d9ff3;
}

.temp1 {
  background: #07c160;
}

.temp2 {
  background: #efc957;
}

.humi0 {
  background: #efc957;
}

.humi1 {
  background: #07c160;
}

.humi2 {
  background: #7d9ff3;
}

.levelcolor0 {
  color: #07c160;
}

.levelcolor1 {
  color: #7d9ff3;
}

.levelcolor2 {
  color: #78849f;
}

.levelcolor3 {
  color: #efc957;
}

.levelcolor4 {
  color: #dd846b;
}

.levelcolor5 {
  color: #754644;
}

.level0 {
  background: #07c160;
}

.level1 {
  background: #7d9ff3;
}

.level2 {
  background: #78849f;
}

.level3 {
  background: #efc957;
}

.level4 {
  background: #dd846b;
}

.level5 {
  background: #754644;
}
</style>
