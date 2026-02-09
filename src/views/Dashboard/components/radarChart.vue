<template>
  <div ref="EcharRef" :id="`EcharRef-${id}`" style="width: 100%; height: 100%"></div>
</template>
<script>
import * as echarts from 'echarts'
import { onMounted } from 'vue'
export default {
  props: {
    title: String,
    titlePoi: String,
    chartData: Array,
    xAxisData: Array,
    seriesData: Array,
    id: String,
    color: Array, // 颜色
    position: Object,
    legendData: Array,
    indicator: Array
  },

  setup(props, context) {
    onMounted(() => {
      const color = props.color
      const seriesData = props.seriesData
      const legendData = props.legendData
      const series = [
        {
          type: 'radar',
          symbolSize: 0,
          // 图形区域的边框宽度设置
          lineStyle: {
            width: 1
          },
          data: []
        }
      ]
      seriesData.forEach((e, i) => {
        let dataList = {
          value: e.data,
          name: e.name,
          areaStyle: {
            color: color[i],
            opacity: 0.3
          },
          itemStyle: {
            // 折线拐点标志的样式。
            normal: {
              // 普通状态时的样式
              lineStyle: {
                width: 2
              },
              opacity: 0.3
            },
            emphasis: {
              // 高亮时的样式
              lineStyle: {
                width: 5
              },
              opacity: 0
            }
          }
        }
        series[0].data.push({ ...dataList })
      })
      //需要获取到element,所以是onMounted的Hook
      let myChart = echarts.init(document.getElementById(`EcharRef-${props.id}`))
      // 绘制图表
      const option = {
        title: {
          text: props.title ? props.title : '',
          textStyle: {
            align: 'center',
            color: '#ddd',
            fontSize: 16
          },
          top: 0,
          left: 20
        },
        grid: {
          top: props.position.top ? props.position.top : '12%',
          bottom: props.position.bottom ? props.position.bottom : '5%',
          left: props.position.left ? props.position.left : '1%',
          right: props.position.right ? props.position.right : '6%',
          containLabel: true
        },
        legend: {
          show: true,
          orient: 'vertical',
          //icon: 'circle',//图例形状
          top: 'center',
          right: 30,
          itemWidth: 10, // 图例标记的图形宽度。[ default: 25 ]
          itemHeight: 10, // 图例标记的图形高度。[ default: 14 ]
          itemGap: 10, // 图例每项之间的间隔。[ default: 10 ]横向布局时为水平间隔，纵向布局时为纵向间隔。
          textStyle: {
            fontSize: 12,
            color: 'rgba(0,0,0,0.60)'
          },
          data: legendData
        },
        color: color,
        tooltip: {
          show: false // 弹层数据去掉
        },
        radar: {
          center: ['35%', '50%'],
          // 外圆的位置
          radius: '65%',
          name: {
            textStyle: {
              color: '#999',
              fontSize: 14,
              fontWeight: 400,
              fontFamily: 'PingFangSC-Regular,PingFang SC',
              fontStyle: 'normal'
            }
          },
          // TODO:
          indicator: props.indicator,
          splitArea: {
            // 坐标轴在 grid 区域中的分隔区域，默认不显示。
            show: false
            // areaStyle: {
            //   // 分隔区域的样式设置。
            //   color: ['rgba(255,255,255,0.19)'] // 分隔区域颜色。分隔区域会按数组中颜色的顺序依次循环设置颜色。默认是一个深浅的间隔色。
            // }
          },
          axisLine: {
            // 指向外圈文本的分隔线样式
            lineStyle: {
              color: '#E9E9E9'
            },
            symbol: 'none',
            // 设置为圆圈
            symbolSize: 0 // 设置圆圈大小为 8
          },
          splitLine: {
            lineStyle: {
              type: 'solid',
              color: '#E9E9E9',
              // 分隔线颜色
              width: 1 // 分隔线线宽
            }
          }
        },
        series: series
      }
      console.log(option, '===0000optionsd')
      myChart.setOption(option)
      myChart.on('click', function (params) {
        context.emit('parentMethod', params)
      })
      window.onresize = function () {
        //自适应大小
        myChart.resize()
      }
    })
  }
}
</script>

<style></style>
