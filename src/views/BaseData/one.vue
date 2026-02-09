<template>
  <div>
    <div class="map-page-container" style="width: 80%; height: 500px">
      <el-amap
        :show-label="false"
        :center="center"
        :zoom="zoom"
        view-mode="3D"
        :pitch="20"
        @click="clickMap"
        @init="initMap"
      >
        <el-amap-layer-district-cluster
          :get-position="getPosition"
          :data="clusterData"
          :visible="visible"
          :FeatureStyle="featureStyle"
          @featureClick="clickFeature"
          @clusterMarkerClick="clusterMarkerClick"
          @init="initLayer"
        />
      </el-amap>
    </div>
    <div class="toolbar">
      <button @click="changeVisible">
        {{ visible ? '隐藏' : '显示' }}
      </button>
    </div>
    <BButton :num="2" @add="testAdd" />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import BButton from '../Disinfection/Components/test.vue'
export default defineComponent({
  name: 'DistrictCluster',
  components: { BButton },
  data() {
    return {
      center: [116.306206, 39.975468],
      zoom: 16,
      visible: true,
      getPosition(item) {
        // console.log(item, 'getPosition')
        if (!item) {
          return null
        }
        const parts = item.split(',')
        //返回经纬度
        return [parseFloat(parts[0]), parseFloat(parts[1])]
      },
      clusterData: [] as any[],
      featureStyle: {
        fillColor: 'blue',
        fillOpacity: '0.5'
      }
    }
  },
  mounted() {
    fetch('https://a.amap.com/amap-ui/static/data/10w.txt')
      .then((res) => {
        return res.text()
      })
      .then((csv) => {
        // console.log(csv, '===res')
        this.clusterData = csv.split('\n')
      })
  },
  methods: {
    clickMap(e) {
      console.log('点击事件click map: ', e)
    },
    initMap(map) {
      console.log('初始化地图init map: ', map)
    },
    changeVisible() {
      this.visible = !this.visible
    },
    initLayer(layer) {
      console.log('聚合图层: ', layer)
    },
    clickFeature(e, feature) {
      console.log('点击区划面： ', e, feature)
    },
    clusterMarkerClick(e, feature) {
      console.log('鼠标点击聚合标注时触发: ', e, feature)
    },
    testAdd(value) {
      console.log(value, '测试自定义按钮--')
    }
  }
})
</script>
