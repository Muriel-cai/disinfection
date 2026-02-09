<script setup lang="ts">
import AMapLoader from '@amap/amap-jsapi-loader'
import { defineComponent } from '@vue/composition-api'
import { reactive, onMounted, PropType, ref, defineExpose, shallowRef } from 'vue'
import {
  ElButton,
  ElTag,
  ElDialog,
  ElRow,
  ElCol,
  ElSwitch,
  ElSlider,
  ElTimePicker,
  ElTooltip,
  ElInputNumber,
  ElPopconfirm,
  ElMessageBox,
  ElMessage,
  ElPopover
} from 'element-plus'
import { getVehicleInfoApi } from '@/api/disinfection/vehicledevice'
import { DisinfectionType } from '@/api/disinfection/vehicledevice/types'
import {
  getBaseparamsApi,
  setManualtimelongApi,
  setFenceswitchApi,
  setPlanswitchApi,
  setFencecircleApi,
  getPosApi,
  upGradeApi,
  restartApi
} from '@/api/basedata/device'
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
const map = shallowRef(null)
let dialogDetailedShow = ref(false)
const popoverVisible = ref(false)
const deviceInfo = reactive({})
const address = ref()
const timeLongA = ref(0)
const polyEditors = ref()
const centerRadius = ref()
const posCenter = ref()
const path = ref()
const polygonList = reactive([])
const ifFance = ref(0)
const ifPlan = ref(0)
// ces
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
onMounted(async () => {})
// 定义方法
const getList = async () => {
  dialogDetailedShow.value = true
  let param = {
    deviceNo: props.paramData.deviceNo
  }
  await getVehicleInfoApi(param)
    .then((res) => {
      // console.log(res.data.Devicelist, '===')
      Object.assign(deviceInfo, res.data.Devicelist[0], props.paramData)
      initMap(res.data.Devicelist[0].gps)
      // console.log(deviceInfo, '===设备信息-- ')
      setDialog()
    })
    .catch((err) => {
      console.log(err)
    })
}
const setDialog = () => {
  dialogDetailedShow.value = true
  getBaseparams()
}
const getBaseparams = async () => {
  let param = {
    deviceNo: props.paramData.deviceNo
  }
  await getBaseparamsApi(param)
    .then((res) => {
      Object.assign(deviceInfo, deviceInfo, res.data)
      // initMap(res.data.Devicelist[0].gps)
      // getPos()
      console.log(deviceInfo, '===deviceInfo---获取数据')
    })
    .catch((err) => {
      console.log(err)
    })
}
const getPos = async () => {
  let param = {
    deviceNo: props.paramData.deviceNo
  }
  await getPosApi(param)
    .then((res) => {
      console.log(res.data, '===')
      // Object.assign(deviceInfo, res.data.Devicelist[0], props.paramData)
      // initMap(res.data.Devicelist[0].gps)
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
// 初始化地图---

const initMap = (mapInfo) => {
  console.log(mapInfo, '===mapInfoINIT', props.paramData, '==4444')

  AMapLoader.load({
    key: 'a505ecddd7bbe7c7e18242367c8bafbc', // 申请好的Web端开发者Key，首次调用 load 时必填
    version: '2.0', // 指定要加载的 JSAPI 的版本，缺省时默认为 1.4.15
    plugins: [
      'AMap.Scale', //比例尺 控制地图的缩放、平移等
      'AMap.ToolBar', //工具条
      'AMap.Geocoder',
      'AMap.Marker',
      'AMap.MouseTool', // 鼠标事件
      'AMap.PolyEditor', // 多边形编辑器
      'AMap.CircleEditor', // 圆形编辑器
      'AMap.Polygon'
    ] // 需要使用的的插件列表，如比例尺'AMap.Scale'等
  })
    .then((AMap) => {
      let center = [mapInfo.lng, mapInfo.lat]
      map.value = new AMap.Map('map', {
        resizeEnable: true,
        //设置地图容器id
        zoom: 18, //初始化地图层级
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
          // 创建圆形 Circle实例
          // const radius = 60
          // const circle = new AMap.Circle({
          //   center: center, //圆心
          //   radius: radius, //半径
          //   strokeDasharray: [10, 10],
          //   zIndex: 50,
          //   ...polyType
          // })
          // //圆形 Circle 对象添加到 Map
          // map.value.add(circle)
          // // 缩放地图到合适的视野级别
          // map.value.setFitView([circle])
          // isPointInCircle(center, circle)
          //判断是否在 不规则围栏内;
          // function compute(marker) {
          //   var point = marker.getPosition()
          //   // path 代表所有的经纬度坐标集
          //   var isPointInRing = AMap.GeometryUtil.isPointInRing(point, path)
          //   // label默认蓝框白底左上角显示，样式className为：amap-marker-label
          //   marker.setLabel({
          //     content: isPointInRing ? '内部' : '外部',
          //     offset: new AMap.Pixel(-5, 35)
          //   })

          //   //返回状态,予以统计;
          //   if (isPointInRing == true) {
          //     return 1
          //   } else {
          //     return 0
          //   }
          // }
          //判断是否在 圆形围栏内;
          // function compute(marker) {
          //   var point = marker.getPosition()
          //   // path 代表所有的经纬度坐标集
          //   var isPointInRing = AMap.GeometryUtil.isPointInRing(point, path)
          //   // label默认蓝框白底左上角显示，样式className为：amap-marker-label
          //   marker.setLabel({
          //     content: isPointInRing ? '内部' : '外部',
          //     offset: new AMap.Pixel(-5, 35)
          //   })

          //   //返回状态,予以统计;
          //   if (isPointInRing == true) {
          //     return 1
          //   } else {
          //     return 0
          //   }
          // }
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

//   const mouseTool = new AMap.MouseTool(map.value)

//   //添加事件
//   mouseTool.circle()
//   console.log(, '===AMap测试------')
//   AMap.value.event.addListener(mouseTool, 'draw', function (e) {
//     let path = e.obj.getPath()
//     console.log(path, '===path测试------')
//     path.forEach((e) => {
//       _this.fenceForm.coordinate.push([e.getLng(), e.getLat()])
//     })

//     mouseTool.close(false)

//     // console.log('lujing', e.obj.getPath()) //获取路径/范围

//     // console.log('banjing', e.obj.getRadius()) //获取半径

//     _this.radius = e.obj.getRadius().toFixed(0)

//     // console.log('zhongxindian', e.obj.getCenter()) //获取中心点

//     let centerLng = e.obj.getCenter().lng

//     let centerLat = e.obj.getCenter().lat

//     _this.center = [centerLng, centerLat]

//     // 清除原来的圆

//     map.value.clearMap()

//     // 进入编辑模式

//     var circle = new AMap.Circle({
//       center: _this.center,

//       radius: _this.radius, //半径

//       borderWeight: 3,

//       strokeColor: '#FF33FF',

//       strokeOpacity: 1,

//       strokeWeight: 6,

//       strokeOpacity: 0.2,

//       fillOpacity: 0.4,

//       strokeStyle: 'dashed',

//       strokeDasharray: [10, 10],

//       // 线样式还支持 'dashed'

//       fillColor: '#1791fc',

//       zIndex: 50
//     })

//     map.value.add(circle)

//     map.value.plugin(['AMap.CircleEditor'], function () {
//       circleEditor = new AMap.CircleEditor(map, circle)

//       circleEditor.open()

//       let newLng = ''

//       let newLat = ''

//       let newRadius = ''

//       let fenceData = {
//         CIRCLE_LONG: centerLng + '',

//         CIRCLE_LAT: centerLat + '',

//         RADIUS: _this.radius + ''
//       }

//       circleEditor.on('move', function (lnglat) {
//         // console.log(lnglat.lnglat.lng, lnglat.lnglat.lat) //调整后的圆心坐标

//         fenceData.CIRCLE_LONG = lnglat.lnglat.lng.toFixed(6) + ''

//         fenceData.CIRCLE_LAT = lnglat.lnglat.lat.toFixed(6) + ''
//       })

//       circleEditor.on('adjust', function (event) {
//         // log.info('触发事件：adjust')

//         // console.log(event.radius);//调整后的半径

//         fenceData.RADIUS = event.radius.toFixed(2) + ''
//       })

//       circleEditor.on('end', function (event) {
//         log.info('触发事件： end')

//         // event.target 即为编辑后的圆形对象
//       })

//       // fenceData={

//       //     CIRCLE_LONG: newLng,

//       //     CIRCLE_LAT: newLat,

//       //     RADIUS: newRadius

//       //   }

//       _this.fenceForm.fenceData = fenceData
//     })

//     // 缩放地图到合适的视野级别

//     map.value.setFitView([circle])

//     var circleEditor = new AMap.CircleEditor(map, circle)
//   })

//   // 矩形绘制
// }
// 绘制多边形
function drawPolygon() {
  const mouseTool = new AMap.MouseTool(map.value)
  var radius = 100
  const polygon = mouseTool.circle({
    radius: radius, //半径
    ...polyType
  })

  mouseTool.on('draw', function (event) {
    // event.obj 为绘制出来的覆盖物对象
    let polygonItem = event.obj
    console.log(event.obj, '----', '覆盖物对象绘制完成各个点的坐标-')
    posCenter.value = polygonItem.getCenter()

    centerRadius.value = polygonItem.getRadius()
    console.log(posCenter, centerRadius, '==centerRadius', posCenter.value.lat)

    mouseTool.close()
  })
}
// 批量删除多边形
function deleRectangle() {
  // 取消编辑状态
  console.log('====polyEditors.value----', map.value)
  map.value.clearMap() // 删除地图所有覆盖物--
  ElMessage({
    message: '删除成功',
    type: 'success'
  })
  // console.log('确定删除地图所有覆盖物---需要绑定操作的')
}
const saveRectangle = async () => {
  console.log(posCenter.value, '== posCenter.value', typeof parseInt(centerRadius.value))
  let data = {
    deviceNo: deviceInfo.deviceNo,
    radius: centerRadius.value ? parseInt(centerRadius.value) : null, // 不合理 不应该用整数
    lat: posCenter.value.lat ? Number(posCenter.value.lat) : null,
    lag: posCenter.value.lng ? Number(posCenter.value.lng) : null
  }
  await setFencecircleApi(data)
    .then((res) => {
      ElMessage({
        message: '围栏保存成功',
        type: 'success'
      })
      // getBaseparams()
    })
    .catch((err) => {})
}
/**设备升级 */
const upgrade = async (deviceNo) => {
  await upGradeApi({ deviceNo: deviceInfo.deviceNo })
    .then((res) => {
      ElMessage({
        message: '升级成功',
        type: 'success'
      })
      getBaseparams()
    })
    .catch((err) => {})
}
/**是否开启围栏 */
const setFanceValid = async (e) => {
  if (ifFance.value < 1) {
    ifFance.value = 1
    return
  }
  console.log(e, '==是否开启围栏=--')
  let data = {
    switch: Number(e),
    deviceNo: deviceInfo.deviceNo
  }
  await setFenceswitchApi(data)
    .then((res) => {
      if (res.code != 0) {
        deviceInfo.fanceValid = !deviceInfo.fanceValid
        ElMessage({
          message: res.message,
          type: 'error'
        })
      } else {
        ElMessage({
          message: e == 1 ? '围栏开启成功' : '围栏已关闭',
          type: 'success'
        })
      }
    })
    .catch((err) => {})
}
const setPlanValid = async (e) => {
  if (ifPlan.value < 1) {
    ifPlan.value = 1
    return
  }
  let data = {
    switch: Number(e),
    deviceNo: deviceInfo.deviceNo
  }
  await setPlanswitchApi(data)
    .then((res) => {
      if (res.code != 0) {
        deviceInfo.planValid = !deviceInfo.planValid
        ElMessage({
          message: res.message,
          type: 'error'
        })
      } else {
        ElMessage({
          message: e == 1 ? '计划开启成功' : '计划已关闭',
          type: 'success'
        })
      }
    })
    .catch((err) => {})
}
const editTimeLong = () => {
  timeLongA.value = deviceInfo.timeLong > 0 ? Number(deviceInfo.timeLong) : 0
  popoverVisible.value = true
  console.log(deviceInfo.timeLong, '===deviceInfo.timeLong', typeof timeLongA.value)
}
/**确定设默认消杀时间-- */
const sureTimelong = () => {
  console.log(timeLongA.value, '===timeLongA.value')
  if (!timeLongA.value) {
    ElMessage({
      message: '请先输入时间！', // 提示文案
      type: 'error' // 类型
    })
    return
  }
  let data = {
    timeLong: timeLongA.value,
    deviceNo: deviceInfo.deviceNo
  }
  setManualtimelongApi(data)
    .then((res) => {
      console.log(res)
      if (res.code == 0) {
        deviceInfo.timeLong = timeLongA.value
        ElMessage({
          message: '默认消杀时间设置成功',
          type: 'success'
        })
        popoverVisible.value = false
      }
    })
    .catch((err) => {
      console.log(err)
    })
}
const closeDialog = () => {
  popoverVisible.value = false
  dialogDetailedShow.value = false
}
</script>

<template>
  <el-dialog v-model="dialogDetailedShow" width="990px" top="10vh" draggable @close="closeDialog">
    <template #header>
      <span>设备设置详情</span>
    </template>
    <div>
      <el-row :gutter="30">
        <el-col :span="15">
          <!--地图-->
          <div class="mapCon">
            <div id="map"></div>
            <div class="fenceBox">
              <h1 class="mb-10px font-weight-600">绘制消杀围栏</h1>
              <p>围栏半径：{{ centerRadius }} 米</p>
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
        </el-col>
        <el-col :span="9">
          <!--设备详情-->
          <div class="mb-20px">
            <h1 class="mb-10px title">设备信息</h1>
            <p class="textInfo">设备号： {{ deviceInfo.deviceNo }} </p>
            <p class="textInfo"
              >设备版本号： {{ deviceInfo.version ? deviceInfo.version.split('_')[1] : '--' }}
              <ElButton type="primary" size="small" @click="upgrade" v-if="deviceInfo.deviceNo">
                <i class="iconfont mr-5px icon-banbenshengji"> </i>升级
              </ElButton>
            </p>
            <p class="textInfo">心跳间隔：{{ deviceInfo.heartBeat }}秒 </p>
            <p class="textInfo">GPS间隔: {{ deviceInfo.gpsInterval }}秒 </p>
            <div class="textInfo flex items-center">
              <span class="mr-10px textP">默认时长：{{ deviceInfo.timeLong }}分钟 </span>
              <el-popover placement="bottom" :width="400" trigger="click" :visible="popoverVisible">
                <template #reference>
                  <ElButton type="primary" size="small" :icon="Edit" @click="editTimeLong">
                    编辑
                  </ElButton>
                  <!-- <el-button type="primary" :icon="Edit" circle /> -->
                </template>
                <div class="">
                  <h1 class="my-10px font-600">编辑时间</h1>
                  <div class="timeLongBox">
                    <span class="mr-10px textP">默认时长：</span>
                    <el-slider
                      required
                      class="timeLong"
                      v-model="timeLongA"
                      :min="0"
                      :max="60"
                      show-input
                      size="small"
                    />
                    <span class="TimeMin">分钟</span>
                  </div>
                  <div class="time-footer">
                    <el-button @click="popoverVisible = false" size="small">取 消</el-button>
                    <el-button size="small" type="primary" @click="sureTimelong">确 定</el-button>
                    <!-- <el-button  type="primary"  size="small"
                      >确定</el-button
                    > -->
                  </div>
                  <!-- <div class="time-footer">
                    <el-button @click="dialogVisible = false">取 消</el-button>
                    <el-button type="primary" >确 定</el-button>
                  </div> -->
                </div>
              </el-popover>
            </div>
            {{ deviceInfo.fanceValid }} --deviceInfo.fanceValid"
            <p class="textInfo"
              >围栏是否开启：<el-switch
                size="small"
                v-model="deviceInfo.fanceValid"
                active-value="1"
                inactive-value="0"
                active-color="#52C41A"
                @change="setFanceValid"
                inline-prompt
                active-text="开启"
                inactive-text="关闭"
              />
            </p>
            <p class="textInfo"
              >定时计划是否开启：<el-switch
                size="small"
                v-model="deviceInfo.planValid"
                active-value="1"
                inactive-value="0"
                active-color="#52C41A"
                @change="setPlanValid"
                inline-prompt
                active-text="开启"
                inactive-text="关闭"
              />
            </p>
            <p class="textInfo"
              >车辆位置： {{ address }}
              <ElButton size="small" @click="getPos">
                <i class="iconfont mr-5px icon-sync"> </i>刷新位置
              </ElButton>
            </p>
            <!--  <p class="textInfo">上次消杀时间： {{ deviceInfo.disinfectionTime }}</p>
            <p class="textInfo">上次消杀时长： {{ deviceInfo.timeLong }}分钟</p> -->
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
