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
    legend: Object
  },

  setup(props, context) {
    onMounted(() => {
      const color = props.color
      const legend = props.legend
      const seriesData = props.seriesData
      let newStyle = [] //生成渐变数组

      const series = []
      seriesData.forEach((e, i) => {
        e['type'] = 'pie'
        series.push({ ...e })
        console.log(series, '==series')
      })
      //需要获取到element,所以是onMounted的Hook
      let myChart = echarts.init(document.getElementById(`EcharRef-${props.id}`))
      // 绘制图表
      const option = {
        color: color,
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
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
          backgroundColor: 'rgba(0,12,13,.5)', // 修改背景颜色
          borderColor: '#70F1FF', // 修改边框颜色
          textStyle: {
            color: '#fff'
          }
        },
        legend: legend,
        color: ['#6CEAF9', '#2240E8', '#FBBACB', '#4695D1'],
        grid: {
          top: props.position.top ? props.position.top : '12%',
          bottom: props.position.bottom ? props.position.bottom : '5%',
          left: props.position.left ? props.position.left : '1%',
          right: props.position.right ? props.position.right : '6%',
          containLabel: true
        },
        xAxis: {
          data: '',
          type: 'category',
          axisLine: {
            lineStyle: {
              color: 'rgba(255,255,255,0.12)'
            }
          },
          axisLabel: {
            margin: 10,
            color: '#e2e9ff',
            textStyle: {
              fontSize: 14
            }
          }
        },
        yAxis: {
          axisLabel: {
            formatter: '{value}',
            color: '#e2e9ff'
          },
          axisLine: {
            show: false
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(255,255,255,0.12)'
            }
          }
        },
        series: series
      }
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
