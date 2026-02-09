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
    legendShow: Boolean,
    chartData: Array,
    series: Array,
    id: String,
    color: Array,
    position: Object //
  },
  setup(props, context) {
    onMounted(() => {
      console.log(props, 'props.---', props.position)
      const color = props.color
      const lineData = props.series
      let newStyle = [] //生成渐变数组
      if (lineData.length > 0) {
        lineData.forEach((e, i) => {
          let style = [
            { offset: 1, color: color[i][0] }, // 0%柱图渐变色
            { offset: 0, color: color[i][1] } // 100%柱图渐变色
          ]
          newStyle.push(style)
        })
      }
      const series = []
      lineData.forEach((e, i) => {
        e['type'] = 'line'
        let lineStyle = {
          normal: {
            width: 1
          }
        }
        let itemStyle = {
          color: new echarts.graphic.LinearGradient(0, 1, 0, 0, newStyle[i])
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
        console.log(e, '===eeee')
        series.push({ ...e, ...itemStyle, ...lineStyle, markPoint })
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
            fontSize: 14
          },
          top: 0,
          left: 20
        },
        legend: {
          show: props.legendShow ? props.legendShow : false,
          orient: 'horizontal',
          x: 'right',
          y: 'top',
          borderWidth: 0,
          itemWidth: 10,
          itemHeight: 10,
          textStyle: {
            color: '#ddd', // 图例文字颜色
            fontSize: 12
          }
        },
        color: ['#6CEAF9', '#FBBACB', '#4695D1'],
        grid: {
          top: props.position.top ? props.position.top : '12%',
          bottom: props.position.bottom ? props.position.bottom : '5%',
          left: props.position.left ? props.position.left : '1%',
          right: props.position.right ? props.position.right : '6%',
          containLabel: true
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross'
          },
          padding: [5, 10]
        },
        xAxis: {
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
          axisTick: {
            show: false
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
