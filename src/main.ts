// 引入windi css
import '@/plugins/windi.css'

// 导入全局的svg图标
import '@/plugins/svgIcon'
import '@/assets/icon/iconfont.css'
import '@/assets/icon/iconfont.js'

// 初始化多语言
import { setupI18n } from '@/plugins/vueI18n'

// 引入状态管理
import { setupStore } from '@/store'

// 全局组件
import { setupGlobCom } from '@/components'

// 引入element-plus
import { setupElementPlus } from '@/plugins/elementPlus'

// 引入全局样式
import '@/styles/index.less'

// 引入动画
import '@/plugins/animate.css'

// 路由
import { setupRouter } from './router'

// 权限 以及Table 自适应高度
import { setupPermission, setTableHeis } from './directives'

import { createApp } from 'vue'

import App from './App.vue'

import './permission'
//引入地图组件vue-amap
// import App from './App.vue'
// Vue.use(VueAMap)
import VueAMap, { initAMapApiLoader } from '@vuemap/vue-amap'
// import VueAMapLoca from '@vuemap/vue-amap-loca';
// import VueAMapExtra from '@vuemap/vue-amap-extra';
import '@vuemap/vue-amap/dist/style.css'
initAMapApiLoader({
  key: 'a505ecddd7bbe7c7e18242367c8bafbc',
  securityJsCode: '560ae0a7b1f5e3d5e9976511ca3948d5', // 新版key需要配合安全密钥使用
  version: '2.0', //版本
  plugins: [
    // "AMap.Autocomplete", //输入提示插件
    'AMap.Scale', //右下角缩略图插件 比例尺
    'AMap.Marker', //
    'AMap.OverView', //地图鹰眼插件
    'AMap.ToolBar', //地图工具条
    'AMap.MapType', //类别切换控件，实现默认图层与卫星图、实施交通图层之间切换的控制
    'AMap.PolyEditor', //编辑 折线多，边形
    'AMap.CircleEditor', //圆形编辑器插件
    'AMap.Geocoder',
    'AMap.MouseTool',
    'AMap.Geolocation' //定位控件，用来获取和展示用户主机所在的经纬度位置
  ]
  //Loca:{
  //  version: '2.0.0'
  //} // 如果需要使用loca组件库，需要加载Loca
})

// 创建实例
const setupAll = async () => {
  const app = createApp(App)

  await setupI18n(app)

  setupStore(app)

  setupGlobCom(app)

  setupElementPlus(app)

  setupRouter(app)

  setupPermission(app)
  setTableHeis(app)
  // VueAMap
  app.use(VueAMap)
  app.use(setupElementPlus)
  app.mount('#app')
}

setupAll()
