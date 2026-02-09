<template>
  <div ref="EcharRef" :id="`EcharRef-${id}`" style="width: 100%; height: 100%"></div>
</template>
// const barColor = [ // ['rgba(0,186,138,1)', 'rgba(0,186,138,0.1)'], // ['rgba(192,67,69,1)',
'rgba(192,67,69,0.1)'] // ]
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
    barColor: Array, // 柱体渐变色
    color: Array, // 颜色
    position: Object
  },
  // const barColor = [
  //   ['rgba(0,186,138,1)', 'rgba(0,186,138,0.1)'], // 绿色
  //   ['rgba(192,67,69,1)', 'rgba(192,67,69,0.1)'] // 红色
  // ]
  setup(props, context) {
    onMounted(() => {
      const color = props.color
      const barColor = props.barColor
      const seriesData = props.seriesData
      let newStyle = [] //生成渐变数组

      const series = []
      seriesData.forEach((e, i) => {
        console.log(e, i, '==e, i', barColor)
        e['type'] = 'bar'
        e['barWidth'] = e.barWidth ? e.barWidth : '50%'
        let style = [
          { offset: 0, color: barColor[i][0] }, // 0%柱图渐变色
          { offset: 1, color: barColor[i][1] } // 100%柱图渐变色
        ]
        newStyle.push(style)
        let itemStyle = {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, newStyle[i])
        }
        let markPoint = {
          symbol: 'rect',
          symbolSize: [80, 30],
          symbolOffset: ['0', '-80%'],
          symbolRadius: 2,
          symbolOpacity: 0.4,
          data: [
            {
              type: 'max',
              name: '最大值',
              label: {
                show: true,
                formatter: [' {a|Max：{c}}'].join(''),
                align: 'center',
                distance: [0, 10],
                fontSize: 12,
                rich: {
                  // a: {
                  //   borderRadius: 0,
                  //   // borderColor: color[i],
                  //   borderWidth: 1,
                  //   lineHeight: 38
                  //   // height: 24
                  //   // padding: [0, 10]
                  // },
                  b: {
                    position: 'absolute ',
                    width: 1,
                    height: 10,
                    bottom: -10,
                    borderWidth: 1,
                    borderColor: '#234e6c',
                    borderType: 'dashed ',
                    align: 'center'
                  }
                }
              }
            },
            {
              type: 'min',
              name: '最小值',
              label: {
                show: true,
                formatter: [' {a|Min：{c}}'].join(''),
                align: 'center',
                distance: [0, -60],
                fontSize: 12,
                rich: {}
              }
            }
          ]
        }
        series.push({ ...e, ...itemStyle, markPoint })
        console.log(series, '==series')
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
        legend: {
          data: []
        },
        color: ['#6CEAF9', '#2240E8', '#FBBACB', '#4695D1'],
        grid: {
          top: props.position.top ? props.position.top : '12%',
          bottom: props.position.bottom ? props.position.bottom : '5%',
          left: props.position.left ? props.position.left : '1%',
          right: props.position.right ? props.position.right : '6%',
          containLabel: true
        },
        xAxis: {
          data: props.xAxisData ? props.xAxisData : '',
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
