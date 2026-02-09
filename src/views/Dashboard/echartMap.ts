import { EChartsOption } from 'echarts'
import { EChartsOption as EChartsWordOption } from 'echarts-wordcloud'

export const mapDataList = [
  {
    name: '南海诸岛',
    value: 0
  },
  {
    name: '北京市',
    value: 54
  },
  {
    name: '天津市',
    value: 13
  },
  {
    name: '上海市',
    value: 40
  },
  {
    name: '重庆市',
    value: 75
  },
  {
    name: '河北省',
    value: 13
  },
  {
    name: '河南省',
    value: 83
  },
  {
    name: '云南省',
    value: 11
  },
  {
    name: '辽宁省',
    value: 19
  },
  {
    name: '黑龙江省',
    value: 15
  },
  {
    name: '湖南省',
    value: 69
  },
  {
    name: '安徽省',
    value: 60
  },
  {
    name: '山东省',
    value: 39
  },
  {
    name: '新疆',
    value: 4
  },
  {
    name: '江苏省',
    value: 31
  },
  {
    name: '浙江省',
    value: 104
  },
  {
    name: '江西省',
    value: 36
  },
  {
    name: '湖北省',
    value: 1052
  },
  {
    name: '广西省',
    value: 33
  },
  {
    name: '甘肃省',
    value: 7
  },
  {
    name: '山西省',
    value: 9
  },
  {
    name: '内蒙古省',
    value: 7
  },
  {
    name: '陕西省',
    value: 22
  },
  {
    name: '吉林省',
    value: 4
  },
  {
    name: '福建省',
    value: 18
  },
  {
    name: '贵州省',
    value: 5
  },
  {
    name: '广东省',
    value: 98
  },
  {
    name: '青海省',
    value: 1
  },
  {
    name: '西藏省',
    value: 0
  },
  {
    name: '四川省',
    value: 44
  },
  {
    name: '宁夏省',
    value: 4
  },
  {
    name: '海南省',
    value: 22
  },
  {
    name: '台湾省',
    value: 3
  },
  {
    name: '香港',
    value: 5
  },
  {
    name: '澳门',
    value: 5
  }
]
export const mapOptions: EChartsOption = {
  tooltip: {
    show: true,
    formatter: function (params) {
      console.log(params, '===params')
      return params.name + '：' + params.value + ''
    }
  },
  visualMap: {
    min: 0,
    max: 1000,
    left: 26,
    bottom: 40,
    showLabel: !0,
    text: ['高', '低'],
    pieces: [
      {
        gt: 500,
        label: '> 500 ',
        color: '#214ECF'
      },
      {
        gte: 200,
        lte: 500,
        label: '200 - 500 ',
        color: '#5174D8'
      },
      {
        gte: 100,
        lte: 200,
        label: '100 - 200 ',
        color: '#6C89DC'
      },
      {
        gte: 1,
        lt: 100,
        label: '1 - 100',
        color: '#8FA3DE'
      },
      {
        gte: 0,
        lt: 0,
        label: '0',
        color: '#eeeeef'
      }
    ],
    show: true // !0
  },
  geo: {
    map: 'china',
    roam: !1,
    scaleLimit: {
      min: 1,
      max: 2
    },
    zoom: 1.23,
    top: 120,
    label: {
      normal: {
        show: !0,
        fontSize: '14',
        color: 'rgba(0,0,0,0.7)'
      }
    },
    itemStyle: {
      normal: {
        //shadowBlur: 50,
        //shadowColor: 'rgba(0, 0, 0, 0.2)',
        borderColor: 'rgba(0, 0, 0, 0.2)'
      },
      emphasis: {
        areaColor: 'pink', // hover 上去的颜色
        shadowOffsetX: 0,
        shadowOffsetY: 0,
        borderWidth: 0
      }
    }
  },
  series: [
    {
      name: '消杀车辆',
      type: 'map',
      mapType: 'china',
      geoIndex: 0,
      data: mapDataList,
      label: {
        normal: {
          show: true,
          formatter: function (val) {
            console.log(val, '9999999999---------------------------')
            const area_content = '{a|' + val.name + '}' + '-' + '{b|' + val.value + '}'
            return area_content.split('-').join('\n')
          },
          //让series 中的文字进行换行
          rich: {
            a: {
              color: '#000'
            },
            b: {
              color: '#fff',
              fontFamily: 'Microsoft YaHei',
              fontSize: 14,
              width: 16,
              height: 16,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: '#f00',
              textAlign: 'center',
              padding: 2
            }
          }
          //   //富文本样式,就是上面的formatter中'{a|'和'{b|'
        }
      }
    }
  ]
}
