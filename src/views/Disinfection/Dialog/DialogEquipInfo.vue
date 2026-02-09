<script lang="ts">
import {
  reactive,
  onBeforeMount,
  onMounted,
  PropType,
  ref,
  defineExpose,
  shallowRef,
  defineComponent,
  nextTick
} from 'vue'
import {
  ElButton,
  ElTag,
  ElDialog,
  ElRow,
  ElCol,
  ElSwitch,
  ElSlider,
  ElPopconfirm,
  ElMessageBox,
  ElMessage,
  ElPopover
} from 'element-plus'
import { lazyAMapApiLoaderInstance } from '@vuemap/vue-amap'
import { getVehicleInfoApi } from '@/api/disinfection/vehicledevice'
import {
  getBaseparamsApi,
  setManualtimelongApi,
  setFenceswitchApi,
  setPlanswitchApi,
  setFencecircleApi,
  getfencecircleApi,
  getPosApi,
  upGradeApi,
  restartApi
} from '@/api/basedata/device'
import { Edit } from '@element-plus/icons-vue'
import iconTeam from '@/assets/imgs/gongjiao.png'
export default defineComponent({
  name: 'Map',
  components: { ElDialog, ElPopconfirm, ElButton, ElPopover, ElSlider, ElRow, ElCol, ElSwitch },
  props: {
    paramData: {
      type: Object as PropType<any>,
      default: () => {}
    },
    deviceNo: {
      type: String,
      default: () => ''
    }
  },
  setup(props) {
    const data = reactive({
      zoom: 18,
      map: '',
      center: [121.5273285, 31.21515044],
      draggable: false,
      visible: true,
      edit: false,
      circleCenter: [121.5273285, 31.21515044],
      centerRadius: 0,
      address: '',
      created: false,
      hasCircle: false,
      polyType: {
        strokeColor: '#0054a6',
        strokeOpacity: 0.3,
        strokeWeight: 2,
        fillColor: '#409eff',
        fillOpacity: 0.3,
        // strokeStyle还支持 solid
        strokeStyle: 'dashed'
      }
    })
    const deviceInfo = reactive({
      deviceNo: '',
      popoverVisible: false,
      timeLongA: 0,
      timeLong: '',
      fanceValid: '0',
      planValid: '0',
      ifPlan: false,
      ifFance: false
    })
    const dialogDetailedShow = ref(false)
    onMounted(() => {})
    const init = (map) => {
      data.map = map
    }
    const setDialog = () => {
      console.log('---setDialog--00')
      dialogDetailedShow.value = true
      methods.getList(props.paramData.deviceNo)
      methods.getBaseparams(props.paramData.deviceNo)
      methods.getfence(props.paramData.deviceNo)
      // getBaseparams()
    }
    const methods = {
      drawCircle: (e, target) => {
        console.log('绘制完成---ces : ', e, target, data)
        data.circleCenter = e.center
        data.centerRadius = e.radius
        data.hasCircle = true
        data.created = false
      },
      dragend: (e, target) => {
        console.log('编辑完成 : ', e, target)
        data.circleCenter = [e.lnglat.lng, e.lnglat.lat]
        data.centerRadius = e.radius
      },
      changeEditable: () => {
        data.edit = !data.edit
        data.draggable = !data.draggable
      },
      clearCricle: () => {
        data.hasCircle = false
        data.circleCenter = []
        data.centerRadius = 0
      },
      draw(e, target) {
        console.log('绘制完成 : ', e, target)
      },
      /** 高德地图获取当前用户位置 */
      getList: (id) => {
        let self = this
        let param = {
          deviceNo: id
        }
        getVehicleInfoApi(param)
          .then((res) => {
            console.log(res.data.Devicelist, '===', data.map)
            Object.assign(deviceInfo, res.data.Devicelist[0], props.paramData)
            lazyAMapApiLoaderInstance.then(() => {
              // data.map = self.$refs.map.$$getInstance()
              data.center = [res.data.Devicelist[0].gps.lng, res.data.Devicelist[0].gps.lat]

              // console.log(data.map, 'getList数据0---map', data.center)
              const marker = new AMap.Marker({
                map: Map,
                position: data.center,
                icon: new AMap.Icon({
                  size: new AMap.Size(40, 50), //图标的大小
                  imageSize: new AMap.Size(40, 50),
                  image: iconTeam,
                  imageOffset: new AMap.Pixel(0, 0)
                })
              })
              var geocoder = new AMap.Geocoder({
                city: '全国' // city 指定进行编码查询的城市，支持传入城市名、adcode 和 citycode
              })
              geocoder.getAddress(data.center, function (status, result) {
                data.address = result.regeocode.formattedAddress
                // console.log(data, '= this.address ===', result.regeocode.formattedAddress)
                const marker = new AMap.Marker({
                  map: Map,
                  position: data.center,
                  icon: new AMap.Icon({
                    size: new AMap.Size(40, 50), //图标的大小
                    imageSize: new AMap.Size(40, 50),
                    image: iconTeam,
                    imageOffset: new AMap.Pixel(0, 0)
                  })
                })
                marker.setLabel({
                  offset: new AMap.Pixel(0, 0), //设置文本标注偏移量
                  content: `<p class="tips">${result.regeocode.formattedAddress}</p>`, //信息窗体的内容可以是任意html片段
                  direction: 'top' //设置文本标注方位
                })
                // console.log(data.map, '====ces000-----')
                data.map.add(marker)
              })

              // self.map = map
              // this.addMarker(map)
            })
            // myMap.value.setDefaultCursor('pointer')
          })
          .then((Amap) => {})
          .catch((e) => {
            console.log(e)
          })
          .catch((err) => {
            console.log(err)
          })
      },
      getBaseparams: async (id) => {
        let param = {
          deviceNo: id
        }
        await getBaseparamsApi(param)
          .then((res) => {
            Object.assign(deviceInfo, deviceInfo, res.data)
            console.log(deviceInfo, '==deviceInfo---获取数据---')
          })
          .catch((err) => {
            console.log(err)
          })
      },
      /**获取围栏信息 */
      getfence: async (id) => {
        let param = {
          deviceNo: id
        }
        await getfencecircleApi(param)
          .then((res) => {
            if (res.data.lng != 0 && res.data.lat != 0) {
              data.circleCenter = [res.data.lng, res.data.lat]
              data.centerRadius = res.data.radius
              data.hasCircle = true
            } else {
              // data.circleCenter = [res.data.lng, res.data.lat]
              // data.centerRadius = res.data.radius
              data.centerRadius = 0
              data.hasCircle = false
            }
            console.log(res, '===围栏信息----5555--', data)
          })
          .catch((err) => {})
      },
      saveRectangle: async () => {
        console.log(data, data.circleCenter, '===444circleCenter')
        let param = {
          deviceNo: deviceInfo.deviceNo,
          radius: data.centerRadius ? parseInt(data.centerRadius) : null, // 不合理 不应该用整数
          lat: data.circleCenter.length > 1 ? Number(data.circleCenter[1]) : null,
          lng: data.circleCenter.length > 1 ? Number(data.circleCenter[0]) : null
        }
        await setFencecircleApi(param)
          .then((res) => {
            ElMessage({
              message: '围栏保存成功!',
              type: 'success'
            })
            // getBaseparams()
          })
          .catch((err) => {})
      },
      getPos: async () => {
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
      },
      /**设备升级 */
      upgrade: async (deviceNo) => {
        await upGradeApi({ deviceNo: deviceInfo.deviceNo })
          .then((res) => {
            ElMessage({
              message: '升级成功!',
              type: 'success'
            })
            methods.getBaseparams(deviceInfo.deviceNo)
          })
          .catch((err) => {})
      },
      setPlanValid: async (e) => {
        if (deviceInfo.ifPlan) {
          deviceInfo.ifPlan = true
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
      },
      /**是否开启围栏 */
      setFanceValid: async (e) => {
        if (deviceInfo.ifFance) {
          deviceInfo.ifFance = true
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
      },
      // 定位到围栏
      toFence: () => {
        console.log('===定位到围栏')
        data.map.setCenter(data.circleCenter)
        data.map.setFitView()
      },
      editTimeLong: () => {
        deviceInfo.timeLongA = Number(deviceInfo.timeLong) > 0 ? Number(deviceInfo.timeLong) : 0
        deviceInfo.popoverVisible = true
        // console.log(deviceInfo.timeLong, '===deviceInfo.timeLong', typeof timeLongA.value)
      },
      /**确定设默认消杀时间 */
      sureTimelong: () => {
        console.log(deviceInfo.timeLongA, '===timeLongA.value')
        if (!deviceInfo.timeLongA) {
          ElMessage({
            message: '请先输入时间！',
            type: 'error'
          })
          return
        }
        let data = {
          timeLong: deviceInfo.timeLongA,
          deviceNo: deviceInfo.deviceNo
        }
        setManualtimelongApi(data)
          .then((res) => {
            console.log(res)
            if (res.code == 0) {
              deviceInfo.timeLong = deviceInfo.timeLongA
              ElMessage({
                message: '默认消杀时间设置成功',
                type: 'success'
              })
              deviceInfo.popoverVisible = false
            }
          })
          .catch((err) => {
            console.log(err)
          })
      },
      closeDialog: () => {
        deviceInfo.popoverVisible = false
        dialogDetailedShow.value = false
      }
      // onUnmounted() {
      //   data.map.destroy()
      //   data.map = null
      // }
    }

    defineExpose({ setDialog })
    return {
      init,
      dialogDetailedShow,
      data,
      deviceInfo,
      methods,
      setDialog
    }
  }
})
</script>

<template>
  <el-dialog
    v-model="dialogDetailedShow"
    width="990px"
    top="10vh"
    draggable
    @close="methods.closeDialog"
    destroy-on-close
  >
    <template #header>
      <span>设备设置详情</span>
    </template>
    <div>
      <el-row :gutter="30">
        <el-col :span="15">
          <div class="map-page-container mapCon">
            <el-amap ref="map" :center="data.center" :zoom="data.zoom" @init="init">
              <el-amap-mouse-tool v-if="data.created" type="circle" @draw="methods.drawCircle" />
              <el-amap-circle
                v-if="data.hasCircle"
                :center="data.circleCenter"
                :radius="data.centerRadius"
                :visible="data.visible"
                :editable="data.edit"
                :draggable="data.draggable"
                @adjust="methods.dragend"
              />
            </el-amap>

            <div class="fenceBox">
              <h1 class="mb-10px font-weight-600">绘制消杀围栏</h1>
              <p class="mb-10px" v-if="data.centerRadius > 0"
                >围栏半径：{{ data.centerRadius }} 米
              </p>
              <div>
                <el-button
                  type="primary"
                  v-if="data.hasCircle"
                  @click="methods.toFence"
                  size="small"
                >
                  查看围栏
                </el-button>
                <el-button type="primary" v-else @click="data.created = !data.created" size="small">
                  {{ '创建围栏' }}
                </el-button>
                <el-button type="primary" @click="methods.changeEditable" size="small">
                  {{ data.edit ? '停止编辑' : '开始编辑' }}
                </el-button>

                <el-popconfirm
                  width="180"
                  placement="top"
                  title="确认清除该围栏吗, 是否继续?"
                  @confirm="methods.clearCricle"
                >
                  <template #reference>
                    <el-button @click.stop="" size="small">清除围栏</el-button>
                  </template>
                </el-popconfirm>
                <el-button @click="methods.saveRectangle" type="primary" size="small"
                  >保存围栏</el-button
                >
              </div>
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
              <el-popover
                placement="bottom"
                :width="400"
                trigger="click"
                :visible="deviceInfo.popoverVisible"
              >
                <template #reference>
                  <ElButton type="primary" size="small" :icon="Edit" @click="methods.editTimeLong">
                    编辑
                  </ElButton>
                </template>
                <div class="">
                  <h1 class="my-10px font-600">编辑时间</h1>
                  <div class="timeLongBox">
                    <span class="mr-10px textP">默认时长：</span>
                    <el-slider
                      required
                      class="timeLong"
                      v-model="deviceInfo.timeLongA"
                      :min="0"
                      :max="60"
                      show-input
                      size="small"
                    />
                    <span class="TimeMin">分钟</span>
                  </div>
                  <div class="time-footer">
                    <el-button @click="deviceInfo.popoverVisible = false" size="small"
                      >取 消</el-button
                    >
                    <el-button size="small" type="primary" @click="methods.sureTimelong"
                      >确 定</el-button
                    >
                  </div>
                </div>
              </el-popover>
            </div>
            <p class="textInfo"
              >围栏是否开启：<el-switch
                size="small"
                v-model="deviceInfo.fanceValid"
                active-value="1"
                inactive-value="0"
                active-color="#52C41A"
                @change="methods.setFanceValid"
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
                @change="methods.setPlanValid"
                inline-prompt
                active-text="开启"
                inactive-text="关闭"
              />
            </p>
            <p class="textInfo"
              >车辆位置： {{ data.address }}
              <ElButton size="small" @click="methods.getPos">
                <i class="iconfont mr-5px icon-sync"> </i>刷新位置
              </ElButton>
            </p>
          </div>
        </el-col>
      </el-row>
    </div>
  </el-dialog>
</template>

<style lang="less" scoped>
.mapCon {
  position: relative;
  height: 560px;

  #map {
    position: relative;
    width: 100%;

    padding: 0px;
    margin: 0px;
  }

  .fenceBox {
    position: absolute;
    bottom: 15px;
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
