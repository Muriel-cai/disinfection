<!-- <script setup lang="ts">
import { ElButton, ElDialog, ElPopconfirm, ElMessageBox, ElMessage, ElPopover } from 'element-plus' 
</script>-->
<script lang="ts">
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
import { lazyAMapApiLoaderInstance } from '@vuemap/vue-amap'
import { getVehicleInfoApi } from '@/api/disinfection/vehicledevice'
import iconTeam from '@/assets/imgs/gongjiao.png'
export default defineComponent({
  name: 'Map',
  components: { ElButton },
  setup() {
    const data = reactive({
      zoom: 18,
      map: '',
      center: [121.5273285, 31.21515044],
      draggable: false,
      visible: true,
      edit: true,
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
        // strokeStyle还支持 solid  dashed
        strokeStyle: 'dashed'
      }
    })
    onMounted(() => {
      methods.getList()
    })
    const init = (map) => {
      data.map = map
    }
    const methods = {
      drawCircle: (e, target) => {
        // console.log('绘制围栏完成 able:--drawDridw', e, target, data)
        data.circleCenter = e.center
        data.centerRadius = e.radius
        data.hasCircle = true
        data.created = false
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
        console.log('绘制完成:--target', e, target)
      },
      /** 高德地图获取当前用户位置, */
      getList: () => {
        let self = this
        let param = {
          deviceNo: '221018330225'
        }
        getVehicleInfoApi(param)
          .then((res) => {
            // console.log(res.data.Devicelist, '===', map.value, ...param)
            lazyAMapApiLoaderInstance.then(() => {
              // data.map = self.$refs.map.$$getInstance()
              data.center = [res.data.Devicelist[0].gps.lng, res.data.Devicelist[0].gps.lat]
              console.log(data.map, 'getList数据', data.center) //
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
                console.log(data, '=this.address=', result.regeocode.formattedAddress)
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
                console.log(data.map, '==data.map')
                data.map.add(marker)
              })
              // self.map = map
              // this.addMarker(map)
            })
            // myMap.value.setDefaultCursor('pointer','position',complete)
          })
          .then((Amap) => {
            console.log(Amap)
          })
          .catch((e) => {
            console.log(e)
          })
      },
      drawPolygon() {
        console.log(this.circleEditor)
        if (this.circleEditor) return
        var map = this.map
        var circleEditor = new AMap.CircleEditor(map, circle)
        circleEditor.on('move', function (event) {
          console.log('触发事件： move--move', event)
        })
        circleEditor.on('adjust', function (event) {
          console.log('触发事件：adjust', event.lnglat)
          this.centerRadius = event.radius
          this.circleCenter = [event.lnglat.lng, event.lnglat.lat]
        })
        circleEditor.on('end', function (event) {
          console.log('触发事件： end', event.lnglat)
          // this.centerRadius = envet.radius
          // this.circleCenter = [envet.lnglat.lng, envet.lnglat.lat]
          // event.target 即为编辑后的圆形对象
        })
        this.circleEditor = circleEditor
        this.circleEditor.open()
        var circle = new AMap.Circle({
          radius: 0, //半径
          ...self.polyType
        })
        map.add(circle)
        // circle.setMap(map)
        // 缩放地图到合适的视野级别
        map.setFitView([circle])
        this.circleEditor.close()
      }
    }
    return {
      init,
      data,
      methods
    }
  }
})
</script>
<template>
  <div class="map-page-container" style="width: 80%; height: 500px">
    <el-amap ref="map" :center="data.center" :zoom="data.zoom" @init="init">
      <el-amap-mouse-tool v-if="data.created" type="circle" @draw="methods.drawCircle" />
      <el-amap-circle
        v-if="data.hasCircle"
        :center="data.circleCenter"
        :radius="data.centerRadius"
        :visible="data.visible"
        :editable="data.edit"
        :draggable="data.draggable"
      />
      <!-- <el-amap-layer-vector>
        <el-amap-circle :center="layer.circleCenter" :radius="layer.radius" />
      </el-amap-layer-vector> -->
    </el-amap>
  </div>
  <div class="toolbar">
    <!-- {{ data.center }} ---->
    <el-button type="primary" @click="data.created = !data.created">创建 </el-button>
    <!-- <el-button type="primary" @click="drawPolygon()">鼠标绘制</el-button> -->
    <el-button type="primary" @click="methods.changeEditable">
      {{ data.edit ? '停止编辑' : '开始编辑' }}
    </el-button>
    <el-button type="info" @click="methods.clearCricle">清除围栏</el-button>
  </div>
</template>

