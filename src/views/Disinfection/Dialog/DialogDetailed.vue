<script setup lang="ts">
import AMapLoader from '@amap/amap-jsapi-loader'
import { defineComponent } from '@vue/composition-api'
import { reactive, onMounted, PropType, ref, defineExpose, shallowRef } from 'vue'
import { ElButton, ElTag, ElDialog, ElRow, ElCol } from 'element-plus'
import { getVehicleInfoApi } from '@/api/disinfection/vehicledevice'
// import { DisinfectionType } from '@/api/disinfection/vehicledevice/types'
// import { propTypes } from '@/utils/propTypes'
import { formatTime } from '@/utils'
import iconTeam from '@/assets/imgs/gongjiao.png'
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
const map = shallowRef(null)
let dialogDetailedShow = ref(false)
const deviceInfo = reactive({})
const address = ref()
const modeState = reactive(['命令', '手动', '定时', '命令'])
const polyEditors = ref()
const path = ref()
const polygonList = reactive([])
const gpsTime = ref()
const polyType = reactive({
  strokeColor: '#0054a6',
  strokeOpacity: 0.3,
  strokeWeight: 2,
  fillColor: '#409eff',
  fillOpacity: 0.3,
  // strokeStyle还支持 solid
  strokeStyle: 'dashed'
  // strokeDasharray: [30,10],
})
onMounted(async () => {})
// 定义方法
const getList = async () => {
  dialogDetailedShow.value = true
  let param = {
    deviceNo: props.paramData.deviceNo
  }
  await getVehicleInfoApi(param)
    .then((res) => {
      console.log(res.data.Devicelist, '===', res.data.Devicelist[0].gps.ts)
      Object.assign(deviceInfo, res.data.Devicelist[0], props.paramData)
      initMap(res.data.Devicelist[0].gps)
      gpsTime.value = formatTime(res.data.Devicelist[0].gps.ts * 1000, 'yyyy-MM-dd HH:mm:ss')
      // console.log(deviceInfo, '====dsjksj ')
    })
    .catch((err) => {
      console.log(err)
    })
}
defineExpose({ getList })
window._AMapSecurityConfig = {
  securityJsCode: '560ae0a7b1f5e3d5e9976511ca3948d5'
}
// 初始化地图

const initMap = (mapInfo) => {
  console.log(mapInfo, '===mapInfoINIT', props.paramData, '==4444')
  AMapLoader.reset() // 针对报错禁止多种API加载方式混用
  AMapLoader.load({
    key: 'a505ecddd7bbe7c7e18242367c8bafbc', // 申请好的Web端开发者Key，首次调用 load 时必填
    version: '2.0', // 指定要加载的 JSAPI 的版本，缺省时默认为 1.4.15
    plugins: [
      'AMap.Scale', //比例尺 控制地图的缩放、平移等
      'AMap.ToolBar', //工具条
      'AMap.Geocoder',
      'AMap.Marker',
      'AMap.MouseTool', // 鼠标事件
      'AMap.PolyEditor' // 多边形编辑器
    ] // 需要使用的的插件列表，如比例尺'AMap.Scale'等
  })
    .then((AMap) => {
      let center = [mapInfo.lng, mapInfo.lat]
      map.value = new AMap.Map('map', {
        resizeEnable: true,
        //设置地图容器id
        zoom: 14, //初始化地图层级
        viewMode: '3D', //是否为3D地图模式
        center: center, //初始化地图中心点位置
        dragEnable: true, //禁止鼠标拖拽
        scrollWheel: true, //鼠标滚轮放大缩小
        doubleClickZoom: true, //双击放大缩小
        keyboardEnable: true //键盘控制放大缩小移动旋转
      })
      map.value.setDefaultCursor('pointer') //使用CSS默认样式定义地图上的鼠标样式（default/pointer/move/crosshair）
      var geocoder = new AMap.Geocoder({
        city: '全国' // city 指定进行编码查询的城市，支持传入城市名、adcode 和 citycode
      })
      geocoder.getAddress(center, function (status, result) {
        // console.log(result, '===result--------')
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
          map.value.add(marker)
        }
      })
    })
    .then((Amap) => {
      const mouseTool = new Amap.MouseTool(map)
    })
    .catch((e) => {
      console.log(e)
    })
  /**
   * 判断点是否在圆形内
   * @param {Point} point 点对象
   * @param {Circle} circle 圆形对象
   * @returns {Boolean} 点在圆形内返回true,否则返回false
   */
  const savePlanEdit = (point, circle) => {
    //检查类型是否正确
    if (!(point instanceof BMap.Point) || !(circle instanceof BMap.Circle)) {
      return false
    }
    //point与圆心距离小于圆形半径，则点在圆内，否则在圆外
    var c = circle.getCenter()
    var r = circle.getRadius()

    var dis = GeoUtils.getDistance(point, c)
    if (dis <= r) {
      return true
    } else {
      return false
    }
  }
}
// 编辑围栏
function editRectangle(paths) {
  let path = paths
  const polygon = new AMap.Polygon({ ...polyType })

  map.value.add(polygon)
  polygonItem.push(polygon)
  // 缩放地图到合适的视野级别
  map.value.setFitView([polygon])

  polyEditor.value = new AMap.PolyEditor(map, polygon)
  polyEditor.value.open()
  polyEditors.value.push(polyEditor)

  polyEditor.on('addnode', function (event) {
    console.info(polygon.value, '触发事件：addnode', event)
    console.info('修改后的经纬度：', polygon.value.getPath())
  })
}
// 绘制多边形
function drawPolygon() {
  const mouseTool = new AMap.MouseTool(map.value)
  console.log(mouseTool, '绘制多边形---', map.value)
  const polygon = mouseTool.polygon({
    ...polyType
  })
  mouseTool.on('draw', function (event) {
    // event.obj 为绘制出来的覆盖物对象
    let polygonItem = event.obj
    let paths = polygonItem.getPath() //取得绘制的多边形的每一个点坐标
    console.log(event.obj, '----', polygonItem, '覆盖物对象绘制完成各个点的坐标---', paths)
    let path = [] // 编辑的路径
    paths.forEach((v) => {
      console.log(v, '----绘制数据---')
      path.push([v.lng, v.lat])
    })
    path.value = path
    // polygonItem.push(event.obj) // 保存画的点的数据
    // map.value.remove(event.obj) // 删除多边形
    console.log(polygon, '------polygon---')
  }) //
}
// 批量删除多边形
function deleRectangle() {
  // 取消编辑状态
  console.log(polyEditors.value.valuek, '====polyEditors.value----')
  polyEditors.value.forEach((v) => {
    v.close()
  })
  map.value.clearMap() // 删除地图所有覆盖物
}
</script>

