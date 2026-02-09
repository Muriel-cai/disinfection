<script setup lang="ts">
import AMapLoader from '@amap/amap-jsapi-loader'
import {
  reactive,
  onMounted,
  PropType,
  ref,
  defineExpose,
  shallowRef,
  defineComponent,
  nextTick
} from 'vue'
import { ElButton, ElDialog, ElPopconfirm, ElMessageBox, ElMessage, ElPopover } from 'element-plus'
import { getVehicleInfoApi } from '@/api/disinfection/vehicledevice'
import { DisinfectionType } from '@/api/disinfection/vehicledevice/types'

import '@vuemap/vue-amap/dist/style.css'
import { lazyAMapApiLoaderInstance } from '@vuemap/vue-amap'

import { Edit } from '@element-plus/icons-vue'
// import { propTypes } from '@/utils/propTypes'
import iconTeam from '@/assets/imgs/gongjiao.png'
// import { reverse } from 'lodash'
// import { extend, pick } from 'lodash'
const props = defineProps({
  paramData: {
    type: Object as PropType<any>,
    default: () => {}
  },
  deviceNo: {
    type: String,
    default: () => ''
  }
})
// const myMap = shallowRef(null)
let dialogDetailedShow = ref(false)
const popoverVisible = ref(false)
const deviceInfo = reactive({})
const address = ref()

//
const polyType = reactive({
  strokeColor: '#0054a6', //线颜色
  strokeOpacity: 0.3, //线透明度
  strokeWeight: 2, //线宽
  fillColor: '#409eff', //填充色
  fillOpacity: 0.3, //填充透明度
  // strokeStyle还支持 solid
  strokeStyle: 'dashed',
  strokeDasharray: [10, 10],
  fillColor: '#1791fc',
  zIndex: 50
  // strokeDasharray: [30,10],
})
const circle = reactive({
  draggable: false,
  edit: false,
  circleCenter: [120.10330352472714, 30.339585375122503],
  radius: 100
})
// const layer = {
//   circleCenter: [120.10330352472714, 30.339585375122503],
//   radius: 500
// }
// 初始化地图
/** 地图实例  （shallowRef：如果有一个对象数据，后续功能不会修改该对象中的属性，而是生新的对象来替换） */
const myMap = shallowRef(null)
/** 地图中心点（默认） */
const center = reactive([])
const arr = reactive([])
/** 地图缩放级别（默认） */
const zoom = ref(18)
onMounted(async () => {
  await nextTick()
})
const open = () => {
  dialogDetailedShow.value = true
  getList()
}

const init = (map: any) => {
  const AMap = (window as any).AMap
  myMap.value = map
  // console.log('map,---init', myMap)
  getList(AMap)
}
/** 添加地图标记点 */
const addMarker = (AMap: any) => {
  console.log(center, 'center---添加地图标记点', myMap.value)
  var geocoder = new AMap.Geocoder({
    city: '全国' // city 指定进行编码查询的城市，支持传入城市名、adcode 和 citycode
  })
  geocoder.getAddress(center, function (status, result) {
    if (status === 'complete' && result.info === 'OK') {
      address.value = result.regeocode.formattedAddress
      const marker = new AMap.Marker({
        map: Map,
        position: center,
        icon: new AMap.Icon({
          size: new AMap.Size(40, 50), //图标的大小
          imageSize: new AMap.Size(40, 50),
          image: iconTeam,
          imageOffset: new AMap.Pixel(0, 0)
        })
      })
      marker.setLabel({
        offset: new AMap.Pixel(0, 0), //设置文本标注偏移量
        content: `<p>${result.regeocode.formattedAddress}</p>`, //信息窗体的内容可以是任意html片段
        direction: 'top' //设置文本标注方位
      })
      ;(myMap.value as any).add(marker)
    }
  })
}
/** 高德地图获取当前用户位置 */
const getList = (AMap: any) => {
  let vm: any = this
  let map = vm.$refs.map.$$getInstance()
  // console.log(map, '====cesamap')
  let param = {
    deviceNo: props.paramData.deviceNo
  }
  getVehicleInfoApi(param)
    .then((res) => {
      Object.assign(deviceInfo, res.data.Devicelist[0], props.paramData)
      center.splice(0, 1)
      center.push(...[res.data.Devicelist[0].gps.lng, res.data.Devicelist[0].gps.lat])
      // console.log(center, '===center---00', arr)
      // lazyAMapApiLoaderInstance.then(() => {
      //   myMap.value = new AMap.Map('amapDemo', {
      //     center: center,
      //     zoom: 13, //地图缩放级别
      //     viewMode: '3D' //3D地图
      //   })
      // })
      // myMap.value.setDefaultCursor('pointer')
      // addMarker(AMap)
    })
    .catch((err) => {
      console.log(err)
    })
  // let { position } = res
  // center[0] = position.lng
  // center[1] = position.lat
  // addMarker(AMap)
}
const drawPolygon = () => {
  circle.edit = !circle.edit
  circle.draggable = !circle.draggable
  // console.log(center, '110')
  // const mouseTool = new AMap.MouseTool(map.value)
  // var radius = 100
  // const polygon = mouseTool.circle({
  //   radius: radius, //半径
  //   ...polyType
  // })
}
const clickMap = (e) => {
  // console.log(e, '--000')
  const mouseTool = new AMap.MouseTool(map.value)

  var radius = 100
  const polygon = mouseTool.circle({
    radius: radius, //半径
    ...polyType
  })
}
const circleClick = (e) => {
  // console.log(e, '====2')
  const circles = new AMap.Circle({
    radius: circle.radius, //半径
    ...polyType
  })
}
/**允许圆心移动 */
// const changeDraggable =() =>{
//   // this.draggable = !this.draggable;
// },
// const click = (e) => {
//   alert('click Circle')
// }