<style lang="less" scoped>
:deep(.amap-marker-label) {
  position: absolute;
  z-index: 2;
  padding: 3px 5px;
  font-size: 12px;
  line-height: 22px;
  color: #fff;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid #ccc;
  border-radius: 5px;
}
</style>
zhao赵qian钱sun孙li李，zhou周wu吴zhen郑wang王。feng冯chen陈chu褚wei卫，jiang蒋shen沈han韩yang杨。
zhu朱qin秦you尤xu许，he何lu吕shi施zhang张。kogn孔cao曹yan严hua华，jin金wei魏tao陶jiang姜。
qi戚xie谢zou邹yu喻，bai柏shui水dou窦zhang章。 yun云shu苏pan潘ge葛，xi奚fan范peng彭lang郎。
lu鲁wei韦chang昌ma马，miao苗feng凤hua花fang方。 yu俞ren任yuan袁liu柳，feng酆bao鲍shi史tang唐。
fei费lian廉cen岑xue薛，lei雷he贺ni倪tang汤。 teng滕yin殷luo罗bi毕，hao郝wu邬an安chang常。
le乐yu于shi时fu傅，pi皮bian卞qi齐kang康。 wu伍yu余yuan元bu卜，gu顾meng孟ping平huang黄。
he和mu穆xiao萧yin尹，yao姚shao邵zhan湛wang汪。 qi祁mao毛yu禹di狄，mi米bei贝mign明zang臧。
ji计fu伏cheng成dai戴，tan谈song宋mao茅pang庞。 xiong熊ji纪shu舒qu屈，xiang项zhu祝dong董liang梁。
du杜ruan阮lan蓝min闵，xi席ji季ma麻qiang强。 jia贾lu路lou娄wei危，jiang江tong童yan颜guo郭。
mei梅sheng盛lin林diao刁，zhong钟xu徐qiu邱luo骆。 gao高xia夏cai蔡tian田，fan樊hu胡ling凌huo霍。
yu虞wang万zhi支ke柯，zan昝guan管lu卢mo莫。 jing经fang房qiu裘miao缪，gan干xie解ying应zong宗。
ding丁xuan宣ben贲deng邓，yu郁shan单hang杭hong洪。 bao包zhu诸zuo左shi石，cui崔ji吉niu钮gong龚。
cheng程ji嵇xing邢hua滑，pei裴lu陆rong荣wong翁。 xun荀yang羊yu於hui惠，zhen甄qu曲jia家feng封。
rui芮yi羿chu储jin靳，ji汲bing邴mi糜song松。 jing井duan段fu富wu巫，wu乌jiao焦ba巴gong弓。
mu牧kui隗shan山gu谷，che车hou侯fu宓peng蓬。 quan全xi郗ban班yang仰，qiu秋zhong仲yi伊gong宫。
ning宁chou仇luan栾bao暴，gan甘dou钭li厉rong戎。 zhu祖wu武fu符liu刘，jing景zhan詹shu束long龙。
ye叶xing幸si司shao韶，gao郜li黎ji蓟bo薄。 yin印su宿bai白huai怀，pu蒲tai邰cong从e鄂。
suo索xian咸ji籍nai赖，zhuo卓lin蔺tu屠meng蒙。 chi池qiao乔yin阴yu鬱，xu胥neng能cang苍shuang双。
wen闻xin莘dang党zhai翟，tan谭gong贡lao劳pang逄。 ji姬shen申fu扶du堵，ran冉zai宰li郦yong雍。
xi郤qu璩sang桑gui桂，pu濮niu牛shou寿tong通。bian边hu扈yan燕ji冀，jia郏pu浦shang尚nong农。
wen温bie别zhuang庄yan晏，cai柴qu瞿yan阎chong充。mu慕lian连ru茹xi习，huan宦ai艾yu鱼rong容。
kuang匡guo国wen文kou寇，guang广lv禄que阙dong东。 ou欧shu殳wo沃li利，wei蔚yue越kui夔long隆。
shi师gong巩she厍lie聂，chao晁gou勾ao敖rong融。 leng冷訾xin辛que阚，na那jian简rao饶kong空。
zeng曾毋sha沙乜，yang养ju鞠xu须feng丰。 chao巢guan关ji蒯xiang相，zha查hou后jing荆hong红。
you游zhu竺quan权lu逯，gai盖yi益heng桓gong公。 wang万俟shi司ma马，shang上guang官ou欧yang阳。
xia夏hou侯zhu诸ge葛，wen闻ren人dong东fang方。 he赫lian连huang皇pu甫，wei尉chi迟gong公yang羊。
zhan澹tai台gong公ye冶，zong宗zheng政pu濮yang阳。 chun淳yu于dan单yu于，tai太shu叔sheng申tu屠。
gong公sun孙zhong仲sun孙，xuan轩yuan辕ling令hu狐。 zhong钟li离yu宇wen文，zhang长sun孙mu慕rong容。
xian鲜yu于que闾qiu丘，si司tu徒si司kong空。 丌gong官si司kou寇，仉du督zi子che车。
颛sun孙duan端mu木，wu巫ma马gong公xi西。 qi漆diao雕le乐zheng正，rang壤驷gong公liang良。
tuo拓ba跋jia夹gu谷，zai宰fu父gu谷liang梁。 jin晋chu楚yan闫fa法，ru汝yan鄢tu涂qin钦。
duan段gan干bai百li里，dong东guo郭nan南men门。 hu呼yan延gui归hai海，yang羊she舌wei微sheng生。
yue岳shuai帅缑kang亢，kuang况郈you有qin琴。 liang梁qiu丘zuo左qiu丘，dong东men门xi西men门。
shang商mou牟she佘er佴，bo伯shang赏nan南gong宫。 mo墨ha哈谯笪，nian年ai爱yang阳tong佟。
di第wu五yan言fu福，百家姓终。