<template>
  <el-dialog v-model="dialogDetailedShow" width="990px" top="10vh" draggable>
    <template #header>
      <span>车辆消杀详情</span>
    </template>
    <div>
      <el-row :gutter="30">
        <el-col :span="15">
          <!--地图-->
          <div class="mapCon">
            <div id="map"></div>
            <div class="fenceBox" v-if="false">
              <h1 class="mb-10px font-weight-600">绘制消杀围栏</h1>
              <div>
                <el-button @click="drawPolygon" size="small">绘制围栏</el-button>
                <!-- <el-button @click="drawCircle" size="small">绘制圆形</el-button> -->
                <el-button @click="drawPolygon" size="small">修改围栏</el-button>
                <el-button @click="deleRectangle" size="small">清除围栏</el-button>
              </div>
              <p class="mt-10px color-red">备注： 通过左键点击来进行绘制，右键点击结束</p>
            </div>
          </div>
        </el-col>
        <el-col :span="9">
          <!--设备详情-->
          <div class="mb-20px">
            <h1 class="mb-10px title">设备信息</h1>
            <p class="textInfo">设备号： {{ deviceInfo.deviceNo }}</p>
            <p class="textInfo"
              >设备版本号：
              {{ deviceInfo.version ? deviceInfo.version.split('_')[1] : '--' }}
            </p>
            <p class="textInfo">上次消杀时间： {{ deviceInfo.disinfectionTime }}</p>
            <p class="textInfo">上次消杀时长： {{ deviceInfo.timeLong }}分钟</p>
            <p class="textInfo">上次消杀方式： {{ modeState[deviceInfo.disinfectionMode] }}</p>
          </div>
          <div>
            <h1 class="mb-10px title">车辆信息</h1>
            <p class="textInfo">所属机构： {{ deviceInfo.deptName }}</p>
            <p class="textInfo">车牌号： {{ deviceInfo.vehicleNo }}</p>
            <p class="textInfo">自编号： {{ deviceInfo.customNo }}</p>
            <p class="textInfo">车辆位置： {{ address }}</p>
            <p class="textInfo">最后定位时间： {{ gpsTime }}</p>
            <p class="textInfo" v-if="deviceInfo.remark">备注： {{ deviceInfo.remark }}</p>
          </div>
        </el-col>
      </el-row>
    </div>
  </el-dialog>
</template>
<style scoped lang="less">
.mapCon {
  position: relative;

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
</style>