const setDialog = () => {
  dialogDetailedShow.value = true
}

defineExpose({ open })
window._AMapSecurityConfig = {
  securityJsCode: '560ae0a7b1f5e3d5e9976511ca3948d5'
}
const saveRectangle = async () => {}
// const closeDialog = () => {
//   debugger
//   console.log('===vue-closeDialog')
//   popoverVisible.value = false
//   dialogDetailedShow.value = false
// }
</script>

<template>
  <el-dialog v-model="dialogDetailedShow" width="990px" top="10vh" draggable>
    <template #header>
      <span>设备设置详情</span>
    </template>
    <div>
      <!--地图-->
      <div class="mapCon">
        <!-- <div id="map"> </div> -->
        <el-amap
          ref="map"
          vid="amapDemo"
          class="map"
          height="500"
          :center="center"
          :zoom="zoom"
          @click="clickMap"
        >
          <!-- <el-amap-circle
            :center="circle.circleCenter"
            :radius="circle.radius"
            :editable="circle.edit"
            :draggable="circle.draggable"
          /> -->
          <!-- <el-amap-layer-vector>
            <el-amap-circle :center="layer.circleCenter" :radius="layer.radius" />
          </el-amap-layer-vector> -->
        </el-amap>
        <div class="fenceBox">
          <h1 class="mb-10px font-weight-600">绘制消杀围栏</h1>
          <p>围栏半径：{{ centerRadius }} 米</p>
          {{ center }} --center--
          <div>
            <el-button @click="drawPolygon" size="small">绘制围栏</el-button>
            <!-- <el-button @click="editCircle" size="small">绘制圆形</el-button> -->
            <!-- <el-button @click="editRectangle" size="small">修改围栏</el-button> -->
            <el-popconfirm
              width="180"
              placement="top"
              title="确认清除该围栏吗, 是否继续?"
              @confirm="deleRectangle(scope.row)"
            >
              <template #reference>
                <el-button @click.stop="" size="small">清除围栏</el-button>
              </template>
            </el-popconfirm>
            <el-button @click="saveRectangle" size="small">保存围栏</el-button>
          </div>
          <p class="mt-10px color-red text-12px">备注： 通过长按左键移动来进行绘制</p>
        </div>
      </div>
    </div>
  </el-dialog>
</template>
<style scoped lang="less">
.mapCon {
  position: relative;
  min-height: 500px;
  .map,
  #map {
    position: relative;
    width: 100%;
    height: 560px;
    padding: 0px;
    margin: 0px;
  }

  .fenceBox {
    position: absolute;
    bottom: 10px;
    left: 10px;
    padding: 14px;
    background: #fff;
  }
}

:deep(.amap-marker-label) {
  position: absolute;
  z-index: 2;
  padding: 3px 5px;
  font-size: 12px;
  line-height: 22px;
  color: #fff;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid #ccc;
  border-radius: 3px;
}

.textInfo {
  line-height: 40px;
}

.amap-icon {
  overflow: inherit !important;
}

.title {
  font-size: 16px;
  color: #000;
}

.color-red {
  color: var(--el-color-danger);
}
.timeLongBox {
  display: flex;
  width: 100%;
  justify-content: flex-start;
  align-items: center;
  .textP {
    width: 110px;
  }
  .timeLong {
    :deep(.el-slider__input) {
      width: 100px;
    }
  }

  .TimeMin {
    display: inline-block;
    width: 50px;
    margin-left: 10px;
    line-height: 24px;
  }
}
.time-footer {
  margin-top: 20px;
  text-align: right;
}
.upgrade {
  color: var(--el-color-primary);
  cursor: pointer;
}
</style>
